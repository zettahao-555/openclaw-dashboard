"use client";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/ui/stat-card";
import { SessionList } from "@/components/dashboard/session-list";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useFetch } from "@/lib/hooks";
import { formatNumber, timeAgo } from "@/lib/utils";
import type { SessionRecord } from "@/lib/types";
import {
  Activity,
  Cpu,
  HardDrive,
  Wifi,
  Play,
  RefreshCw,
  Terminal,
} from "lucide-react";
import { useState } from "react";

export default function DevOpsPage() {
  const { data: sessions, loading, refetch } = useFetch<SessionRecord[]>("/api/sessions", 5000);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  if (loading || !sessions) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const active = sessions.filter((s) => ["streaming", "tool_executing", "idle"].includes(s.status));
  const streaming = sessions.filter((s) => s.status === "streaming");
  const executing = sessions.filter((s) => s.status === "tool_executing");
  const totalTokens = sessions.reduce((s, sess) => s + sess.total_tokens, 0);

  const filteredSessions = filter === "all" ? sessions :
    filter === "active" ? active :
    sessions.filter((s) => s.status === "completed");

  const handleAction = async (action: string, session: SessionRecord) => {
    if (action === "delete") {
      await fetch("/api/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id }),
      });
      refetch();
    } else if (action === "stop") {
      await fetch("/api/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: session.id, status: "completed" }),
      });
      refetch();
    }
  };

  return (
    <div>
      <Header title="运行状态" subtitle="监控所有 Agent 会话和系统状态" />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            title="活跃会话"
            value={active.length}
            icon={<Activity size={20} />}
            subtitle={`${streaming.length} 推理中, ${executing.length} 执行中`}
          />
          <StatCard
            title="总会话"
            value={sessions.length}
            icon={<Terminal size={20} />}
          />
          <StatCard
            title="总 Token 消耗"
            value={formatNumber(totalTokens)}
            icon={<Cpu size={20} />}
          />
          <StatCard
            title="系统状态"
            value="正常"
            icon={<Wifi size={20} />}
            subtitle="所有服务运行中"
          />
        </div>

        {/* System health */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-900/30 flex items-center justify-center">
                    <Cpu size={20} className="text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400">CPU</p>
                    <p className="text-lg font-bold text-zinc-100">23%</p>
                  </div>
                </div>
                <div className="w-24 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: "23%" }} />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-900/30 flex items-center justify-center">
                    <HardDrive size={20} className="text-blue-400" />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400">内存</p>
                    <p className="text-lg font-bold text-zinc-100">4.2 GB</p>
                  </div>
                </div>
                <div className="w-24 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: "52%" }} />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-900/30 flex items-center justify-center">
                    <Wifi size={20} className="text-purple-400" />
                  </div>
                  <div>
                    <p className="text-sm text-zinc-400">网络</p>
                    <p className="text-lg font-bold text-zinc-100">稳定</p>
                  </div>
                </div>
                <Badge variant="success">在线</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Session filter & list */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>会话列表</CardTitle>
            <div className="flex items-center gap-2">
              {(["all", "active", "completed"] as const).map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setFilter(f)}
                >
                  {f === "all" ? "全部" : f === "active" ? "活跃" : "已完成"}
                </Button>
              ))}
            </div>
          </CardHeader>
          <CardContent>
            <SessionList sessions={filteredSessions} onAction={handleAction} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
