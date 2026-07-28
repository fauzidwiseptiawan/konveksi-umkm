import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>("MAIL_HOST");
    const port = this.configService.get<number>("MAIL_PORT");
    const user = this.configService.get<string>("MAIL_USER");
    const pass = this.configService.get<string>("MAIL_PASS");

    if (host && port && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465, // true for port 465, false for other ports (like 587)
        auth: {
          user,
          pass,
        },
      });
      this.logger.log("📨 Mail transporter initialized successfully.");
    } else {
      this.logger.warn(
        "⚠️ Mail transporter configuration is incomplete. Emails will be logged to the console instead.",
      );
    }
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:3000";
    const verifyUrl = `${appUrl}/api/v1/auth/verify-email?token=${token}`;

    this.logger.log(`📧 [EMAIL VERIFICATION] Sent to: ${email}`);
    this.logger.log(`🔗 Verification Link: ${verifyUrl}`);
    this.logger.log(`🔑 Verification Token: ${token}`);

    if (this.transporter) {
      const mailFrom =
        this.configService.get<string>("MAIL_FROM") ||
        '"App Generator" <noreply@example.com>';
      try {
        await this.transporter.sendMail({
          from: mailFrom,
          to: email,
          subject: "Verify Your Email Address",
          html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
              <h2>Email Verification</h2>
              <p>Thank you for registering! Please verify your email by clicking the link below:</p>
              <p style="margin: 20px 0;">
                <a href="${verifyUrl}" target="_blank" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Verify Email</a>
              </p>
              <p>Or copy and paste this URL into your browser:</p>
              <p><a href="${verifyUrl}" target="_blank">${verifyUrl}</a></p>
              <p style="font-size: 0.9em; color: #666; margin-top: 30px;">If you did not request this, please ignore this email.</p>
            </div>
          `,
        });
        this.logger.log(`✅ Verification email sent to ${email} via SMTP.`);
      } catch (error) {
        this.logger.error(
          `❌ Failed to send verification email to ${email}:`,
          error.stack,
        );
      }
    }
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const appUrl =
      this.configService.get<string>("APP_URL") || "http://localhost:3000";
    const resetUrl = `${appUrl}/api/v1/auth/reset-password?token=${token}`;

    this.logger.log(`📧 [PASSWORD RESET] Sent to: ${email}`);
    this.logger.log(`🔗 Password Reset Link: ${resetUrl}`);
    this.logger.log(`🔑 Reset Token: ${token}`);

    if (this.transporter) {
      const mailFrom =
        this.configService.get<string>("MAIL_FROM") ||
        '"App Generator" <noreply@example.com>';
      try {
        await this.transporter.sendMail({
          from: mailFrom,
          to: email,
          subject: "Reset Your Password",
          html: `
            <div style="font-family: sans-serif; padding: 20px; color: #333;">
              <h2>Reset Your Password</h2>
              <p>You requested a password reset. Please click the link below to set a new password:</p>
              <p style="margin: 20px 0;">
                <a href="${resetUrl}" target="_blank" style="background-color: #f44336; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset Password</a>
              </p>
              <p>Or copy and paste this URL into your browser:</p>
              <p><a href="${resetUrl}" target="_blank">${resetUrl}</a></p>
              <p>This link will expire in 1 hour.</p>
              <p style="font-size: 0.9em; color: #666; margin-top: 30px;">If you did not request this, please ignore this email.</p>
            </div>
          `,
        });
        this.logger.log(`✅ Password reset email sent to ${email} via SMTP.`);
      } catch (error) {
        this.logger.error(
          `❌ Failed to send password reset email to ${email}:`,
          error.stack,
        );
      }
    }
  }
}
