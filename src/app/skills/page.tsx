"use client";
import { useState } from "react";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/ui/stat-card";
import { SkillGrid } from "@/components/dashboard/skill-grid";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/lib/hooks";
import type { SkillRecord } from "@/lib/types";
import { Puzzle, Download, ToggleRight, Search, Filter, Plus } from "lucide-react";

export default function SkillsPage() {
  const { data: skills, loading, refetch } = useFetch<SkillRecord[]>("/api/skills", 10000);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "plugin" | "skill" | "extension">("all");

  if (loading || !skills) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const enabled = skills.filter((s) => s.enabled);
  const plugins = skills.filter((s) => s.source_type === "plugin");
  const community = skills.filter((s) => s.source === "community");

  const filtered = skills.filter((s) => {
    const matchSearch = !search ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === "all" || s.source_type === filterType;
    return matchSearch && matchType;
  });

  const handleAction = async (action: string, skill: SkillRecord) => {
    if (action === "enable" || action === "disable") {
      await fetch("/api/skills", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: skill.id, enabled: action === "enable" ? 1 : 0 }),
      });
      refetch();
    } else if (action === "delete") {
      await fetch("/api/skills", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: skill.id }),
      });
      refetch();
    }
  };

  return (
    <div>
      <Header title="Skills 管理" subtitle="安装、配置和管理 AI 技能插件" />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="已安装" value={skills.length} icon={<Puzzle size={20} />} />
          <StatCard title="已启用" value={enabled.length} icon={<ToggleRight size={20} />} />
          <StatCard title="插件" value={plugins.length} icon={<Download size={20} />} />
          <StatCard title="社区" value={community.length} icon={<Search size={20} />} />
        </div>

        {/* Search & filter */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="搜索 Skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="flex items-center gap-2">
            {(["all", "skill", "plugin", "extension"] as const).map((t) => (
              <Button
                key={t}
                variant={filterType === t ? "primary" : "secondary"}
                size="sm"
                onClick={() => setFilterType(t)}
              >
                {t === "all" ? "全部" : t}
              </Button>
            ))}
          </div>
        </div>

        {/* Skill grid */}
        <SkillGrid skills={filtered} onAction={handleAction} />

        {/* Skill store preview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download size={18} className="text-blue-400" />
              Skill 商店推荐
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: "Auto Commit", desc: "自动生成语义化 Git 提交", downloads: "2.3K" },
                { name: "Code Explain", desc: "深度代码解释与注释生成", downloads: "1.8K" },
                { name: "API Generator", desc: "从 Schema 生成完整 REST API", downloads: "956" },
              ].map((item) => (
                <div key={item.name} className="p-4 rounded-lg bg-zinc-800/30 border border-zinc-700/50 hover:border-blue-800/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <h5 className="font-medium text-zinc-200">{item.name}</h5>
                    <Badge variant="info">推荐</Badge>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">{item.desc}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-zinc-500 flex items-center gap-1">
                      <Download size={12} /> {item.downloads}
                    </span>
                    <Button variant="secondary" size="sm">安装</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
