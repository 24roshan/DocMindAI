import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
dotenv.config();
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
  throw new Error("Missing SUPABASE_SERVICE_KEY or SUPABASE_URL in .env");
}
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY,
);
