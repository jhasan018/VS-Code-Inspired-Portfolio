"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { THEME_OPTIONS, type FrontendTheme } from "@/lib/theme-config";

export default function ThemeSettings({ initialTheme }: { initialTheme: FrontendTheme }) {
  const [active, setActive] = useState(initialTheme);
  const [saving, setSaving] = useState(false);
  async function selectTheme(theme: FrontendTheme) {
    setSaving(true);
    const response = await fetch("/api/theme", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme }) });
    setSaving(false);
    if (!response.ok) return toast.error("Could not switch the frontend theme.");
    setActive(theme);
    toast.success(`${THEME_OPTIONS.find(item => item.id === theme)?.name} is now live.`);
  }
  return <div>
    <h1 className="text-2xl font-bold text-white mb-2">Frontend theme</h1>
    <p className="text-[#858585] text-sm mb-8">Choose the default public experience. Visitors can also switch themes live from the floating theme button.</p>
    <div className="grid md:grid-cols-2 gap-5">
      {THEME_OPTIONS.map(theme => <button key={theme.id} disabled={saving} onClick={() => selectTheme(theme.id)} className={`text-left rounded-xl border p-6 transition-all ${active === theme.id ? "border-[#007acc] bg-[#007acc]/10" : "border-[#3c3c3c] bg-[#252526] hover:border-[#666]"}`}>
        <div className="flex gap-2 mb-6">{theme.colors.map(color => <span key={color} className="h-12 flex-1 rounded-md" style={{ background: color }} />)}</div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-white font-semibold">{theme.name}</h2>
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-white/10 text-[#bdbdbd]">{theme.badge}</span>
            </div>
            <p className="text-[#c5c5c5] text-xs font-medium mt-1">{theme.tagline}</p>
            <p className="text-[#858585] text-xs mt-1">{theme.description}</p>
          </div>
          {active === theme.id && <span className="text-[10px] uppercase tracking-widest text-[#4ec9b0]">Live</span>}
        </div>
      </button>)}
    </div>
  </div>;
}
