export declare function sendEmailVerificationOtp(email: string, fullName: string, otp: string): Promise<void>;
export declare function sendPasswordResetEmail(email: string, fullName: string, resetUrl: string): Promise<void>;
