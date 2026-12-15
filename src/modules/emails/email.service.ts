import type {
  EmailProvider,
  SendEmailOptions,
  SendEmailResult,
} from "../../providers/email-provider.js";

export class EmailService {
  constructor(private readonly provider: EmailProvider) { }

  async send(options: SendEmailOptions): Promise<SendEmailResult> {
    return this.provider.send(options);
  }
}
