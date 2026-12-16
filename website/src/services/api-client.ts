/**
 * Centralized API Client for Anjana Jat Mahasabha Frontend
 * Communicates with the independent /backend API.
 */

const getApiBaseUrl = () => {
  if (typeof window !== "undefined") {
    // In client browser: relative URLs are proxied through Next.js rewrite
    // This provides 100% same-origin first-party cookies and avoids cross-origin cookie blockage.
    return "";
  }
  return (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://127.0.0.1:5000"
  ).replace(/\/$/, "");
};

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

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, headers, ...customConfig } = options;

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

  const defaultHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const config: RequestInit = {
    ...customConfig,
    cache: customConfig.cache || "no-store",
    headers: {
      ...defaultHeaders,
      ...(headers as Record<string, string>),
    },
    credentials: "include", // Send & receive cookies cross-origin
  };

  const response = await fetch(url, config);

  let data: unknown;
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  if (isJson) {
    data = await response.json().catch(() => ({}));
  } else {
    data = await response.text().catch(() => "");
  }

  if (!response.ok) {
    const obj = typeof data === "object" && data !== null ? (data as Record<string, unknown>) : null;
    const rawText = typeof data === "string" ? data.trim() : "";
    const isProxyUnreachable =
      response.status === 500 && !isJson && rawText === "Internal Server Error";

    const errorMessage = isProxyUnreachable
      ? "Backend API server is unreachable (HTTP 500). Please ensure the backend server is running."
      : (typeof obj?.error === "string" && obj.error) ||
        (typeof obj?.message === "string" && obj.message) ||
        (rawText.length > 0 ? rawText : `Request failed with status ${response.status}`);

    throw new ApiError(errorMessage, response.status, data);
  }

  return data as T;
}
