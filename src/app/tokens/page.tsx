"use client";
import { useState } from "react";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TokenTrendChart,
  CostTrendChart,
  ProviderPieChart,
  ProjectBarChart,
} from "@/components/dashboard/token-chart";
import { useFetch } from "@/lib/hooks";
import { formatNumber } from "@/lib/utils";
import { Coins, TrendingUp, Zap, BarChart3 } from "lucide-react";

export default function TokensPage() {
  const [range, setRange] = useState("30d");
  const { data, loading } = useFetch<{
    daily: Array<{ date: string; input_tokens: number; output_tokens: number; total_tokens: number; cost_cents: number; api_calls: number }>;
    byProvider: Array<{ provider: string; total_tokens: number; total_cost_cents: number; call_count: number }>;
    byModel: Array<{ model: string; provider: string; total_tokens: number; total_cost_cents: number; call_count: number }>;
    byProject: Array<{ project_name: string; total_tokens: number; total_cost_cents: number; call_count: number }>;
  }>(`/api/tokens?range=${range}`, 30000);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalTokens = data.daily.reduce((s, d) => s + d.total_tokens, 0);
  const totalCost = data.daily.reduce((s, d) => s + d.cost_cents, 0);
  const totalCalls = data.daily.reduce((s, d) => s + d.api_calls, 0);
  const avgTokensPerCall = totalCalls > 0 ? Math.round(totalTokens / totalCalls) : 0;

  return (
    <div>
      <Header title="Token & API 监控" subtitle="追踪 Token 使用量、费用和 API 调用情况" />
      <div className="p-6 space-y-6">
        {/* Range selector */}
        <div className="flex items-center gap-2">
          {["7d", "30d", "90d"].map((r) => (
            <Button
              key={r}
              variant={range === r ? "primary" : "secondary"}
              size="sm"
              onClick={() => setRange(r)}
            >
              {r === "7d" ? "7 天" : r === "30d" ? "30 天" : "90 天"}
            </Button>
          ))}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="总 Tokens" value={formatNumber(totalTokens)} icon={<Zap size={20} />} />
          <StatCard title="总费用" value={`$${(totalCost / 100).toFixed(2)}`} icon={<Coins size={20} />} />
          <StatCard title="API 调用次数" value={formatNumber(totalCalls)} icon={<BarChart3 size={20} />} />
          <StatCard title="平均 Tokens/调用" value={formatNumber(avgTokensPerCall)} icon={<TrendingUp size={20} />} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TokenTrendChart data={data.daily} />
          <CostTrendChart data={data.daily} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ProviderPieChart data={data.byProvider} />
          <ProjectBarChart data={data.byProject} />
        </div>

        {/* Model breakdown table */}
        <Card>
          <CardHeader>
            <CardTitle>模型使用详情</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-800">
                    <th className="text-left py-3 px-4 text-zinc-400 font-medium">模型</th>
                    <th className="text-left py-3 px-4 text-zinc-400 font-medium">Provider</th>
                    <th className="text-right py-3 px-4 text-zinc-400 font-medium">Tokens</th>
                    <th className="text-right py-3 px-4 text-zinc-400 font-medium">费用</th>
                    <th className="text-right py-3 px-4 text-zinc-400 font-medium">调用次数</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byModel.map((m, i) => (
                    <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                      <td className="py-3 px-4 font-mono text-zinc-200">{m.model}</td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          m.provider === "anthropic" ? "purple" :
                          m.provider === "openai" ? "success" : "info"
                        }>
                          {m.provider}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right text-zinc-300">{formatNumber(m.total_tokens)}</td>
                      <td className="py-3 px-4 text-right text-zinc-300">${(m.total_cost_cents / 100).toFixed(4)}</td>
                      <td className="py-3 px-4 text-right text-zinc-300">{m.call_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
