"use client";
import { useWorkspace } from "@/hooks/useWorkspace";
import { Check, Palette } from "lucide-react";

const palettes = [
  { id: "indigo", name: "Forest", color: "#3f6b55" },
  { id: "sage", name: "Sage", color: "#647b68" },
  { id: "ocean", name: "Ocean", color: "#287a8a" },
] as const;

export function PalettePicker() {
  const { settings, updateSettingsState, isHydrated } = useWorkspace();
  const selected = settings.colorPalette || "indigo";
  return (
    <div className="group relative">
      <button type="button" aria-label="Choose colour theme" title="Choose colour theme"
        className="inline-flex h-8 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink-secondary hover:bg-subtle">
        <Palette className="h-3.5 w-3.5" /> Theme
      </button>
      <div className="invisible absolute right-0 top-full z-50 mt-2 w-44 translate-y-1 rounded-xl border border-line bg-surface p-2 opacity-0 shadow-elevated transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <p className="px-2 pb-2 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Accent palette</p>
        {palettes.map((palette) => (
          <button key={palette.id} type="button" onClick={() => updateSettingsState({ colorPalette: palette.id })}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-xs text-ink hover:bg-subtle">
            <span className="h-4 w-4 rounded-full border border-black/10" style={{ background: palette.color }} />
            <span className="flex-1 text-left">{palette.name}</span>
            {isHydrated && selected === palette.id && <Check className="h-3.5 w-3.5 text-accent" />}
          </button>
        ))}
      </div>
    </div>
  );
}
