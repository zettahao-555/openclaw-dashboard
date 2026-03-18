"use client";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export function Card({ className, children, onClick }: { className?: string; children: ReactNode; onClick?: (e: React.MouseEvent) => void }) {
  return (
    <div className={cn("rounded-xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm p-6", className)} onClick={onClick}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mb-4", className)}>{children}</div>;
}

export function CardTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h3 className={cn("text-lg font-semibold text-zinc-100", className)}>{children}</h3>;
}

export function CardDescription({ children }: { children: ReactNode }) {
  return <p className="text-sm text-zinc-400 mt-1">{children}</p>;
}

export function CardContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("", className)}>{children}</div>;
}
