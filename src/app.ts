import Fastify from "fastify";
import rateLimit from "@fastify/rate-limit";
import { SmtpProvider } from "./providers/smtp/smtp.provider.js";
import { EmailService } from "./modules/emails/email.service.js";
import { registerEmailRoutes } from "./modules/emails/email.routes.js";

export async function buildApp() {
  const app = Fastify({
    logger: true,
  });

  await app.register(rateLimit, {
    global: false,
    hook: "preHandler",
    keyGenerator: (request) => {
      const apiKey = request.headers["x-api-key"];

      return typeof apiKey === "string" ? apiKey : request.ip;
    },
  });

  const provider = new SmtpProvider();
  const emailService = new EmailService(provider);

  app.get("/v1/health", async () => {
    return {
      status: "ok",
      service: "email-service",
    };
  });

  registerEmailRoutes(app, emailService);

  return app;
}
