import { DEMO_USER } from "@/data/demoResumes";
import { ApiResponse } from "@/types/api";
import {
  AuthSession,
  ForgotPasswordPayload,
  LoginPayload,
  PendingEmailVerification,
  RegisterPayload,
  ResendOtpPayload,
  ResendOtpResult,
  ResetPasswordPayload,
  UserProfile,
  VerifyOtpPayload,
} from "@/types/user";
import { API_ENDPOINTS, ENABLE_DEMO_FALLBACK, apiRequest, isBackendConfigured } from "./api";

const STORAGE_USER_KEY = "ara_demo_user";
const STORAGE_TOKEN_KEY = "ara_auth_token";

export function persistAuthSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  try {
    if (isBackendConfigured()) {
      window.localStorage.removeItem(STORAGE_TOKEN_KEY);
    } else if (session.token) {
      window.localStorage.setItem(STORAGE_TOKEN_KEY, session.token);
    }
    window.localStorage.setItem(
      STORAGE_USER_KEY,
      JSON.stringify(isBackendConfigured() ? { ...session.user, profileImage: "" } : session.user)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_TOKEN_KEY);
    window.localStorage.removeItem(STORAGE_USER_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(STORAGE_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function hasActiveSession(): boolean {
  if (isBackendConfigured()) {
    return getStoredUserProfile() !== null;
  }
  const token = getStoredToken();
  return typeof token === "string" && token.trim().length > 0;
}

export function getStoredUserProfile(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export const authService = {
  async login(payload: LoginPayload): Promise<ApiResponse<AuthSession>> {
    if (isBackendConfigured()) {
      const session = await apiRequest<AuthSession>(API_ENDPOINTS.auth.login, {
        method: "POST",
        body: payload,
      });
      persistAuthSession(session);
      return { data: session, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 450));
    const session: AuthSession = {
      user: {
        ...DEMO_USER,
        email: payload.email.trim() || DEMO_USER.email,
      },
      token: "demo-session-token",
      isDemoSession: true,
    };
    persistAuthSession(session);
    return {
      data: session,
      isDemo: true,
      message: "Signed in using Demo Mode (no backend connected).",
    };
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<PendingEmailVerification>> {
    if (!isBackendConfigured()) {
      throw new Error("Email verification requires a connected backend. Demo signup is disabled.");
    }

    const data = await apiRequest<PendingEmailVerification>(API_ENDPOINTS.auth.register, {
      method: "POST",
      body: payload,
    });
    return { data, isDemo: false };
  },

  async verifyOtp(payload: VerifyOtpPayload): Promise<ApiResponse<AuthSession>> {
    if (!isBackendConfigured()) {
      throw new Error("Email verification requires a connected backend.");
    }

    const session = await apiRequest<AuthSession>(API_ENDPOINTS.auth.verifyOtp, {
      method: "POST",
      body: payload,
    });
    persistAuthSession(session);
    return { data: session, isDemo: false };
  },

  async resendOtp(payload: ResendOtpPayload): Promise<ApiResponse<ResendOtpResult>> {
    if (!isBackendConfigured()) {
      throw new Error("Email verification requires a connected backend.");
    }

    const data = await apiRequest<ResendOtpResult>(API_ENDPOINTS.auth.resendOtp, {
      method: "POST",
      body: payload,
    });
    return { data, isDemo: false };
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<ApiResponse<{ sent: boolean }>> {
    if (isBackendConfigured()) {
      const data = await apiRequest<{ sent: boolean }>(API_ENDPOINTS.auth.forgotPassword, {
        method: "POST",
        body: payload,
      });
      return { data, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      data: { sent: true },
      isDemo: true,
      message: "Simulated in Demo Mode. Actual email delivery requires backend integration.",
    };
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<ApiResponse<{ reset: boolean }>> {
    if (isBackendConfigured()) {
      const data = await apiRequest<{ reset: boolean }>(API_ENDPOINTS.auth.resetPassword, {
        method: "POST",
        body: payload,
      });
      return { data, isDemo: false };
    }

    if (!ENABLE_DEMO_FALLBACK) {
      throw new Error("Backend API is not configured.");
    }

    await new Promise((resolve) => setTimeout(resolve, 450));
    if (!payload.token || payload.token.trim().toLowerCase() === "invalid") {
      throw new Error("This password reset token is invalid or has expired.");
    }

    return {
      data: { reset: true },
      isDemo: true,
      message: "Password reset simulated in Demo Mode. Real password updates happen on the backend.",
    };
  },

  async getProfile(): Promise<ApiResponse<UserProfile>> {
    if (isBackendConfigured()) {
      const profile = await apiRequest<UserProfile>(API_ENDPOINTS.user.profile, {
        method: "GET",
      });
      return { data: profile, isDemo: false };
    }

    return {
      data: getStoredUserProfile() ?? DEMO_USER,
      isDemo: true,
    };
  },

  async getCurrentUser(): Promise<UserProfile> {
    return apiRequest<UserProfile>(API_ENDPOINTS.auth.me, { method: "GET" });
  },

  async updateProfile(profile: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> {
    if (isBackendConfigured()) {
      const updated = await apiRequest<UserProfile>(API_ENDPOINTS.user.updateProfile, {
        method: "PUT",
        body: profile,
      });
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(
            STORAGE_USER_KEY,
            JSON.stringify({ ...updated, profileImage: "" })
          );
        } catch {
          // Keep the in-memory profile current if browser storage is unavailable.
        }
      }
      return { data: updated, isDemo: false };
    }

    const current = getStoredUserProfile() ?? DEMO_USER;
    const updated = { ...current, ...profile };
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
    }
    return {
      data: updated,
      isDemo: true,
      message: "Profile updated locally in Demo Mode.",
    };
  },

  async logout(): Promise<void> {
    if (isBackendConfigured()) {
      try {
        await apiRequest(API_ENDPOINTS.auth.logout, { method: "POST" });
      } catch {
        // Proceed with local cleanup even if backend session already expired
      }
    }
    clearAuthSession();
  },

  async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
    await apiRequest(API_ENDPOINTS.user.password, {
      method: "PUT",
      body: { currentPassword, newPassword },
    });
  },

  async deleteAccount(): Promise<void> {
    await apiRequest(API_ENDPOINTS.user.account, { method: "DELETE" });
    clearAuthSession();
  },
};
