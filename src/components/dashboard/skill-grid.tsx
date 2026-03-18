"use client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { timeAgo } from "@/lib/utils";
import type { SkillRecord } from "@/lib/types";
import { Puzzle, Download, Trash2, ToggleLeft, ToggleRight, ExternalLink } from "lucide-react";

const sourceColors: Record<string, string> = {
  plugin: "purple",
  community: "info",
  local: "success",
};

export function SkillGrid({
  skills,
  onAction,
}: {
  skills: SkillRecord[];
  onAction?: (action: string, skill: SkillRecord) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {skills.map((skill) => (
        <Card key={skill.id} className="p-5 hover:border-zinc-700 transition-colors group">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600/20 to-blue-600/20 border border-purple-800/30 flex items-center justify-center">
                <Puzzle size={20} className="text-purple-400" />
              </div>
              <div>
                <h4 className="font-medium text-zinc-200">{skill.name}</h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant={sourceColors[skill.source_type] as never || "default"}>
                    {skill.source_type}
                  </Badge>
                  <span className="text-xs text-zinc-500">v{skill.version}</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => onAction?.(skill.enabled ? "disable" : "enable", skill)}
              className="text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              {skill.enabled ? (
                <ToggleRight size={24} className="text-emerald-400" />
              ) : (
                <ToggleLeft size={24} className="text-zinc-600" />
              )}
            </button>
          </div>

          <p className="text-sm text-zinc-400 mt-3 line-clamp-2">{skill.description}</p>

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-800">
            <div className="flex items-center gap-3 text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <Download size={12} />
                {skill.install_count}
              </span>
              <span>来源: {skill.source}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onAction?.("delete", skill)}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-red-400"
            >
              <Trash2 size={14} />
            </Button>
          </div>
        </Card>
      ))}

      {/* Add new skill card */}
      <Card className="p-5 border-dashed border-zinc-700 hover:border-zinc-600 transition-colors cursor-pointer flex items-center justify-center min-h-[180px]">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
            <Download size={24} className="text-zinc-500" />
          </div>
          <p className="text-sm text-zinc-400">安装新 Skill</p>
          <p className="text-xs text-zinc-600 mt-1">从商店浏览或本地导入</p>
        </div>
      </Card>
    </div>
  );
}
