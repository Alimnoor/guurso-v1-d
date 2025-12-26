import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from "axios";
import { AccessResponseSchema, pickAccessToken } from "./auth-types";
import {api} from "./axios";
/**
 * We keep the access token in-memory only (XSS-resistant).
 * The Zustand store (Step 2) will call setAccessToken/clearAccessToken.
 */
let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function getAccessToken() {
  return accessToken;
}
export function clearAccessToken() {
  accessToken = null;
}

/**
 * A tiny queue so only one refresh call happens at a time.
 * Other 401-ing requests wait until the refresh finishes.
 */
let isRefreshing = false;
let waiters: Array<(token: string | null) => void> = [];

function enqueueWaiter(fn: (token: string | null) => void) {
  waiters.push(fn);
}
function resolveWaiters(token: string | null) {
  waiters.forEach((fn) => fn(token));
  waiters = [];
}



/**
 * Separate "raw" client that DOES NOT use interceptors,
 * so refresh() won’t recursively trigger itself.
 */
const raw: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

/** Attach Authorization header on each request if we have a token. */
api.interceptors.request.use((config) => {
  if (!config.headers){
    config.headers = {} as any;
  } 
  const token = getAccessToken();
  // Don’t override if the caller explicitly set a header.
  if (token && !config.headers["Authorization"]) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

/**
 * If a response is 401, we try to refresh the access token ONCE,
 * then retry the original request with the new token.
 */
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status ?? 0;

    // If no config or not a 401, just reject.
    if (!original || status !== 401) {
      return Promise.reject(error);
    }

    // Avoid infinite loops
    if (original._retry) {
      return Promise.reject(error);
    }
    original._retry = true;

    // Don’t refresh if the failing call IS the refresh endpoint
    const isRefreshCall = (original.url || "").includes("/auth/refresh/");
    if (isRefreshCall) {
      // Refresh itself failed -> clear and reject
      clearAccessToken();
      return Promise.reject(error);
    }

    // If a refresh is already in-flight, wait for it, then retry
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        enqueueWaiter((token) => {
          if (!token) return reject(error);
          if (!original.headers) original.headers = {};
          original.headers["Authorization"] = `Bearer ${token}`;
          resolve(api(original));
        });
      });
    }

    // Start a new refresh
    isRefreshing = true;
    try {
      const token = await refreshAccessToken(); // calls /api/auth/refresh/
      setAccessToken(token);
      // Wake all waiters
      resolveWaiters(token);
      // Retry this original request
      if (!original.headers) original.headers = {};
      original.headers["Authorization"] = `Bearer ${token}`;
      return api(original);
    } catch (e) {
      // Refresh failed: clear token and fail everyone
      clearAccessToken();
      resolveWaiters(null);
      return Promise.reject(e);
    } finally {
      isRefreshing = false;
    }
  }
);

/**
 * Actually calls /api/auth/refresh/ and returns a fresh access token.
 * Expect the backend to read the httpOnly refresh cookie and respond with JSON.
 */
async function refreshAccessToken(): Promise<string> {
  const res = await raw.post("/auth/refresh/", {}); // body optional for most JWT setups
  const parsed = AccessResponseSchema.parse(res.data);
  return pickAccessToken(parsed);
}
