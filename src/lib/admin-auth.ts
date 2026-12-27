import type { AuthUser } from "@/types/domain";

export const ADMIN_ROLE = "ADMIN";

export function normalizeAuthUser(raw: Record<string, unknown>): AuthUser {
  return {
    _id: String(raw._id ?? raw.id ?? ""),
    fname: String(raw.fname ?? ""),
    lname: String(raw.lname ?? ""),
    email: String(raw.email ?? ""),
    phone: raw.phone ? String(raw.phone) : undefined,
    role: raw.role ? String(raw.role) : undefined,
  };
}

export function isAdminUser(user: AuthUser | null | undefined): boolean {
  return user?.role === ADMIN_ROLE;
}

export class AdminAccessError extends Error {
  constructor() {
    super("Admin access required. Broker accounts cannot use this console.");
    this.name = "AdminAccessError";
  }
}

export function assertAdminUser(user: AuthUser): void {
  if (!isAdminUser(user)) {
    throw new AdminAccessError();
  }
}

type ApiErrorResponse = {
  response?: {
    status?: number;
    data?: {
      message?: string;
      error?: string;
      errors?: Record<string, string | string[]>;
    };
  };
  request?: unknown;
  code?: string;
  message?: string;
};

function formatValidationErrors(
  errors: Record<string, string | string[]> | undefined
): string | null {
  if (!errors || typeof errors !== "object") return null;
  const parts = Object.entries(errors)
    .map(([field, value]) => {
      const text = Array.isArray(value) ? value.filter(Boolean).join(", ") : value;
      if (!text || typeof text !== "string") return null;
      return `${field}: ${text}`;
    })
    .filter((entry): entry is string => Boolean(entry));
  return parts.length > 0 ? parts.join("; ") : null;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const apiError = error as ApiErrorResponse;
    const response = apiError.response;

    if (response) {
      if (response.status === 403) {
        return "Admin access required. Sign in with an admin account.";
      }

      const data = response.data;
      const validationSummary = formatValidationErrors(data?.errors);
      const serverMessage =
        (typeof data?.message === "string" && data.message.trim()) ||
        (typeof data?.error === "string" && data.error.trim()) ||
        "";

      if (serverMessage && validationSummary) {
        return `${serverMessage}: ${validationSummary}`;
      }
      if (serverMessage) {
        return serverMessage;
      }
      if (validationSummary) {
        return validationSummary;
      }

      if (response.status === 400) return "Invalid request details. Please check the form fields.";
      if (response.status === 401) return "Your session has expired. Please sign in again.";
      if (response.status === 409) return "A conflicting record already exists.";
      if (response.status === 429) return "Too many requests. Please wait a moment and try again.";
      if (response.status && response.status >= 500) {
        return "Server error while processing the request. Please try again.";
      }
    } else if (apiError.code === "ECONNABORTED") {
      return "Request timed out. Please check your connection and try again.";
    } else if ("request" in apiError && apiError.request) {
      return "Could not reach the server. Please check your network or API server.";
    }
  }

  if (
    error instanceof Error &&
    error.message &&
    !/^Request failed with status code \d+$/i.test(error.message)
  ) {
    return error.message;
  }

  return fallback;
}
