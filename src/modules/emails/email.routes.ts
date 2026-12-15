import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { EmailService } from "./email.service.js";
import { env } from "../../config/env.js";

const sendEmailSchema = z.object({
  to: z.array(z.email()).min(1).max(10),
  subject: z.string().trim().min(1).max(200),
  html: z.string().min(1).max(100_000),
  text: z.string().max(100_000).optional(),
});

export function registerEmailRoutes(
  app: FastifyInstance,
  emailService: EmailService,
) {
  app.post(
    "/v1/emails",
    {
      preValidation: async (request, reply) => {
        const apiKey = request.headers["x-api-key"];

        if (apiKey !== env.API_KEY) {
          return reply.code(401).send({
            ok: false,
            error: "Invalid API key.",
          });
        }
      },
      config: {
        rateLimit: {
          max: 10,
          timeWindow: "1 minute",
        },
      },
    },
    async (request, reply) => {
      const apiKey = request.headers["x-api-key"];

      if (apiKey !== env.API_KEY) {
        return reply.code(401).send({
          ok: false,
          error: "Invalid API key.",
        });
      }

      const validation = sendEmailSchema.safeParse(request.body);

      if (!validation.success) {
        return reply.code(400).send({
          ok: false,
          error: "Invalid email data.",
          details: validation.error.issues.map((issue) => ({
            path: issue.path,
            message: issue.message,
          })),
        });
      }

      try {
        const result = await emailService.send({
          from: env.SMTP_USER,
          ...validation.data,
        });

        return reply.code(200).send({
          ok: true,
          id: result.messageId,
        });
      } catch (error) {
        request.log.error(error);

        return reply.code(500).send({
          ok: false,
          error: "Failed to send email.",
        });
      }
    });
}
