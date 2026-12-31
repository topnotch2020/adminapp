"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

/** Replaces the whole page when it cannot be drawn, so it needs its own html and body. */
export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: 48, textAlign: "center" }}>
        <title>BrokerLoop Admin</title>
        <h1>Something went wrong</h1>
        <p>Please try again.</p>
        <button type="button" onClick={() => unstable_retry()}>
          Try again
        </button>
      </body>
    </html>
  );
}
