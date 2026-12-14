"use client";

import Link from "next/link";
import {
  Pencil,
  LayoutDashboard,
  Plus,
  Settings,
  LogOut,
  CheckCircle2,
} from "lucide-react";

interface AdminEditToolbarProps {
  adminEmail: string;
  editMode: boolean;
  onToggleEditMode: () => void;
  onOpenHeroEditor: () => void;
  onOpenNewTemplate: () => void;
  onSignOut: () => void;
}

export function AdminEditToolbar({
  adminEmail,
  editMode,
  onToggleEditMode,
  onOpenHeroEditor,
  onOpenNewTemplate,
  onSignOut,
}: AdminEditToolbarProps) {
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-full border border-gold/45 bg-charcoal/95 px-4 py-2.5 text-ivory shadow-[0_20px_50px_rgba(28,27,26,0.45)] backdrop-blur-xl">
        {/* Left: Status + Edit Mode Toggle */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              editMode
                ? "bg-gradient-to-r from-gold-dark via-gold to-gold-light text-charcoal shadow-sm"
                : "bg-white/10 text-ivory hover:bg-white/20"
            }`}
          >
            {editMode ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Pencil className="h-3.5 w-3.5 text-gold" />
            )}
            <span>{editMode ? "Edit Mode: ON" : "Edit Mode: OFF"}</span>
          </button>

          <span className="hidden md:inline-block max-w-[160px] truncate text-[11px] text-ivory/65">
            {adminEmail}
          </span>
        </div>

        {/* Right: Quick Edit Actions & Dashboard */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenHeroEditor}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-ivory/90 hover:border-gold/50 hover:text-gold-light transition-colors"
          >
            <Settings className="h-3.5 w-3.5 text-gold" />
            <span className="hidden sm:inline">Hero &amp; Settings</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewTemplate}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-ivory/90 hover:border-gold/50 hover:text-gold-light transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-gold" />
            <span className="hidden sm:inline">Add Template</span>
          </button>

          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-full bg-ivory/15 px-3.5 py-1.5 text-[11px] font-semibold text-gold-light hover:bg-ivory/25 transition-colors"
          >
            <LayoutDashboard className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </Link>

          <button
            type="button"
            onClick={onSignOut}
            title="Sign out"
            aria-label="Sign out"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-ivory/75 hover:border-red-400/50 hover:text-red-300 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
