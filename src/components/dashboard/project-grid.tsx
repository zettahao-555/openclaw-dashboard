"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { timeAgo } from "@/lib/utils";
import type { ProjectRecord } from "@/lib/types";
import {
  FolderGit2,
  Play,
  Trash2,
  ExternalLink,
  GitBranch,
  Code2,
  Clock,
  Plus,
} from "lucide-react";

const langColors: Record<string, string> = {
  TypeScript: "info",
  JavaScript: "warning",
  Python: "success",
  Rust: "danger",
  Go: "purple",
};

const sourceIcons: Record<string, string> = {
  local: "📁",
  git: "🔗",
  npm: "📦",
  template: "📋",
};

export function ProjectGrid({
  projects,
  onAction,
}: {
  projects: ProjectRecord[];
  onAction?: (action: string, project: ProjectRecord) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {projects.map((project) => (
        <Card
          key={project.id}
          className="p-5 hover:border-zinc-700 transition-all hover:shadow-lg hover:shadow-blue-900/5 group cursor-pointer"
          onClick={() => onAction?.("open", project)}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-600/20 border border-blue-800/30 flex items-center justify-center text-2xl">
                {sourceIcons[project.source] || "📁"}
              </div>
              <div>
                <h4 className="font-semibold text-zinc-200 group-hover:text-blue-400 transition-colors">
                  {project.name}
                </h4>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={langColors[project.language] as never || "default"}>
                    {project.language || "Unknown"}
                  </Badge>
                  {project.framework && (
                    <span className="text-xs text-zinc-500">{project.framework}</span>
                  )}
                </div>
              </div>
            </div>
            <Badge variant={project.status === "active" ? "success" : "default"}>
              {project.status === "active" ? "活跃" : "已归档"}
            </Badge>
          </div>

          <p className="text-sm text-zinc-400 mt-3 line-clamp-2">
            {project.description || "暂无描述"}
          </p>

          <div className="mt-3 text-xs text-zinc-600 font-mono truncate">
            {project.path}
          </div>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800">
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {timeAgo(project.last_opened_at)}
              </span>
              {project.source_url && (
                <span className="flex items-center gap-1">
                  <GitBranch size={12} />
                  git
                </span>
              )}
            </div>
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onAction?.("launch", project); }}
                title="启动 Agent"
              >
                <Play size={14} className="text-emerald-400" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onAction?.("delete", project); }}
                className="text-red-400"
              >
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        </Card>
      ))}

      {/* Add project card */}
      <Card
        className="p-5 border-dashed border-zinc-700 hover:border-blue-800/50 transition-all cursor-pointer flex items-center justify-center min-h-[220px] group"
        onClick={() => onAction?.("add", {} as ProjectRecord)}
      >
        <div className="text-center">
          <div className="w-14 h-14 rounded-full bg-zinc-800 group-hover:bg-blue-900/30 flex items-center justify-center mx-auto mb-3 transition-colors">
            <Plus size={28} className="text-zinc-500 group-hover:text-blue-400 transition-colors" />
          </div>
          <p className="text-sm text-zinc-400 group-hover:text-zinc-300">添加项目</p>
          <p className="text-xs text-zinc-600 mt-1">克隆 Git 仓库或导入本地项目</p>
        </div>
      </Card>
    </div>
  );
}
