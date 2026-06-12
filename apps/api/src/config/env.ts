import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  WEB_ORIGIN: z.string().default("http://localhost:5173"),
  MONGODB_URI: z.string().default("mongodb://localhost:27017/k12_platform"),
  USE_MEMORY_DB: z.coerce.boolean().default(false),
  SEED_ON_START: z.coerce.boolean().default(false),
  JWT_ACCESS_SECRET: z.string().default("dev-access-secret-change-me"),
  JWT_REFRESH_SECRET: z.string().default("dev-refresh-secret-change-me"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("7d"),
  SMTP_HOST: z.string().default("localhost"),
  SMTP_PORT: z.coerce.number().default(1025),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  SMTP_FROM: z.string().default("K12 Platform <noreply@school.example>")
}).refine((data) => {
  if (data.NODE_ENV === "production") {
    return data.JWT_ACCESS_SECRET !== "dev-access-secret-change-me" &&
           data.JWT_REFRESH_SECRET !== "dev-refresh-secret-change-me";
  }
  return true;
}, {
  message: "In production mode, JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be explicitly set and cannot be the default development values.",
  path: ["JWT_ACCESS_SECRET", "JWT_REFRESH_SECRET"]
});

export const env = envSchema.parse(process.env);
