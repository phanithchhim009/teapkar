/* Line-art and shapes for the Lotus theme. Everything is inline SVG and inherits `currentColor`. */

type SvgProps = React.SVGProps<SVGSVGElement>;

/** Gold line-art lotus: five petals fanned over a shallow bowl. */
export function LotusIcon(props: SvgProps) {
  return (
    <svg viewBox="0 0 64 36" fill="none" stroke="currentColor" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M32 4c4.6 5.4 5.6 12.4 0 22-5.6-9.6-4.6-16.6 0-22Z" />
      <path d="M32 26c1.8-7.6 6.4-13 14-15.4-1 7.4-6.2 13-14 15.4Z" />
      <path d="M32 26c-1.8-7.6-6.4-13-14-15.4 1 7.4 6.2 13 14 15.4Z" />
      <path d="M32 26.4c5.8-4.4 13-6.4 21-5.4-4 4.6-11.4 6.6-21 5.4Z" />
      <path d="M32 26.4c-5.8-4.4-13-6.4-21-5.4 4 4.6 11.4 6.6 21 5.4Z" />
      <path d="M8 29.5c8 3.6 40 3.6 48 0" />
      <path d="M16 33c6 1.6 26 1.6 32 0" opacity={0.7} />
    </svg>
  );
}

/** Gold wax seal with an embossed lotus. */
export function WaxSeal({ className }: { className?: string }) {
  // Wobbly rim: 18 lobes of slightly different radius, like poured wax.
  const lobes = Array.from({ length: 36 }, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const r = 47 + (i % 2 ? 2.4 : -0.6) + ((i * 7) % 5) * 0.35;
    return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`;
  });
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <radialGradient id="lotus-wax" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="35%" stopColor="#e4c272" />
          <stop offset="75%" stopColor="#b88a33" />
          <stop offset="100%" stopColor="#8a6420" />
        </radialGradient>
        <radialGradient id="lotus-wax-in" cx="60%" cy="65%" r="70%">
          <stop offset="0%" stopColor="#f1d690" />
          <stop offset="100%" stopColor="#c69a43" />
        </radialGradient>
      </defs>
      <polygon points={lobes.join(" ")} fill="url(#lotus-wax)" />
      <circle cx="50" cy="50" r="33" fill="url(#lotus-wax-in)" stroke="#9c7428" strokeOpacity={0.55} strokeWidth={1.2} />
      <circle cx="50" cy="50" r="29.5" fill="none" stroke="#fff6d6" strokeOpacity={0.55} strokeWidth={0.8} />
      <g transform="translate(26 33) scale(0.75)" stroke="#8a6420" strokeOpacity={0.85}>
        <LotusPaths />
      </g>
    </svg>
  );
}

function LotusPaths() {
  return (
    <g fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M32 4c4.6 5.4 5.6 12.4 0 22-5.6-9.6-4.6-16.6 0-22Z" />
      <path d="M32 26c1.8-7.6 6.4-13 14-15.4-1 7.4-6.2 13-14 15.4Z" />
      <path d="M32 26c-1.8-7.6-6.4-13-14-15.4 1 7.4 6.2 13 14 15.4Z" />
      <path d="M32 26.4c5.8-4.4 13-6.4 21-5.4-4 4.6-11.4 6.6-21 5.4Z" />
      <path d="M32 26.4c-5.8-4.4-13-6.4-21-5.4 4 4.6 11.4 6.6 21 5.4Z" />
      <path d="M10 30c8 3.4 36 3.4 44 0" />
    </g>
  );
}

/** Corner scroll (top-left orientation); flip with CSS for the other corners. */
export function CornerFlourish(props: SvgProps) {
  return (
    <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" aria-hidden {...props}>
      <path d="M4 76C4 36 36 4 76 4" />
      <path d="M10 60c0-24 18-44 42-48" />
      <path d="M14 46c4-14 14-24 28-28-8 6-10 14-4 17 5 2.4 9-2 6-5.4" />
      <path d="M22 34c-6 0-9-5-6-9 3-3.6 8-1.6 7.4 2.4" />
      <path d="M6 6c9 .6 14 5 14 13.4C11 19.4 6.6 15 6 6Z" fill="currentColor" stroke="none" />
      <circle cx="30" cy="30" r="1.6" fill="currentColor" stroke="none" />
      <path d="M4 76c3-6 7-8 12-8M76 4c-6 3-8 7-8 12" />
    </svg>
  );
}

/** A thin gold rule with a diamond in the middle. */
export function GoldRule({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 12" className={className} fill="none" stroke="currentColor" aria-hidden>
      <path d="M0 6h86M114 6h86" strokeWidth={0.8} />
      <path d="M100 1l5 5-5 5-5-5z" fill="currentColor" stroke="none" />
      <circle cx="90" cy="6" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="110" cy="6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Path for a rectangle whose edges are rows of outward bumps (a scalloped frame). */
export function scallopRect(x: number, y: number, w: number, h: number, bump: number) {
  const nx = Math.max(2, Math.round(w / bump));
  const ny = Math.max(2, Math.round(h / bump));
  const sx = w / nx;
  const sy = h / ny;
  const r = (s: number) => (s * 0.62).toFixed(2);
  let d = `M${x},${y}`;
  for (let i = 1; i <= nx; i++) d += `A${r(sx)},${r(sx)} 0 0 1 ${(x + i * sx).toFixed(2)},${y}`;
  for (let i = 1; i <= ny; i++) d += `A${r(sy)},${r(sy)} 0 0 1 ${x + w},${(y + i * sy).toFixed(2)}`;
  for (let i = 1; i <= nx; i++) d += `A${r(sx)},${r(sx)} 0 0 1 ${(x + w - i * sx).toFixed(2)},${y + h}`;
  for (let i = 1; i <= ny; i++) d += `A${r(sy)},${r(sy)} 0 0 1 ${x},${(y + h - i * sy).toFixed(2)}`;
  return d + "Z";
}

/** The envelope flap: straight top edge, scalloped sides meeting in a point at the bottom. */
export function flapPath(w: number, h: number, bumps = 7) {
  const tip = [w / 2, h] as const;
  const edge = (from: readonly [number, number], to: readonly [number, number]) => {
    const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const r = ((len / bumps) * 0.62).toFixed(2);
    let d = "";
    for (let i = 1; i <= bumps; i++) {
      const px = from[0] + ((to[0] - from[0]) * i) / bumps;
      const py = from[1] + ((to[1] - from[1]) * i) / bumps;
      d += `A${r},${r} 0 0 1 ${px.toFixed(2)},${py.toFixed(2)}`;
    }
    return d;
  };
  return `M0,0L${w},0${edge([w, 0], tip)}${edge(tip, [0, 0])}Z`;
}

/** A photo inside a scalloped gold frame (fixed 4:5 so the path can live in one viewBox). */
export function ScallopPhoto({ src, alt = "", id }: { src: string; alt?: string; id: string }) {
  const W = 400;
  const H = 500;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full drop-shadow-[0_14px_24px_rgb(0_0_0/0.35)]" role="img" aria-label={alt}>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--lt-gold-light)" />
          <stop offset="45%" stopColor="var(--lt-gold)" />
          <stop offset="70%" stopColor="var(--lt-gold-light)" />
          <stop offset="100%" stopColor="var(--lt-gold-deep)" />
        </linearGradient>
        <clipPath id={`${id}-c`}>
          <path d={scallopRect(34, 34, W - 68, H - 68, 26)} />
        </clipPath>
      </defs>
      <path d={scallopRect(16, 16, W - 32, H - 32, 30)} fill={`url(#${id}-g)`} />
      <image href={src} x={20} y={20} width={W - 40} height={H - 40} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-c)`} />
      <path d={scallopRect(34, 34, W - 68, H - 68, 26)} fill="none" stroke="var(--lt-gold-deep)" strokeOpacity={0.6} strokeWidth={1.5} />
    </svg>
  );
}

/**
 * Gold-foil Bayon face (the serene crowned faces of the Bayon temple) on a lotus pedestal. The face is solid gold and the
 * features are cut out in `ink`, like foil stamped on card. `id` keeps the gradient unique when it appears twice.
 */
export function BayonFace({ id, ink = "var(--lt-olive)", className }: { id: string; ink?: string; className?: string }) {
  const gold = `url(#${id}-g)`;
  const ear = (
    <>
      <path d="M59 110C47 106 40 114 41 128C42 144 44 158 44 174C44 190 48 200 55 201C61 202 64 194 63 184L61 148Z" />
      <circle cx="55" cy="208" r="4.5" />
      <path d="M55 213C59 218 59 224 55 229C51 224 51 218 55 213Z" />
    </>
  );
  return (
    <svg viewBox="0 0 200 252" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--lt-gold-light)" />
          <stop offset="0.35" stopColor="var(--lt-gold)" />
          <stop offset="0.6" stopColor="var(--lt-gold-light)" />
          <stop offset="1" stopColor="var(--lt-gold-deep)" />
        </linearGradient>
      </defs>
      <g fill={gold} stroke={ink} strokeWidth={1.4} strokeLinejoin="round">
        {/* Crown: lotus-bud finial over a stepped tower. */}
        <path d="M100 3C106 11 108 19 100 29C92 19 94 11 100 3Z" />
        <path d="M90 29H110L113 39H87Z" />
        <path d="M85 39H115Q120 45 117 51H83Q80 45 85 39Z" />
        <path d="M79 51H121Q127 58 124 65H76Q73 58 79 51Z" />
        <path d="M71 65H129Q137 73 133 81H67Q63 73 71 65Z" />
        {/* Long ears with earrings, under the face. */}
        <g>{ear}</g>
        <g transform="translate(200 0) scale(-1 1)">{ear}</g>
        <path d="M54 100C50 128 52 155 60 177C68 199 84 212 100 213C116 212 132 199 140 177C148 155 150 128 146 100Z" />
        {/* Diadem. */}
        <path d="M52 106Q100 80 148 106L147 90Q100 64 53 90Z" />
      </g>
      <g fill={gold} stroke={ink} strokeWidth={1.2} strokeLinejoin="round">
        <path d="M56 89L59 72L67 85Z" />
        <path d="M68 82L72 64L79 79Z" />
        <path d="M81 76L86 59L92 75Z" />
        <path d="M144 89L141 72L133 85Z" />
        <path d="M132 82L128 64L121 79Z" />
        <path d="M119 76L114 59L108 75Z" />
        <path d="M100 60C107 68 107 78 100 86C93 78 93 68 100 60Z" />
      </g>
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <g fill={ink} stroke="none">
          {[66, 77, 88, 112, 123, 134].map((x, i) => (
            <circle key={x} cx={x} cy={[94, 90, 87.5][i < 3 ? i : 5 - i]} r={1.5} />
          ))}
          {[84, 92, 100, 108, 116].map((x) => (
            <circle key={x} cx={x} cy={73} r={1.2} />
          ))}
          <circle cx="90" cy="58" r="1.1" />
          <circle cx="100" cy="58" r="1.1" />
          <circle cx="110" cy="58" r="1.1" />
          <circle cx="100" cy="45" r="1" />
        </g>
        <g strokeWidth={1.6}>
          <path d="M52 120C47 125 47 135 50 143M50 166C49 177 50 187 54 193" />
          <path d="M148 120C153 125 153 135 150 143M150 166C151 177 150 187 146 193" />
        </g>
        {/* Brows that flow into the nose, as carved at the Bayon. */}
        <g strokeWidth={2.4}>
          <path d="M60 117C69 107 86 106 97 113C96 126 93 138 88 149" />
          <path d="M140 117C131 107 114 106 103 113C104 126 107 138 112 149" />
        </g>
        <path d="M67 122C75 117 86 117 93 122M133 122C125 117 114 117 107 122" strokeWidth={1.3} opacity={0.8} />
        {/* Downcast eyes. */}
        <g fill={ink} stroke="none">
          <path d="M64 127C73 120 87 120 95 128C86 132 73 132 64 127Z" />
          <path d="M136 127C127 120 113 120 105 128C114 132 127 132 136 127Z" />
          <ellipse cx="92" cy="160" rx="3.4" ry="1.7" />
          <ellipse cx="108" cy="160" rx="3.4" ry="1.7" />
        </g>
        <path d="M86 149C77 153 78 162 87 162C92 166 108 166 113 162C122 162 123 153 114 149" strokeWidth={2} />
        {/* The smile of Angkor. */}
        <path d="M77 176C86 169 95 169 100 172C105 169 114 169 123 176C114 179 107 180 100 179C93 180 86 179 77 176Z" fill={ink} fillOpacity={0.35} strokeWidth={1.4} />
        <path d="M70 170C72 175 75 178 79 178C89 184 111 184 121 178C125 178 128 175 130 170" strokeWidth={2.2} />
        <path d="M83 186C91 195 109 195 117 186" strokeWidth={1.6} />
        <path d="M93 202C97 204.5 103 204.5 107 202" strokeWidth={1.4} />
        <path d="M82 157C75 164 73 170 74 175M118 157C125 164 127 170 126 175" strokeWidth={1.2} opacity={0.7} />
      </g>
      {/* Lotus pedestal. */}
      <g fill={gold} stroke={ink} strokeWidth={1.3} strokeLinejoin="round">
        <path d="M100 216C110 225 110 238 100 247C90 238 90 225 100 216Z" />
        <path d="M97 246C86 240 80 230 79 219C90 223 97 232 97 246Z" />
        <path d="M103 246C114 240 120 230 121 219C110 223 103 232 103 246Z" />
        <path d="M93 247C78 245 66 238 60 227C74 228 86 235 93 247Z" />
        <path d="M107 247C122 245 134 238 140 227C126 228 114 235 107 247Z" />
      </g>
      <path d="M48 249H152" stroke={gold} strokeWidth={2} />
    </svg>
  );
}

/** The event's uploaded Bayon picture (transparent PNG) when there is one, otherwise the drawn gold face. */
export function TempleFace({ id, src, ink, className }: { id: string; src: string; ink?: string; className: string }) {
  return src ? <img src={src} alt="" className={`${className} object-contain`} draggable={false} /> : <BayonFace id={id} ink={ink} className={className} />;
}

/** Half of the arch outline (left side), mirrored for the right. Onion-dome arch like the name frame on a Khmer printed card. */
const ARCH = "M44 240C41 232 40 226 40 218V128C40 98 68 82 92 70C106 62 116 52 120 38";

/** Gold ogee arch with a flame finial and curled feet, drawn behind the couple's names. */
export function ArchFrame({ className }: { className?: string }) {
  const half = (
    <>
      <path d={ARCH} strokeWidth={2} />
      <path d={ARCH} strokeWidth={0.9} transform="translate(120 128) scale(0.9) translate(-120 -128)" opacity={0.8} />
      {/* Curled foot. */}
      <path d="M44 240C40 248 30 250 25 244C21 238 26 231 32 234C36 236 35 241 31 241" strokeWidth={1.6} />
      <path d="M40 134C30 130 24 120 28 112C32 106 39 109 38 115" strokeWidth={1.3} />
      <circle cx="60" cy="96" r="1.6" fill="currentColor" stroke="none" />
      <circle cx="50" cy="180" r="1.4" fill="currentColor" stroke="none" />
    </>
  );
  return (
    <svg viewBox="0 18 240 234" fill="none" stroke="currentColor" strokeLinecap="round" className={className} aria-hidden>
      <g>{half}</g>
      <g transform="translate(240 0) scale(-1 1)">{half}</g>
      {/* Finial: flame on a small crown, with leaves. */}
      <g transform="translate(0 19)" fill="currentColor" stroke="none">
        <path d="M120 0C126 6 127 12 120 19C113 12 114 6 120 0Z" />
        <path d="M120 19C112 18 106 13 104 7C111 7 117 11 120 19ZM120 19C128 18 134 13 136 7C129 7 123 11 120 19Z" opacity={0.85} />
      </g>
    </svg>
  );
}

/** A gold name plate with pointed, scrolled ends, like the blank line for the guest's name on a printed card. */
export function NamePlate({ children }: { children: React.ReactNode }) {
  const end = (flip: boolean) => (
    <svg
      viewBox="0 0 22 44"
      preserveAspectRatio="none"
      className={`w-5 shrink-0 text-[var(--lt-gold)] ${flip ? "-scale-x-100" : ""}`}
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      <path d="M22 1.5H14C9 1.5 6 10 1.5 22C6 34 9 42.5 14 42.5H22" strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
      <path d="M22 6H15.5C12 6 10 13 7 22C10 31 12 38 15.5 38H22" strokeWidth={0.8} opacity={0.7} vectorEffect="non-scaling-stroke" />
      <path d="M10 22l2.5-3 2.5 3-2.5 3z" fill="currentColor" stroke="none" />
    </svg>
  );
  return (
    <div className="mx-auto flex max-w-[22rem] items-stretch justify-center">
      {end(false)}
      <div className="relative flex min-h-11 items-center border-y-[1.5px] border-[var(--lt-gold)] px-4">
        <span aria-hidden className="absolute inset-x-0 inset-y-[3.5px] border-y border-[var(--lt-gold)]/60" />
        {children}
      </div>
      {end(true)}
    </div>
  );
}

/** A lit candle; the flame flickers via the .lt-flame CSS animation. */
export function Candle({ height = 64, delay = 0 }: { height?: number; delay?: number }) {
  return (
    <div className="relative flex flex-col items-center" style={{ height: height + 34 }}>
      <span aria-hidden className="lt-glow absolute -top-3 h-14 w-14 rounded-full" style={{ animationDelay: `${delay}s` }} />
      <svg viewBox="0 0 20 34" className="lt-flame relative h-[26px] w-[16px]" style={{ animationDelay: `${delay}s` }} aria-hidden>
        <defs>
          <radialGradient id="lt-flame-g" cx="50%" cy="70%" r="65%">
            <stop offset="0%" stopColor="#fffbe6" />
            <stop offset="45%" stopColor="#ffd56b" />
            <stop offset="100%" stopColor="#ff9a2e" stopOpacity={0.85} />
          </radialGradient>
        </defs>
        <path d="M10 1C14 9 18 15 18 22a8 8 0 0 1-16 0c0-7 4-13 8-21Z" fill="url(#lt-flame-g)" />
      </svg>
      <span className="h-1.5 w-[1.5px] bg-neutral-800" />
      <span
        className="w-4 rounded-t-[3px]"
        style={{ height, background: "linear-gradient(90deg, #e9dcc0 0%, #fffaf0 45%, #e3d3b2 100%)", boxShadow: "inset 0 6px 6px -4px rgb(255 214 120 / 0.8)" }}
      />
    </div>
  );
}
