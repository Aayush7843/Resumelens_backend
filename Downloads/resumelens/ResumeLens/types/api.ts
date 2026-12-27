export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  data: T;
  isDemo: boolean;
  message?: string;
}

export interface ApiEndpointConfig {
  auth: {
    login: string;
    register: string;
    verifyOtp: string;
    resendOtp: string;
    forgotPassword: string;
    resetPassword: string;
    logout: string;
    me: string;
  };
  user: {
    profile: string;
    updateProfile: string;
    password: string;
    account: string;
    profileStats: string;
  };
  resume: {
    upload: string;
    quickScan: string;
    analyze: string;
    claim: (id: string) => string;
    jobMatch: string;
    history: string;
    detail: (id: string) => string;
    delete: (id: string) => string;
  };
  share: {
    create: string;
    preview: (id: string) => string;
    revoke: (id: string) => string;
  };
  jobMatch: {
    create: string;
    history: string;
    detail: (id: string) => string;
    delete: (id: string) => string;
  };
  dashboard: {
    stats: string;
    recentActivity: string;
  };
}
