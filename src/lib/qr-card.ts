import type { EventConfig } from "./types";

/** Colours, fonts and wording shared by the printed QR sheets and the single-card PNG on the Guests page. */
export type QrCardTheme = {
  hosts: string;
  accent: string;
  gold: string;
  nameColor: string;
  fontKh: string;
  fontBodyKh: string;
  english: boolean;
};

/** Bold serif for Latin guest names; Khmer letters fall back to the event's body font. */
export const QR_NAME_FONT = "Cormorant Garamond";
export const QR_NAME_FONT_HREF = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&display=swap";

export function qrCardTheme(config: EventConfig, hosts: string): QrCardTheme {
  const lotus = config.theme === "lotus";
  const accent = lotus ? config.lotus.olive : config.primaryColor;
  return {
    hosts,
    accent,
    // Deep gold prints better on white paper than the light gold used on screen.
    gold: lotus ? config.lotus.goldDeep : "#a8801e",
    nameColor: mixHex(accent, "#000000", 0.35),
    fontKh: config.fontKh,
    fontBodyKh: config.fontBodyKh,
    english: config.english,
  };
}

const WORDS = {
  kh: { invited: "សូមគោរពអញ្ជើញ", scan: "ស្កេនដើម្បីបើកធៀប" },
  en: { invited: "Cordially invited", scan: "Scan to open your invitation" },
};

/** Khmer wording unless the event offers English and the guest reads English. */
export const qrCardWords = (theme: QrCardTheme, guestLang: string) => WORDS[theme.english && guestLang === "en" ? "en" : "kh"];

/** Long names (couples, "& Husband") get a smaller size so they stay on one line and every QR code stays the same size. */
export const nameScale = (name: string) => (name.length > 30 ? 0.74 : name.length > 22 ? 0.86 : 1);

/** `a` blended toward `b` by `t` (0-1). Colours that aren't #rgb/#rrggbb come back unchanged. */
function mixHex(a: string, b: string, t: number) {
  const rgb = (hex: string) => {
    const h = hex.trim().replace(/^#/, "");
    const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
    return /^[0-9a-f]{6}$/i.test(full) ? [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) : null;
  };
  const x = rgb(a);
  const y = rgb(b);
  if (!x || !y) return a;
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
