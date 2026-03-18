"use client";
import { useState } from "react";
import { Header } from "@/components/dashboard/header";
import { StatCard } from "@/components/ui/stat-card";
import { ProjectGrid } from "@/components/dashboard/project-grid";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useFetch } from "@/lib/hooks";
import type { ProjectRecord } from "@/lib/types";
import {
  FolderGit2,
  GitBranch,
  Search,
  Plus,
  Download,
  Star,
  Clock,
  LayoutGrid,
  List,
} from "lucide-react";

export default function ProjectsPage() {
  const { data: projects, loading, refetch } = useFetch<ProjectRecord[]>("/api/projects", 10000);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", path: "", description: "", source_url: "", language: "", framework: "" });

  if (loading || !projects) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const active = projects.filter((p) => p.status === "active");
  const gitProjects = projects.filter((p) => p.source === "git");
  const recentlyUsed = projects.filter((p) => Date.now() - p.last_opened_at < 7 * 86400000);

  const filtered = projects.filter((p) =>
    !search ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase()) ||
    p.language.toLowerCase().includes(search.toLowerCase())
  );

  const handleAction = async (action: string, project: ProjectRecord) => {
    if (action === "delete") {
      await fetch("/api/projects", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: project.id }),
      });
      refetch();
    } else if (action === "add") {
      setShowAddModal(true);
    }
  };

  const handleAddProject = async () => {
    if (!newProject.name || !newProject.path) return;
    await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newProject),
    });
    setShowAddModal(false);
    setNewProject({ name: "", path: "", description: "", source_url: "", language: "", framework: "" });
    refetch();
  };

  return (
    <div>
      <Header title="项目管理" subtitle="管理所有项目，一键启动 Agent" />
      <div className="p-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard title="总项目" value={projects.length} icon={<FolderGit2 size={20} />} />
          <StatCard title="活跃项目" value={active.length} icon={<Star size={20} />} />
          <StatCard title="Git 项目" value={gitProjects.length} icon={<GitBranch size={20} />} />
          <StatCard title="最近使用" value={recentlyUsed.length} icon={<Clock size={20} />} />
        </div>

        {/* Search & controls */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="搜索项目..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-800/50 border border-zinc-700 rounded-lg pl-9 pr-4 py-2 text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:border-blue-600"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant={view === "grid" ? "primary" : "secondary"} size="sm" onClick={() => setView("grid")}>
              <LayoutGrid size={16} />
            </Button>
            <Button variant={view === "list" ? "primary" : "secondary"} size="sm" onClick={() => setView("list")}>
              <List size={16} />
            </Button>
            <Button variant="success" size="sm" onClick={() => setShowAddModal(true)}>
              <Plus size={16} /> 添加项目
            </Button>
          </div>
        </div>

        {/* Project grid */}
        <ProjectGrid projects={filtered} onAction={handleAction} />

        {/* Templates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download size={18} className="text-emerald-400" />
              项目模板
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { name: "Next.js Starter", desc: "全栈 React 框架", icon: "⚡", lang: "TypeScript" },
                { name: "FastAPI Backend", desc: "Python API 服务", icon: "🐍", lang: "Python" },
                { name: "CLI Tool", desc: "Node.js 命令行工具", icon: "🔧", lang: "TypeScript" },
                { name: "Chrome Extension", desc: "浏览器插件模板", icon: "🌐", lang: "JavaScript" },
              ].map((tmpl) => (
                <div key={tmpl.name} className="p-4 rounded-lg bg-zinc-800/30 border border-zinc-700/50 hover:border-emerald-800/50 transition-colors cursor-pointer group">
                  <div className="text-3xl mb-2">{tmpl.icon}</div>
                  <h5 className="font-medium text-zinc-200 group-hover:text-emerald-400 transition-colors">{tmpl.name}</h5>
                  <p className="text-xs text-zinc-400 mt-1">{tmpl.desc}</p>
                  <Badge variant="default" className="mt-2">{tmpl.lang}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Add project modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowAddModal(false)}>
            <Card className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
              <CardHeader>
                <CardTitle>添加新项目</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { key: "name", label: "项目名称", placeholder: "my-project" },
                    { key: "path", label: "项目路径", placeholder: "/Users/haochen/my-project" },
                    { key: "description", label: "描述", placeholder: "项目描述..." },
                    { key: "source_url", label: "Git URL (可选)", placeholder: "https://github.com/..." },
                    { key: "language", label: "语言", placeholder: "TypeScript" },
                    { key: "framework", label: "框架", placeholder: "Next.js" },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="block text-sm text-zinc-400 mb-1">{field.label}</label>
                      <input
                        type="text"
                        placeholder={field.placeholder}
                        value={newProject[field.key as keyof typeof newProject]}
                        onChange={(e) => setNewProject({ ...newProject, [field.key]: e.target.value })}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-sm text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  ))}
                  <div className="flex justify-end gap-3 pt-2">
                    <Button variant="secondary" onClick={() => setShowAddModal(false)}>取消</Button>
                    <Button variant="primary" onClick={handleAddProject}>添加</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
