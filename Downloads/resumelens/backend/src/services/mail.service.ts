import nodemailer from "nodemailer";
import { env } from "../config/env";
import { ApiError } from "../utils/ApiError";

export async function sendEmailVerificationOtp(
  email: string,
  fullName: string,
  otp: string
): Promise<void> {
  await sendEmail(
    email,
    "Verify your ResumeLens account",
    `Hello ${fullName},\n\nYour ResumeLens verification code is ${otp}. It expires in 5 minutes and can only be used once.\n\nIf you did not create this account, you can ignore this email.`
  );
}

export async function sendPasswordResetEmail(
  email: string,
  fullName: string,
  resetUrl: string
): Promise<void> {
  await sendEmail(
    email,
    "Reset your ResumeLens password",
    `Hello ${fullName},\n\nUse the following link to reset your password. It expires in one hour:\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`
  );
}

async function sendEmail(to: string, subject: string, text: string): Promise<void> {
  if (!env.SMTP_USER || !env.SMTP_PASSWORD) {
    throw new ApiError(503, "EMAIL_NOT_CONFIGURED", "Email delivery is not configured.");
  }

  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
  });

  try {
    await transport.sendMail({
      from: env.SMTP_FROM || env.SMTP_USER,
      to,
      subject,
      text,
    });
  } catch {
    throw new ApiError(502, "EMAIL_DELIVERY_FAILED", "Could not send the email. Check SMTP configuration.");
  } finally {
    transport.close();
  }
}
