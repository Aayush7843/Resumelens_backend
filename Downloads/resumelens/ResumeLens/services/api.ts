import { ApiEndpointConfig, ApiError } from "@/types/api";

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(/\/+$/, "");

export const ENABLE_DEMO_FALLBACK =
  (process.env.NEXT_PUBLIC_ENABLE_DEMO_FALLBACK ?? String(process.env.NODE_ENV !== "production"))
    .toLowerCase() !== "false";

const DEFAULT_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? 15000);

/**
 * Centralized endpoint registry for backend integration.
 * Update paths here if your teammate's backend routes differ.
 */
export const API_ENDPOINTS: ApiEndpointConfig = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    verifyOtp: "/api/auth/verify-otp",
    resendOtp: "/api/auth/resend-otp",
    forgotPassword: "/api/auth/forgot-password",
    resetPassword: "/api/auth/reset-password",
    logout: "/api/auth/logout",
    me: "/api/auth/me",
  },
  user: {
    profile: "/api/user/profile",
    updateProfile: "/api/user/profile",
    password: "/api/user/password",
    account: "/api/user/account",
    profileStats: "/api/user/profile/stats",
  },
  resume: {
    upload: "/api/resume/upload",
    quickScan: "/api/resume/quick-scan",
    analyze: "/api/resume/analyze",
    claim: (id: string) => `/api/resume/${encodeURIComponent(id)}/claim`,
    jobMatch: "/api/resume/job-match",
    history: "/api/resume/history",
    detail: (id: string) => `/api/resume/${encodeURIComponent(id)}`,
    delete: (id: string) => `/api/resume/${encodeURIComponent(id)}`,
  },
  share: {
    create: "/api/share",
    preview: (id: string) => `/api/share/${encodeURIComponent(id)}`,
    revoke: (id: string) => `/api/share/${encodeURIComponent(id)}`,
  },
  jobMatch: {
    create: "/api/job-match",
    history: "/api/job-match/history",
    detail: (id: string) => `/api/job-match/${encodeURIComponent(id)}`,
    delete: (id: string) => `/api/job-match/${encodeURIComponent(id)}`,
  },
  dashboard: {
    stats: "/api/dashboard/stats",
    recentActivity: "/api/dashboard/recent-activity",
  },
};

export function isBackendConfigured(): boolean {
  return API_BASE_URL.length > 0;
}

export class HttpApiError extends Error implements ApiError {
  status: number;
  code: string;
  details?: Record<string, string[]>;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "HttpApiError";
    this.status = error.status;
    this.code = error.code;
    this.details = error.details;
  }
}

function getStoredAuthToken(): string | null {
  if (isBackendConfigured()) return null;
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem("ara_auth_token");
  } catch {
    return null;
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  isFormData?: boolean;
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const result = await apiRequestWithMetadata<T>(path, options);
  return result.data;
}

export function apiUpload<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<T> {
  if (!isBackendConfigured()) {
    return Promise.reject(
      new HttpApiError({
        status: 0,
        code: "BACKEND_NOT_CONFIGURED",
        message: "Backend base URL (NEXT_PUBLIC_API_BASE_URL) is not configured.",
      })
    );
  }

  return new Promise<T>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${API_BASE_URL}${path}`);
    request.withCredentials = true;
    request.timeout = timeoutMs;
    const token = getStoredAuthToken();
    if (token) request.setRequestHeader("Authorization", `Bearer ${token}`);

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(Math.min(95, Math.round((event.loaded / event.total) * 95)));
    };
    request.onerror = () => reject(new HttpApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Unable to reach the backend server. Check that your backend is running and CORS is enabled.",
    }));
    request.ontimeout = () => reject(new HttpApiError({
      status: 408,
      code: "REQUEST_TIMEOUT",
      message: "The backend server took too long to respond. Please try again.",
    }));
    request.onload = () => {
      let payload: unknown;
      try {
        payload = JSON.parse(request.responseText);
      } catch {
        payload = null;
      }

      if (request.status < 200 || request.status >= 300) {
        const body = payload && typeof payload === "object" ? payload : {};
        const message =
          "message" in body && typeof body.message === "string"
            ? body.message
            : `Request failed with status ${request.status}`;
        const code = "code" in body && typeof body.code === "string" ? body.code : "API_ERROR";
        reject(new HttpApiError({ status: request.status, code, message }));
        return;
      }
      onProgress?.(100);
      resolve(payload as T);
    };
    request.send(formData);
  });
}

export async function apiRequestWithMetadata<T>(
  path: string,
  options: RequestOptions = {}
): Promise<{ data: T; headers: Headers }> {
  if (!isBackendConfigured()) {
    throw new HttpApiError({
      status: 0,
      code: "BACKEND_NOT_CONFIGURED",
      message: "Backend base URL (NEXT_PUBLIC_API_BASE_URL) is not configured.",
    });
  }

  const { body, isFormData = false, timeoutMs = DEFAULT_TIMEOUT_MS, headers, ...rest } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const requestHeaders = new Headers(headers);
  if (!isFormData && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const token = getStoredAuthToken();
  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      credentials: rest.credentials ?? "include",
      headers: requestHeaders,
      body: isFormData ? (body as BodyInit) : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") ?? "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json().catch(() => null) : await response.text().catch(() => "");

    if (!response.ok) {
      const message =
        (payload && typeof payload === "object" && "message" in payload && typeof payload.message === "string"
          ? payload.message
          : null) ?? `Request failed with status ${response.status}`;

      const code =
        (payload && typeof payload === "object" && "code" in payload && typeof payload.code === "string"
          ? payload.code
          : null) ?? "API_ERROR";

      throw new HttpApiError({
        status: response.status,
        code,
        message,
        details:
          payload && typeof payload === "object" && "details" in payload
            ? (payload.details as Record<string, string[]>)
            : undefined,
      });
    }

    return { data: payload as T, headers: response.headers };
  } catch (err) {
    if (err instanceof HttpApiError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new HttpApiError({
        status: 408,
        code: "REQUEST_TIMEOUT",
        message: "The backend server took too long to respond. Please try again.",
      });
    }
    throw new HttpApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: "Unable to reach the backend server. Check that your backend is running and CORS is enabled.",
    });
  } finally {
    clearTimeout(timer);
  }
}
