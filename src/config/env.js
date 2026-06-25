import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: Number(process.env.PORT ?? 4000),
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  SUPABASE_URL:
    process.env.SUPABASE_URL ??
    process.env.VITE_SUPABASE_URL ??
    "https://cfcanqawclxwieftmjxj.supabase.co",
  SUPABASE_ANON_KEY:
    process.env.SUPABASE_ANON_KEY ??
    process.env.VITE_SUPABASE_ANON_KEY ??
    "sb_publishable_JdcMbCds7aOvKxk5Ph0aVA_c2Iyv0Nb",
  MAKE_WEBHOOK_URL:
    process.env.MAKE_WEBHOOK_URL ?? "https://hook.eu2.make.com/propflow-demo-webhook",
  NODE_ENV: process.env.NODE_ENV ?? "development"
};
