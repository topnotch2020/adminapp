import type { ErrorEvent } from "@sentry/nextjs";

/** Removes anything that could identify a person or open an account. Same rules as the server. */
export const removePrivateData = (text: string) =>
  text
    .replace(/\b[a-z][a-z0-9+.-]*:\/\/\S+/gi, "[address]")
    .replace(/[^\s"'<>@]+@[^\s"'<>@]+/g, "[email]")
    .replace(/Expo(nent)?PushToken\[[^\]]*\]/g, "[token]")
    .replace(/[\w-]{8,}\.[\w-]{8,}\.[\w-]*/g, "[token]")
    .replace(/\b(?=[\w-]*\d)[\w-]{20,}\b/g, "[token]")
    .replace(/\+?\d(?:[\s()-]?\d){7,}/g, "[number]");

/** Keeps the name of our script, without the site or page address it came from. */
const scriptName = (address = "") => {
  const start = address.indexOf("/_next/");
  return start < 0 ? "[page]" : `app://${address.slice(start).split(/[?#]/)[0]}`;
};

const MAX_REPORTS = 5; // each time the console is opened or reloaded; the free Sentry plan is shared by every app
let sent = 0;

/**
 * Builds the report from an allowed list, so a new Sentry version cannot start sending more.
 * Failed requests are skipped: the server reports its own errors, and a bad connection is not a bug.
 */
export const onlySafeParts = (event: ErrorEvent, hint?: { originalException?: unknown }): ErrorEvent | null => {
  if ((hint?.originalException as { isAxiosError?: boolean } | undefined)?.isAxiosError) return null;
  if (++sent > MAX_REPORTS) return null;
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    release: event.release,
    environment: event.environment,
    exception: {
      values: event.exception?.values?.map(({ type, value, stacktrace }) => ({
        type,
        value: value && removePrivateData(value),
        stacktrace: {
          frames: stacktrace?.frames?.map(({ filename, function: name, lineno, colno, in_app }) => ({
            filename: scriptName(filename),
            function: name,
            lineno,
            colno,
            in_app,
          })),
        },
      })),
    },
    // Links the code lines to the uploaded source maps.
    debug_meta: event.debug_meta && {
      images: event.debug_meta.images?.map((image) =>
        "code_file" in image ? { ...image, code_file: scriptName(image.code_file ?? "") } : image,
      ),
    },
  };
};
