"use client";

import { useStore } from "@/lib/store";
import { Bell, RotateCw, Sprout } from "lucide-react";

export default function Topbar() {
  const workspace = useStore((s) => s.workspace);
  const resetDemo = useStore((s) => s.resetDemo);
  return (
    <header className="no-print sticky top-0 z-30 bg-white/80 backdrop-blur border-b border-ink-100">
      <div className="flex items-center justify-between px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 grid place-items-center">
            <Sprout className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs text-ink-500 font-medium flex items-center gap-1.5">
              Workspace
              <span
                className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 uppercase tracking-wide"
                title="All data is stored locally in your browser"
              >
                Demo
              </span>
            </div>
            <div className="text-base font-semibold text-ink-900">
              {workspace.name}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (confirm("Reset demo data to defaults?")) resetDemo();
            }}
            className="btn-ghost"
            title="Reset demo data"
          >
            <RotateCw className="w-4 h-4" />
            <span className="hidden sm:inline">Reset demo</span>
          </button>
          <button className="btn-ghost" aria-label="Notifications">
            <Bell className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
