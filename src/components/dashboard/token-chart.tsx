"use client";
import { useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { DailyStats, ProviderStats, ModelStats } from "@/lib/types";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];

interface TokenChartProps {
  daily: DailyStats[];
  byProvider: ProviderStats[];
  byModel: ModelStats[];
  byProject: { project_name: string; total_tokens: number; total_cost_cents: number; call_count: number }[];
}

export function TokenTrendChart({ data }: { data: DailyStats[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Token 使用趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="inputGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="outputGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 12 }} tickFormatter={(v) => v.slice(5)} />
            <YAxis tick={{ fill: "#71717a", fontSize: 12 }} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v)} />
            <Tooltip
              contentStyle={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 8 }}
              labelStyle={{ color: "#a1a1aa" }}
              formatter={(value: unknown, name: unknown) => [Number(value).toLocaleString(), name === "input_tokens" ? "输入 Tokens" : "输出 Tokens"]}
            />
            <Area type="monotone" dataKey="input_tokens" stroke="#3b82f6" fill="url(#inputGrad)" strokeWidth={2} />
            <Area type="monotone" dataKey="output_tokens" stroke="#8b5cf6" fill="url(#outputGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function CostTrendChart({ data }: { data: DailyStats[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>费用趋势</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="date" tick={{ fill: "#71717a", fontSize: 12 }} tickFormatter={(v) => v.slice(5)} />
            <YAxis tick={{ fill: "#71717a", fontSize: 12 }} tickFormatter={(v) => `$${(v / 100).toFixed(2)}`} />
            <Tooltip
              contentStyle={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 8 }}
              formatter={(value: unknown) => [`$${(Number(value) / 100).toFixed(4)}`, "费用"]}
            />
            <Bar dataKey="cost_cents" fill="#10b981" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ProviderPieChart({ data }: { data: ProviderStats[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Provider 分布</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={4}
              dataKey="total_cost_cents"
              nameKey="provider"
              label={({ name, percent }: { name?: string; percent?: number }) => `${name || ""} ${((percent || 0) * 100).toFixed(0)}%`}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 8 }}
              formatter={(value: unknown) => [`$${(Number(value) / 100).toFixed(4)}`, "费用"]}
            />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ProjectBarChart({ data }: { data: { project_name: string; total_tokens: number; total_cost_cents: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>项目 Token 消耗</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis type="number" tick={{ fill: "#71717a", fontSize: 12 }} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v)} />
            <YAxis dataKey="project_name" type="category" tick={{ fill: "#a1a1aa", fontSize: 12 }} width={140} />
            <Tooltip
              contentStyle={{ background: "#18181b", border: "1px solid #27272a", borderRadius: 8 }}
              formatter={(value: unknown) => [Number(value).toLocaleString(), "Tokens"]}
            />
            <Bar dataKey="total_tokens" radius={[0, 4, 4, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
