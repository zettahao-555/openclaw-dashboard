"use client";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/lib/hooks";
import { formatNumber } from "@/lib/utils";
import type { DashboardSummary } from "@/lib/types";
import type { SessionRecord } from "@/lib/types";
import {
  Coins,
  Activity,
  Zap,
  FolderGit2,
  Puzzle,
  Clock,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const { data: stats, loading } = useFetch<DashboardSummary>("/api/stats", 10000);
  const { data: sessions } = useFetch<SessionRecord[]>("/api/sessions", 5000);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-zinc-500 mt-3">加载中...</p>
        </div>
      </div>
    );
  }

  const activeSessions = sessions?.filter((s) =>
    ["streaming", "tool_executing", "idle"].includes(s.status)
  ) || [];

  return (
    <div>
      <Header title="总览" subtitle="OpenClaw 操作系统级仪表盘" />
      <div className="p-6 space-y-6">
        {/* Top Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
          <StatCard
            title="今日 Tokens"
            value={formatNumber(stats.today_tokens)}
            icon={<Coins size={20} />}
            trend={{ value: 12, label: "vs 昨日" }}
          />
          <StatCard
            title="今日费用"
            value={`$${(stats.today_cost_cents / 100).toFixed(2)}`}
            icon={<TrendingUp size={20} />}
          />
          <StatCard
            title="本月 Tokens"
            value={formatNumber(stats.month_tokens)}
            icon={<Zap size={20} />}
          />
          <StatCard
            title="本月费用"
            value={`$${(stats.month_cost_cents / 100).toFixed(2)}`}
            icon={<Coins size={20} />}
          />
          <StatCard
            title="活跃会话"
            value={stats.active_sessions}
            icon={<Activity size={20} />}
          />
          <StatCard
            title="平均延迟"
            value={`${stats.avg_latency_ms}ms`}
            icon={<Clock size={20} />}
            subtitle={`错误率 ${stats.error_rate}%`}
          />
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Active sessions */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity size={18} className="text-blue-400" />
                活跃会话
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeSessions.slice(0, 5).map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        s.status === "streaming" ? "bg-blue-400 animate-pulse" :
                        s.status === "tool_executing" ? "bg-amber-400 animate-pulse" :
                        "bg-emerald-400"
                      }`} />
                      <div>
                        <span className="text-sm font-medium text-zinc-200">{s.project_name}</span>
                        <span className="text-xs text-zinc-500 ml-2">{s.model}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={
                        s.status === "streaming" ? "info" :
                        s.status === "tool_executing" ? "warning" : "success"
                      }>
                        {s.status === "streaming" ? "推理中" : s.status === "tool_executing" ? "执行中" : "空闲"}
                      </Badge>
                      <span className="text-xs text-zinc-500">{formatNumber(s.total_tokens)} tokens</span>
                    </div>
                  </div>
                ))}
                {activeSessions.length === 0 && (
                  <p className="text-center text-zinc-500 py-6">暂无活跃会话</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap size={18} className="text-amber-400" />
                快速概览
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <FolderGit2 size={16} className="text-blue-400" />
                    <span className="text-sm text-zinc-300">项目总数</span>
                  </div>
                  <span className="text-lg font-bold text-zinc-100">{stats.total_projects}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <Puzzle size={16} className="text-purple-400" />
                    <span className="text-sm text-zinc-300">Skills 总数</span>
                  </div>
                  <span className="text-lg font-bold text-zinc-100">{stats.total_skills}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <Activity size={16} className="text-emerald-400" />
                    <span className="text-sm text-zinc-300">今日 API 调用</span>
                  </div>
                  <span className="text-lg font-bold text-zinc-100">{stats.today_api_calls}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={16} className="text-red-400" />
                    <span className="text-sm text-zinc-300">错误率</span>
                  </div>
                  <span className="text-lg font-bold text-zinc-100">{stats.error_rate}%</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/30">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-cyan-400" />
                    <span className="text-sm text-zinc-300">本月调用</span>
                  </div>
                  <span className="text-lg font-bold text-zinc-100">{formatNumber(stats.month_api_calls)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
