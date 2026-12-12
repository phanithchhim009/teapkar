import QRCode from "qrcode";
import { nameScale, QR_NAME_FONT, qrCardWords, type QrCardTheme } from "@/lib/qr-card";

// The same artwork as CornerFlourish and LotusIcon in components/invite/lotus/Art.tsx (80×80 and 64×36 units).
const CORNER_STROKES = [
  "M4 76C4 36 36 4 76 4",
  "M10 60c0-24 18-44 42-48",
  "M14 46c4-14 14-24 28-28-8 6-10 14-4 17 5 2.4 9-2 6-5.4",
  "M22 34c-6 0-9-5-6-9 3-3.6 8-1.6 7.4 2.4",
  "M4 76c3-6 7-8 12-8M76 4c-6 3-8 7-8 12",
];
const CORNER_LEAF = "M6 6c9 .6 14 5 14 13.4C11 19.4 6.6 15 6 6Z";
const LOTUS = [
  "M32 4c4.6 5.4 5.6 12.4 0 22-5.6-9.6-4.6-16.6 0-22Z",
  "M32 26c1.8-7.6 6.4-13 14-15.4-1 7.4-6.2 13-14 15.4Z",
  "M32 26c-1.8-7.6-6.4-13-14-15.4 1 7.4 6.2 13 14 15.4Z",
  "M32 26.4c5.8-4.4 13-6.4 21-5.4-4 4.6-11.4 6.6-21 5.4Z",
  "M32 26.4c-5.8-4.4-13-6.4-21-5.4 4 4.6 11.4 6.6 21 5.4Z",
  "M8 29.5c8 3.6 40 3.6 48 0",
];

const W = 1000;
const H = 1100;

/** Adds the stylesheets (once) and waits for the fonts the card uses, giving up after a few seconds. */
async function loadFonts(hrefs: string[], theme: QrCardTheme, name: string) {
  await Promise.all(
    hrefs.map((href) => {
      if (document.querySelector(`link[data-qr-font="${CSS.escape(href)}"]`)) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.qrFont = href;
        link.onload = link.onerror = () => resolve();
        document.head.appendChild(link);
      });
    }),
  );
  const loads = Promise.all([
    document.fonts.load(`40px "${theme.fontKh}"`, `${theme.hosts}ក`),
    document.fonts.load(`28px "${theme.fontBodyKh}"`, `សូមគោរពអញ្ជើញ ${name}`),
    document.fonts.load(`700 60px "${QR_NAME_FONT}"`, name || "A"),
  ]);
  // A font that fails or is slow only means a fallback font; the card is still drawn.
  await Promise.race([loads.catch(() => undefined), new Promise((r) => setTimeout(r, 5000))]);
}

/** Font size (px) that fits `text` in `max` px, from `start` down to `min`. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, min: number, max: number) {
  let px = start;
  for (; px > min; px -= 2) {
    ctx.font = font(px);
    if (ctx.measureText(text).width <= max) return px;
  }
  ctx.font = font(min);
  return min;
}

/** Splits a name into two lines near the middle, at a space. */
function twoLines(name: string): [string, string] {
  const words = name.split(" ");
  let best: [string, string] = [name, ""];
  let gap = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < gap) {
      gap = Math.abs(a.length - b.length);
      best = [a, b];
    }
  }
  return best;
}

/**
 * One guest's QR card as a PNG data URL, designed like a card on the printed QR sheet: invitation-colour frame with
 * gold corners, lotus, the hosts' names, "សូមគោរពអញ្ជើញ", the guest's name, their QR code and a scan hint.
 */
export async function renderQrCard({
  link,
  name,
  lang,
  theme,
  fontHrefs,
}: {
  link: string;
  name: string;
  lang: string;
  theme: QrCardTheme;
  fontHrefs: string[];
}): Promise<string> {
  await loadFonts(fontHrefs, theme, name);
  const words = qrCardWords(theme, lang);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Frame: invitation colour, with a thin gold line just inside it.
  const m = 34;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 7;
  ctx.strokeRect(m, m, W - 2 * m, H - 2 * m);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(m + 22, m + 22, W - 2 * (m + 22), H - 2 * (m + 22));

  // Gold corner scrolls.
  const corner = 112;
  for (const [fx, fy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]] as const) {
    ctx.save();
    ctx.translate(fx > 0 ? m : W - m, fy > 0 ? m : H - m);
    ctx.scale((fx * corner) / 80, (fy * corner) / 80);
    ctx.strokeStyle = theme.gold;
    ctx.fillStyle = theme.gold;
    ctx.lineWidth = 1.2;
    ctx.lineCap = "round";
    for (const d of CORNER_STROKES) ctx.stroke(new Path2D(d));
    ctx.fill(new Path2D(CORNER_LEAF));
    ctx.beginPath();
    ctx.arc(30, 30, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Lotus.
  ctx.save();
  const lotusW = 124;
  ctx.translate((W - lotusW) / 2, 82);
  ctx.scale(lotusW / 64, lotusW / 64);
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 1.3;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const d of LOTUS) ctx.stroke(new Path2D(d));
  ctx.globalAlpha = 0.7;
  ctx.stroke(new Path2D("M16 33c6 1.6 26 1.6 32 0"));
  ctx.restore();

  const text = (s: string, y: number, font: string, color: string) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.fillText(s, W / 2, y);
  };
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const maxText = W - 2 * (m + 70);

  // The hosts' names and the greeting.
  const hostsPx = fit(ctx, theme.hosts, (px) => `${px}px "${theme.fontKh}", serif`, 40, 26, maxText);
  text(theme.hosts, 205, `${hostsPx}px "${theme.fontKh}", serif`, theme.accent);
  text(words.invited, 262, `28px "${theme.fontBodyKh}", sans-serif`, "#666666");

  // The guest's name: one line if it fits, otherwise two.
  const nameFont = (px: number) => `700 ${px}px "${QR_NAME_FONT}", "${theme.fontBodyKh}", serif`;
  const startPx = Math.round(60 * nameScale(name));
  const namePx = fit(ctx, name, nameFont, startPx, 40, maxText);
  ctx.font = nameFont(namePx);
  let nameBottom: number;
  if (ctx.measureText(name).width <= maxText) {
    text(name, 335, nameFont(namePx), theme.nameColor);
    nameBottom = 335 + namePx * 0.7;
  } else {
    const [a, b] = twoLines(name);
    text(a, 322, nameFont(40), theme.nameColor);
    text(b, 372, nameFont(40), theme.nameColor);
    nameBottom = 372 + 28;
  }

  // QR code, drawn module by module so it stays sharp.
  const hintY = H - m - 70;
  const qrTop = nameBottom + 26;
  const size = Math.min(560, hintY - 50 - qrTop);
  const qr = QRCode.create(link, { errorCorrectionLevel: "M" });
  const n = qr.modules.size;
  const cell = Math.floor(size / n);
  const qrSize = cell * n;
  const qx = Math.round((W - qrSize) / 2);
  const qy = Math.round(qrTop + (size - qrSize) / 2);
  ctx.fillStyle = "#111111";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) ctx.fillRect(qx + c * cell, qy + r * cell, cell, cell);
    }
  }

  text(words.scan, hintY, `28px "${theme.fontBodyKh}", sans-serif`, theme.accent);
  return canvas.toDataURL("image/png");
}
