import { NextResponse } from "next/server";
import { getDb } from "@/db/schema";

export async function GET() {
  const db = getDb();
  const now = Date.now();
  const todayStart = new Date().setHours(0, 0, 0, 0);
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();

  // Today stats
  const todayStats = db.prepare(`
    SELECT COALESCE(SUM(input_tokens + output_tokens), 0) as tokens,
           COALESCE(SUM(cost_cents), 0) as cost,
           COUNT(*) as calls
    FROM token_usage WHERE created_at >= ?
  `).get(todayStart) as { tokens: number; cost: number; calls: number };

  // Month stats
  const monthStats = db.prepare(`
    SELECT COALESCE(SUM(input_tokens + output_tokens), 0) as tokens,
           COALESCE(SUM(cost_cents), 0) as cost,
           COUNT(*) as calls
    FROM token_usage WHERE created_at >= ?
  `).get(monthStart) as { tokens: number; cost: number; calls: number };

  // Active sessions
  const activeSessions = db.prepare(`
    SELECT COUNT(*) as c FROM sessions WHERE status IN ('idle', 'streaming', 'tool_executing')
  `).get() as { c: number };

  // Total projects & skills
  const totalProjects = db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number };
  const totalSkills = db.prepare("SELECT COUNT(*) as c FROM skills").get() as { c: number };

  // Avg latency (last 24h)
  const latency = db.prepare(`
    SELECT COALESCE(AVG(latency_ms), 0) as avg_lat FROM api_calls WHERE created_at >= ? AND status = 'success'
  `).get(now - 86400000) as { avg_lat: number };

  // Error rate (last 24h)
  const errorRate = db.prepare(`
    SELECT
      CAST(SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) AS REAL) / MAX(COUNT(*), 1) as rate
    FROM api_calls WHERE created_at >= ?
  `).get(now - 86400000) as { rate: number };

  return NextResponse.json({
    today_tokens: todayStats.tokens,
    today_cost_cents: todayStats.cost,
    today_api_calls: todayStats.calls,
    month_tokens: monthStats.tokens,
    month_cost_cents: monthStats.cost,
    month_api_calls: monthStats.calls,
    active_sessions: activeSessions.c,
    total_projects: totalProjects.c,
    total_skills: totalSkills.c,
    avg_latency_ms: Math.round(latency.avg_lat),
    error_rate: Math.round(errorRate.rate * 10000) / 100,
  });
}
