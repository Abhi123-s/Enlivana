// The only file that talks to the API.
// The access token lives in memory; the refresh token is an HttpOnly cookie the browser manages.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: { field: string; message: string }[],
  ) {
    super(message);
  }
}

/** Plain-language messages for error codes the API returns. */
const friendly: Record<string, string> = {
  WRONG_PASSWORD: "Your current password is incorrect. Please try again.",
  NETWORK: "Cannot reach the server. Check your connection and try again.",
  NOT_LOGGED_IN: "Please sign in to continue.",
};

/** A message that is safe to show, including which fields were wrong. */
export function errorMessage(err: unknown) {
  if (err instanceof ApiError) {
    if (err.details?.length) return err.details.map((d) => `${d.field}: ${d.message}`).join(". ");
    if (friendly[err.code]) return friendly[err.code];
  }
  return err instanceof Error ? err.message : "Something went wrong";
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: "buyer" | "seller" | "admin";
}
export interface Session {
  user: User;
  accessToken: string;
}
export interface Meta {
  page: number;
  limit: number;
  total: number;
}

let accessToken: string | null = null;
let onSignedOut: () => void = () => {};
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};
export const setSignedOutHandler = (handler: () => void) => {
  onSignedOut = handler;
};

export type Query = Record<string, string | number | undefined | null>;
interface Options {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown; // a plain object, or FormData for uploads
  query?: Query;
}

async function send<T>(path: string, { method = "GET", body, query }: Options = {}): Promise<{ data: T; meta?: Meta }> {
  const params = new URLSearchParams();
  // The API rejects empty and unknown values, so leave them out
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }

  const headers: Record<string, string> = {};
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) headers["Content-Type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}${params.size ? `?${params}` : ""}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      credentials: "include",
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "NETWORK", "Cannot reach the server. Is the API running?");
  }

  if (res.status === 204) return { data: undefined as T };
  const json = await res.json().catch(() => null);
  if (!res.ok || !json) {
    const e = json?.error;
    throw new ApiError(res.status, e?.code ?? "ERROR", e?.message ?? "Request failed", e?.details);
  }
  return json;
}

// Using the same refresh cookie twice logs the user out, so only one refresh may run at a time:
// one promise inside this tab, and a browser lock across tabs.
let refreshing: Promise<Session | null> | null = null;

export function refreshSession(): Promise<Session | null> {
  const run = async (): Promise<Session | null> => {
    try {
      const { data } = await send<Session>("/auth/refresh", { method: "POST" });
      accessToken = data.accessToken;
      return data;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        accessToken = null;
        return null;
      }
      throw err;
    }
  };
  const locked = async (): Promise<Session | null> => (navigator.locks ? await navigator.locks.request("enlivana-refresh", run) : run());

  refreshing ??= locked().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Calls the API. When the 15 minute token has expired it gets a new one and tries once more. */
export async function request<T>(path: string, options?: Options): Promise<{ data: T; meta?: Meta }> {
  try {
    return await send<T>(path, options);
  } catch (err) {
    if (!(err instanceof ApiError) || err.code !== "NOT_LOGGED_IN") throw err;
    if (!(await refreshSession())) {
      onSignedOut();
      throw err;
    }
    return send<T>(path, options);
  }
}

export const api = async <T>(path: string, options?: Options) => (await request<T>(path, options)).data;

/** Photos are stored by the API as "/uploads/x.webp". */
export const imageUrl = (url?: string | null) => (url ? (url.startsWith("/") ? `${API_URL}${url}` : url) : null);
