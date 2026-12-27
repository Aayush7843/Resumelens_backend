"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";
import { cn } from "@/lib/format";
import { ThemePreference } from "@/types/user";

interface ThemeToggleProps {
  variant?: "icon" | "pill";
  className?: string;
}

export function ThemeToggle({ variant = "icon", className }: ThemeToggleProps) {
  const { isHydrated, settings, updateSettingsState } = useWorkspace();

  const resolvedIsDark = (() => {
    if (!isHydrated) return false;
    if (settings.theme === "dark") return true;
    if (settings.theme === "light") return false;
    if (typeof window !== "undefined") {
      return window.matchMedia("(prefers-color-scheme: dark)").matches;
    }
    return false;
  })();

  const handleQuickToggle = () => {
    const nextTheme: ThemePreference = resolvedIsDark ? "light" : "dark";
    updateSettingsState({ theme: nextTheme });
  };

  if (variant === "pill") {
    const options: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
      { value: "light", label: "Light", icon: Sun },
      { value: "dark", label: "Dark", icon: Moon },
      { value: "system", label: "System", icon: Monitor },
    ];

    return (
      <div
        role="group"
        aria-label="Theme preference"
        className={cn(
          "inline-flex items-center rounded-md border border-line bg-canvas p-0.5",
          className
        )}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = isHydrated && settings.theme === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => updateSettingsState({ theme: opt.value })}
              aria-pressed={active}
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors",
                active
                  ? "bg-surface text-ink shadow-card border border-line"
                  : "text-ink-muted hover:text-ink border border-transparent"
              )}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden sm:inline">{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleQuickToggle}
      aria-label={resolvedIsDark ? "Switch to light theme" : "Switch to dark theme"}
      title={resolvedIsDark ? "Switch to light theme" : "Switch to dark theme"}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink transition-colors",
        className
      )}
    >
      {!isHydrated ? (
        <Sun className="h-4 w-4 opacity-50" />
      ) : resolvedIsDark ? (
        <Sun className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
