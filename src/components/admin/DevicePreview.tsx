"use client";

import { ExternalLink, Monitor, RotateCw, Smartphone, Tablet } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, cx } from "./ui";

/** Common screen sizes (CSS pixels). The invitation renders at the real size and is scaled down to fit the panel. */
const DEVICES = [
  { id: "small", label: "Small phone", w: 360, h: 740, bezel: 8, radius: 30, icon: Smartphone },
  { id: "phone", label: "Phone", w: 390, h: 844, bezel: 8, radius: 34, icon: Smartphone },
  { id: "large", label: "Large phone", w: 430, h: 932, bezel: 8, radius: 38, icon: Smartphone },
  { id: "tablet", label: "Tablet", w: 768, h: 1024, bezel: 14, radius: 28, icon: Tablet },
  { id: "computer", label: "Computer", w: 1366, h: 768, bezel: 10, radius: 12, icon: Monitor },
] as const;
type DeviceId = (typeof DEVICES)[number]["id"];

const STORE_KEY = "teabkar:preview-device";

/** Live invitation preview with a device picker: small/regular/large phone, tablet and computer. */
export function DevicePreview({ src, reloadKey, onReload, dirty }: { src: string; reloadKey: number; onReload: () => void; dirty: boolean }) {
  const [id, setId] = useState<DeviceId>("phone");
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState({ w: 384, h: 700 });

  // Remember the last device on this computer (a convenience; the preview works without it).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORE_KEY);
      if (DEVICES.some((d) => d.id === saved)) setId(saved as DeviceId);
    } catch {}
  }, []);
  const pick = (next: DeviceId) => {
    setId(next);
    try {
      localStorage.setItem(STORE_KEY, next);
    } catch {}
  };

  // Fit the device into the panel's width and most of the window's height.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setRoom({ w: el.clientWidth, h: Math.max(360, window.innerHeight * 0.78) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const d = DEVICES.find((x) => x.id === id) ?? DEVICES[1];
  const outerW = d.w + 2 * d.bezel;
  const outerH = d.h + 2 * d.bezel;
  const scale = Math.min(1, room.w / outerW, room.h / outerH);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm text-neutral-500">
        <span className="flex items-center gap-1.5">
          <Smartphone size={16} /> Preview {dirty && <span className="text-amber-600">(save to update)</span>}
        </span>
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={onReload} title="Reload">
            <RotateCw size={14} />
          </Button>
          <a href={src} target="_blank" className="inline-flex h-8 items-center rounded-lg px-2.5 hover:bg-neutral-100" title="Open in new tab">
            <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <div role="radiogroup" aria-label="Preview device" className="mb-1 grid grid-cols-5 gap-1 rounded-xl bg-neutral-100 p-1">
        {DEVICES.map((x) => {
          const Icon = x.icon;
          const on = x.id === id;
          return (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => pick(x.id)}
              title={`${x.label} · ${x.w}×${x.h}`}
              className={cx(
                "flex flex-col items-center gap-0.5 rounded-lg px-1 py-1.5 text-[11px] leading-tight transition",
                on ? "bg-white font-semibold text-rose-700 shadow-sm" : "text-neutral-600 hover:bg-white/60",
              )}
            >
              <Icon size={x.id === "small" ? 13 : x.id === "large" ? 17 : 15} />
              <span className="truncate">{x.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mb-2 text-center text-xs text-neutral-400">
        {d.w} × {d.h}
        {scale < 1 && ` · shown at ${Math.round(scale * 100)}%`}
      </p>

      <div ref={box} className="w-full">
        <div className="mx-auto" style={{ width: outerW * scale, height: outerH * scale }}>
          <div
            className="overflow-hidden border-solid border-neutral-900 bg-neutral-900 shadow-xl"
            style={{ width: outerW, height: outerH, borderWidth: d.bezel, borderRadius: d.radius, transform: `scale(${scale})`, transformOrigin: "top left" }}
          >
            <iframe
              key={reloadKey}
              src={src}
              title={`Invitation preview, ${d.label}`}
              className="block bg-white"
              style={{ width: d.w, height: d.h, borderRadius: Math.max(0, d.radius - d.bezel) }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
