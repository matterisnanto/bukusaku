import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

  if (!supabaseUrl || !serviceKey) {
    return NextResponse.json({ error: "Missing Supabase env variables" }, { status: 500 });
  }

  // Use service role key to bypass RLS for table existence check
  const supabase = createClient(supabaseUrl, serviceKey);

  const tables = ["wallets", "categories", "transactions", "budgets", "savings_goals"];
  const results: Record<string, { exists: boolean; count?: number; error?: string }> = {};

  for (const table of tables) {
    try {
      const { count, error } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });

      if (error) {
        results[table] = { exists: false, error: error.message };
      } else {
        results[table] = { exists: true, count: count ?? 0 };
      }
    } catch (err) {
      results[table] = {
        exists: false,
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  return NextResponse.json({ tables: results });
}
