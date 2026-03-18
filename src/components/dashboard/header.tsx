"use client";
import { Bell, Search, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-sm px-6 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="搜索..."
            className="bg-zinc-800/50 border border-zinc-700 rounded-lg pl-9 pr-4 py-1.5 text-sm text-zinc-300 placeholder:text-zinc-500 focus:outline-none focus:border-blue-600 w-64"
          />
        </div>
        <Button variant="ghost" size="sm">
          <RefreshCw size={16} />
        </Button>
        <Button variant="ghost" size="sm" className="relative">
          <Bell size={16} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500" />
        </Button>
      </div>
    </header>
  );
}
