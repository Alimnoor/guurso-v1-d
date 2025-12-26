import { z } from "zod";

// Strict: only accept { access: string }
export const AccessResponseSchema = z.object({
  access: z.string().min(1),
});
export type AccessResponse = z.infer<typeof AccessResponseSchema>;

export function pickAccessToken(payload: AccessResponse): string {
  return payload.access;
}

// Unified error object for the UI
export interface ApiError {
  status: number;
  message: string;
  code?: string;
  details?: unknown;
}

export function toApiError(e: unknown): ApiError {
  if (typeof e === "object" && e !== null) {
    const anyErr = e as any;
    if (anyErr.isAxiosError) {
      const status = anyErr.response?.status ?? 0;
      const message =
        anyErr.response?.data?.message ??
        anyErr.response?.statusText ??
        anyErr.message ??
        "Request failed";
      const code = anyErr.code;
      const details = anyErr.response?.data;
      return { status, message, code, details };
    }
    return { status: 0, message: (anyErr.message as string) || "Unknown error" };
  }
  return { status: 0, message: "Unknown error" };
}
