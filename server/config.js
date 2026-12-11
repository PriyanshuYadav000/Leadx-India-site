// Loads settings from .env (on your Mac) or Hostinger environment variables (live).
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.join(__dirname, "..");
export const PUBLIC_DIR = path.join(ROOT_DIR, "public");

dotenv.config({ path: path.join(ROOT_DIR, ".env"), quiet: true });

export const config = {
  port: Number(process.env.PORT) || 3000,
  crmApiUrl: process.env.CRM_API_URL || "https://erp.appshree.in/api/leads/public",
  crmApiKey: process.env.CRM_API_KEY || "",
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 5,
  rateLimitWindowMin: Number(process.env.RATE_LIMIT_WINDOW_MIN) || 10,
};
