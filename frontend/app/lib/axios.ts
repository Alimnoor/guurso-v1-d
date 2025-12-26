import axios, { AxiosInstance } from "axios";

// Resolve base URL from environment. NEXT_PUBLIC_* is available client-side in Next.js.
// const baseURL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

/** Base Axios instance for ALL app requests. */
export const api: AxiosInstance = axios.create({
  baseURL : "https://monolingual-entangleable-hazel.ngrok-free.dev/api",
  withCredentials: true, // send/receive httpOnly refresh cookie
  timeout: 15000,
  headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
});

// Helper to read a cookie value (browser only)
function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp('(^|;)\\s*' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

// Attach CSRF token for unsafe HTTP methods when using cookie-based auth
api.interceptors.request.use((config) => {
  try {
    const method = (config.method || "get").toLowerCase();
    const unsafe = ["post", "put", "patch", "delete"].includes(method);
    if (unsafe && config.withCredentials) {
      const csrf = getCookie("csrftoken") || getCookie("csrf") || getCookie("CSRF-TOKEN");
      if (csrf) {
        config.headers = config.headers || {};
        // Django expects 'X-CSRFToken'
        config.headers["X-CSRFToken"] = csrf;
      }
    }
  } catch (e) {
    // swallow — failing to attach CSRF shouldn't crash the app here
  }
  return config;
});

// Global response handler: surface 401s and optionally redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // You can add centralized handling here (e.g., token refresh)
    if (err?.response?.status === 401) {
      // Keep the default error behavior, but also expose a clear console message
      console.warn("API returned 401 — user may be unauthenticated or session expired.");
    }
    return Promise.reject(err);
  }
);
 