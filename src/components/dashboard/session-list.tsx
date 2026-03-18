"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { timeAgo, formatNumber } from "@/lib/utils";
import type { SessionRecord } from "@/lib/types";
import { Play, Square, RotateCcw, Trash2, Terminal, Circle } from "lucide-react";

const statusConfig: Record<string, { label: string; variant: string; color: string }> = {
  streaming: { label: "推理中", variant: "info", color: "bg-blue-400" },
  tool_executing: { label: "工具执行", variant: "warning", color: "bg-amber-400" },
  idle: { label: "空闲", variant: "success", color: "bg-emerald-400" },
  completed: { label: "已完成", variant: "default", color: "bg-zinc-500" },
  error: { label: "错误", variant: "danger", color: "bg-red-400" },
};

export function SessionList({
  sessions,
  onAction,
}: {
  sessions: SessionRecord[];
  onAction?: (action: string, session: SessionRecord) => void;
}) {
  return (
    <div className="space-y-3">
      {sessions.map((session) => {
        const status = statusConfig[session.status] || statusConfig.idle;
        const isActive = ["streaming", "tool_executing", "idle"].includes(session.status);

        return (
          <Card key={session.id} className="p-4 hover:border-zinc-700 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${status.color} ${isActive && session.status !== "idle" ? "animate-pulse" : ""}`} />
                  <span className="font-medium text-zinc-200 truncate">{session.project_name || "未命名会话"}</span>
                  <Badge variant={status.variant as never}>{status.label}</Badge>
                </div>
                <div className="ml-5 mt-2 flex items-center gap-4 text-xs text-zinc-500">
                  <span className="flex items-center gap-1">
                    <Terminal size={12} />
                    {session.provider}/{session.model}
                  </span>
                  <span>{formatNumber(session.total_tokens)} tokens</span>
                  <span>${(session.total_cost_cents / 100).toFixed(4)}</span>
                  <span>{session.message_count} 消息</span>
                  <span>{timeAgo(session.last_active_at)}</span>
                </div>
                {session.project_path && (
                  <div className="ml-5 mt-1 text-xs text-zinc-600 font-mono truncate">
                    {session.project_path}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 ml-4">
                {isActive && session.status !== "idle" && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onAction?.("stop", session)}
                    title="停止"
                  >
                    <Square size={14} />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAction?.("restart", session)}
                  title="重启"
                >
                  <RotateCcw size={14} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAction?.("delete", session)}
                  title="删除"
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
      {sessions.length === 0 && (
        <div className="text-center py-12 text-zinc-500">
          <Terminal size={48} className="mx-auto mb-3 opacity-30" />
          <p>暂无活跃会话</p>
        </div>
      )}
    </div>
  );
}
