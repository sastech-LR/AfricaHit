import { z } from "zod";

const envSchema = z.object({
  PORT: z.string().default("3000"),
  NODE_ENV: z.string().default("development"),
  DATABASE_URL: z.string().default("file:./dev.db"),
  BETTER_AUTH_SECRET: z.string().default("default-secret-change-in-production"),
  BACKEND_URL: z.string().optional(),
});

export const env = envSchema.parse(process.env);
