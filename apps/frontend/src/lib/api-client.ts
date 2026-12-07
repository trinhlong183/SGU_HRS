import type { LoginResponseDto } from "@sgu-hrs/shared";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3003";

let accessToken: string | null = null;
let refreshPromise: Promise<LoginResponseDto | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export function setOnUnauthorized(callback: (() => void) | null) {
  onUnauthorizedCallback = callback;
}

export async function refreshSession(): Promise<LoginResponseDto | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        setAccessToken(null);
        return null;
      }

      const data = (await response.json()) as LoginResponseDto;
      setAccessToken(data.accessToken);
      return data;
    } catch {
      setAccessToken(null);
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

interface RequestOptions extends RequestInit {
  skipAuthRefresh?: boolean;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(data.message)) {
      return data.message[0] ?? "Đã có lỗi xảy ra";
    }
    return data.message ?? `Lỗi HTTP ${response.status}`;
  } catch {
    return `Lỗi HTTP ${response.status}`;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { skipAuthRefresh = false, headers, body, ...rest } = options;

  const buildHeaders = (): Headers => {
    const merged = new Headers(headers);
    if (accessToken) {
      merged.set("Authorization", `Bearer ${accessToken}`);
    }
    if (body && !(body instanceof FormData) && !merged.has("Content-Type")) {
      merged.set("Content-Type", "application/json");
    }
    return merged;
  };

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    body,
    headers: buildHeaders(),
    credentials: "include",
  });

  const isAuthEndpoint =
    path.startsWith("/auth/login") || path.startsWith("/auth/refresh");

  if (response.status === 401 && !skipAuthRefresh && !isAuthEndpoint) {
    const refreshed = await refreshSession();
    if (refreshed) {
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        body,
        headers: buildHeaders(),
        credentials: "include",
      });
    } else {
      onUnauthorizedCallback?.();
    }
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
