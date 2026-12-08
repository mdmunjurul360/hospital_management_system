// ============================================================
// mail.service.ts - Sends the login verification code by email.
// Real email needs SMTP env vars on the host (Render dashboard):
//   SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM
// For Gmail: SMTP_HOST=smtp.gmail.com, SMTP_PORT=465,
// SMTP_USER=your gmail, SMTP_PASS=16-char App Password.
// If SMTP is not configured we say so honestly - we never
// pretend an email was sent.
// ============================================================
import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  isConfigured(): boolean {
    return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
  }

  async sendLoginCode(email: string, code: string): Promise<void> {
    if (!this.isConfigured()) {
      throw new ServiceUnavailableException(
        'Email verification is not configured on the server yet. Please contact the hospital, or use a demo account.',
      );
    }
    const port = Number(process.env.SMTP_PORT || 465);
    // Local development only: SMTP_HOST=json captures mail instead of
    // sending it, so the OTP flow can be tested without a mailbox.
    // Never set this in production.
    const transporter =
      process.env.SMTP_HOST === 'json'
        ? nodemailer.createTransport({ jsonTransport: true })
        : nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
          });
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'Aru Care Hospital - your login verification code',
        text: `Your Aru Care Hospital login verification code is: ${code}\n\nIt expires in 10 minutes. If you did not try to log in, ignore this email.`,
        html: `<p>Your Aru Care Hospital login verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px">${code}</p><p>It expires in 10 minutes. If you did not try to log in, ignore this email.</p>`,
      });
    } catch (err) {
      this.logger.error(`Failed to send login code email: ${(err as Error).message}`);
      throw new ServiceUnavailableException(
        'Could not send the verification email. Please try again later.',
      );
    }
  }
}
