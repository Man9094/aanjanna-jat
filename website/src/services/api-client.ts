/**
 * Centralized API Client for Anjana Jat Mahasabha Frontend
 * Communicates with the independent /backend API.
 */

export function getApiBaseUrl(): string {
  if (typeof window === "undefined") {
    const internalUrl =
      process.env.BACKEND_INTERNAL_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://127.0.0.1:5000";
    // Avoid Windows IPv6 localhost resolution delay during server-to-server fetches
    return internalUrl
      .replace(/\/$/, "")
      .replace(/^(https?:\/\/)localhost(?=[:/]|$)/i, "$1127.0.0.1");
  }
  return (
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
    "http://localhost:5000"
  );
}

export class ApiError extends Error {
  public statusCode: number;
  public details?: unknown;

  constructor(message: string, statusCode = 500, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

const CLIENT_GET_CACHE_TTL_MS = 15_000;
const clientGetCache = new Map<string, { value: unknown; expiresAt: number }>();
const inflightClientGets = new Map<string, Promise<unknown>>();

function isCacheablePublicGet(endpoint: string, method: string, cache?: RequestCache): boolean {
  if (typeof window === "undefined") return false;
  if (method !== "GET" || cache === "no-store") return false;
  if (
    endpoint.startsWith("/api/auth") ||
    endpoint.startsWith("/api/admin") ||
    endpoint.startsWith("/api/audit")
  ) {
    return false;
  }
  return true;
}

export function clearClientApiCache(): void {
  clientGetCache.clear();
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...customConfig } = options;
  const method = (customConfig.method || "GET").toUpperCase();
  const baseUrl = getApiBaseUrl();

  let url = `${baseUrl}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    }
    const queryString = searchParams.toString();
    if (queryString) {
      url += (url.includes("?") ? "&" : "?") + queryString;
    }
  }

  const canUseClientCache = isCacheablePublicGet(
    endpoint,
    method,
    customConfig.cache
  );

  if (canUseClientCache) {
    const cached = clientGetCache.get(url);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as T;
    }
    if (cached) {
      clientGetCache.delete(url);
    }

    const inflight = inflightClientGets.get(url);
    if (inflight) {
      return inflight as Promise<T>;
    }
  }

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const config: RequestInit = {
    ...customConfig,
    method,
    headers: {
      ...defaultHeaders,
      ...(headers as Record<string, string>),
    },
    credentials: "include",
  };

  const execute = async (): Promise<T> => {
    const response = await fetch(url, config);

    let data: unknown;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
      data = await response.json().catch(() => ({}));
    } else {
      data = await response.text().catch(() => "");
    }

    if (!response.ok) {
      const payload =
        typeof data === "object" && data !== null
          ? (data as { error?: string; message?: string })
          : undefined;
      const errorMessage =
        payload?.error ||
        payload?.message ||
        (typeof data === "string" && data.length > 0
          ? data
          : `Request failed with status ${response.status}`);
      throw new ApiError(errorMessage, response.status, data);
    }

    if (canUseClientCache) {
      if (clientGetCache.size >= 100) {
        const oldest = clientGetCache.keys().next().value;
        if (oldest !== undefined) clientGetCache.delete(oldest);
      }
      clientGetCache.set(url, {
        value: data,
        expiresAt: Date.now() + CLIENT_GET_CACHE_TTL_MS,
      });
    } else if (method !== "GET" && typeof window !== "undefined") {
      clearClientApiCache();
    }

    return data as T;
  };

  if (!canUseClientCache) {
    return execute();
  }

  const promise = execute().finally(() => {
    inflightClientGets.delete(url);
  });
  inflightClientGets.set(url, promise);
  return promise;
}
