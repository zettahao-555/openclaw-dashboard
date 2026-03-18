import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/schema";

export async function GET(req: NextRequest) {
  const db = getDb();
  const params = req.nextUrl.searchParams;
  const range = params.get("range") || "30d";
  const groupBy = params.get("groupBy") || "day";

  let daysBack = 30;
  if (range === "7d") daysBack = 7;
  if (range === "90d") daysBack = 90;

  const since = Date.now() - daysBack * 86400000;

  // Daily token usage
  const dailyFormat = groupBy === "hour" ? "%Y-%m-%d %H:00" : "%Y-%m-%d";
  const daily = db.prepare(`
    SELECT
      strftime('${dailyFormat}', created_at / 1000, 'unixepoch', 'localtime') as date,
      SUM(input_tokens) as input_tokens,
      SUM(output_tokens) as output_tokens,
      SUM(input_tokens + output_tokens) as total_tokens,
      SUM(cost_cents) as cost_cents,
      COUNT(*) as api_calls
    FROM token_usage
    WHERE created_at >= ?
    GROUP BY date
    ORDER BY date
  `).all(since);

  // By provider
  const byProvider = db.prepare(`
    SELECT
      provider,
      SUM(input_tokens + output_tokens) as total_tokens,
      SUM(cost_cents) as total_cost_cents,
      COUNT(*) as call_count
    FROM token_usage
    WHERE created_at >= ?
    GROUP BY provider
    ORDER BY total_cost_cents DESC
  `).all(since);

  // By model
  const byModel = db.prepare(`
    SELECT
      model, provider,
      SUM(input_tokens + output_tokens) as total_tokens,
      SUM(cost_cents) as total_cost_cents,
      COUNT(*) as call_count
    FROM token_usage
    WHERE created_at >= ?
    GROUP BY model
    ORDER BY total_cost_cents DESC
  `).all(since);

  // By project
  const byProject = db.prepare(`
    SELECT
      project_name,
      SUM(input_tokens + output_tokens) as total_tokens,
      SUM(cost_cents) as total_cost_cents,
      COUNT(*) as call_count
    FROM token_usage
    WHERE created_at >= ?
    GROUP BY project_name
    ORDER BY total_cost_cents DESC
  `).all(since);

  // Recent records
  const recent = db.prepare(`
    SELECT * FROM token_usage
    WHERE created_at >= ?
    ORDER BY created_at DESC
    LIMIT 50
  `).all(since);

  return NextResponse.json({
    daily,
    byProvider,
    byModel,
    byProject,
    recent,
  });
}
