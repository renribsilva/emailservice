import nodemailer, { type Transporter } from "nodemailer";
import type {
  EmailProvider,
  SendEmailOptions,
  SendEmailResult,
} from "../email-provider.js";
import { env } from "../../config/env.js";

export class SmtpProvider implements EmailProvider {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASSWORD,
      },
    });
  }

  async verify(): Promise<void> {
    await this.transporter.verify();
  }

  async send(options: SendEmailOptions): Promise<SendEmailResult> {
    const result = await this.transporter.sendMail({
      from: {
        name: "WikiStudy",
        address: options.from,
      },
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });

    return {
      messageId: result.messageId,
    };
  }
}
