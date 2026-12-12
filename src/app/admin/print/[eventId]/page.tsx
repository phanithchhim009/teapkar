import QRCode from "qrcode";
import { QrPrintToolbar } from "@/components/admin/QrPrintToolbar";
import { CornerFlourish, LotusIcon } from "@/components/invite/lotus/Art";
import { listGuests, requireEvent } from "@/lib/admin-data";
import { requireUser } from "@/lib/auth";
import { googleFontsHref } from "@/lib/event";
import { hostsLabel } from "@/lib/event-types";
import { siteUrl } from "@/lib/site-url";
import type { Guest } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Print QR cards", robots: { index: false } };

/** Cards per A4 page and type sizes for each card size. */
const QR_SIZES = {
  s: { cols: 4, rows: 5, name: "10pt", hosts: "6.5pt", small: "5.8pt", inset: "1.8mm", corner: "4.5mm" },
  m: { cols: 3, rows: 4, name: "12.5pt", hosts: "8pt", small: "7pt", inset: "2.6mm", corner: "6.5mm" },
  l: { cols: 2, rows: 3, name: "17pt", hosts: "10.5pt", small: "9pt", inset: "3.6mm", corner: "9mm" },
} as const;
type Size = keyof typeof QR_SIZES;
type Style = "card" | "plain";

/** Example names for the design preview shown while the list is empty. */
const SAMPLE_NAMES = [
  "លោក សុខ សុភា",
  "Mr. Dara & Mrs. Lina",
  "បងស្រី និង ស្វាមី",
  "Ms. Sreymom",
  "លោកស្រី ចាន់ ធីតា",
  "Mr. Visal",
  "Mr. Chanthou & Family",
  "ប្អូន រតនា",
];

type CardGuest = Pick<Guest, "id" | "code" | "name" | "lang">;

/** Long names (couples, "& Husband") get a smaller size so they stay on one line and every QR code stays the same size. */
const nameScale = (name: string) => (name.length > 30 ? 0.74 : name.length > 22 ? 0.86 : 1);

const WORDS = {
  kh: { invited: "សូមគោរពអញ្ជើញ", scan: "ស្កេនដើម្បីបើកធៀប" },
  en: { invited: "Cordially invited", scan: "Scan to open your invitation" },
};

type Props = {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ size?: string; style?: string; group?: string; codes?: string }>;
};

/**
 * Print-ready A4 sheets of guest QR cards: each card has the guest's name and a QR code of their own invitation link,
 * with dashed cut lines. `codes` prints only those guests (the Guests page's selection), `group` one group.
 */
export default async function PrintQrPage({ params, searchParams }: Props) {
  await requireUser();
  const sp = await searchParams;
  const event = await requireEvent((await params).eventId);
  const [all, base] = await Promise.all([listGuests(event.id), siteUrl()]);

  const size: Size = sp.size === "s" || sp.size === "l" ? sp.size : "m";
  const style: Style = sp.style === "plain" ? "plain" : "card";
  const codes = sp.codes ? new Set(sp.codes.split(",").filter(Boolean)) : null;
  const groups = [...new Set(all.map((g) => g.group_tag).filter(Boolean))] as string[];
  // Oldest first: the order the list was typed in.
  const guests = all
    .filter((g) => (codes ? codes.has(g.code) : !sp.group || g.group_tag === sp.group))
    .reverse();

  const s = QR_SIZES[size];
  const perPage = s.cols * s.rows;
  // Nothing to print yet: show one page of example cards so the design can be checked. Printing stays off.
  const sample = guests.length === 0 && !codes && !sp.group;
  const cards: CardGuest[] = sample
    ? Array.from({ length: perPage }, (_, i) => ({ id: `sample-${i}`, code: "sample", name: SAMPLE_NAMES[i % SAMPLE_NAMES.length], lang: "kh" as const }))
    : guests;

  const qrs = await Promise.all(
    cards.map((g) =>
      QRCode.toString(`${base}/i/${g.code}`, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#111111", light: "#ffffff" } }),
    ),
  );

  const c = event.config;
  const lotus = c.theme === "lotus";
  const accent = lotus ? c.lotus.olive : c.primaryColor;
  // Deep gold prints better on white paper than the light gold used on screen.
  const gold = lotus ? c.lotus.goldDeep : "#a8801e";
  const titleFont = `"${c.fontKh}", "${c.fontEn}", serif`;
  const bodyFont = `"Cormorant Garamond", "${c.fontBodyKh}", serif`;
  const pages: { guest: CardGuest; qr: string }[][] = [];
  cards.forEach((guest, i) => {
    if (i % perPage === 0) pages.push([]);
    pages[pages.length - 1].push({ guest, qr: qrs[i] });
  });

  return (
    <div className="min-h-screen bg-neutral-200 print:bg-white">
      <link rel="stylesheet" href={googleFontsHref([c.fontKh, c.fontBodyKh, c.fontEn])} precedence="default" />
      {/* App Router: React hoists this into <head>; the rule is about pages/_document. */}
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&display=swap" precedence="default" />
      <style>{`
        @page { size: A4; margin: 0; }
        .qr-sheet { width: 210mm; height: 297mm; padding: 8mm; box-sizing: border-box; break-after: page;
          -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .qr-sheet:last-child { break-after: auto; }
        .qr-code svg { height: 100%; width: auto; max-width: 100%; display: block; margin: 0 auto; }
        @media print { .qr-toolbar { display: none !important; } .qr-sheet { margin: 0 !important; box-shadow: none !important; } }
      `}</style>

      <QrPrintToolbar
        eventId={event.id}
        eventName={event.name}
        size={size}
        style={style}
        group={codes ? "" : (sp.group ?? "")}
        groups={groups}
        selected={codes ? guests.length : null}
        count={guests.length}
        pages={sample ? 0 : pages.length}
        sample={sample}
      />

      <div className="overflow-x-auto pb-10 print:overflow-visible print:pb-0">
        {pages.length === 0 && <p className="py-20 text-center text-sm text-neutral-500">No guests to print.</p>}
        {pages.map((page, p) => (
          <section key={p} className="qr-sheet mx-auto mb-6 bg-white shadow-lg">
            <div
              className="grid h-full w-full"
              style={{ gridTemplateColumns: `repeat(${s.cols}, 1fr)`, gridTemplateRows: `repeat(${s.rows}, 1fr)` }}
            >
              {page.map(({ guest, qr }, i) => {
                const w = WORDS[guest.lang === "en" ? "en" : "kh"];
                // Dashed cut lines, drawn once between neighbours.
                const cut = "0.25mm dashed #b5b5b5";
                const edges = {
                  borderRight: cut,
                  borderBottom: cut,
                  borderLeft: i % s.cols === 0 ? cut : undefined,
                  borderTop: i < s.cols ? cut : undefined,
                };
                return style === "plain" ? (
                  <div key={guest.id} className="flex min-h-0 flex-col items-center px-[3mm] pb-[2.5mm] pt-[4mm] text-center" style={edges}>
                    <div className="qr-code min-h-0 w-full flex-1" dangerouslySetInnerHTML={{ __html: qr }} />
                    <p
                      className="mt-[2mm] line-clamp-2 font-semibold leading-snug text-black"
                      style={{ fontSize: `calc(${s.name} * ${nameScale(guest.name)})`, fontFamily: bodyFont }}
                    >
                      {guest.name}
                    </p>
                  </div>
                ) : (
                  <div key={guest.id} className="relative min-h-0" style={edges}>
                    <div
                      className="absolute flex flex-col items-center px-[3mm] pb-[2.2mm] pt-[2.6mm] text-center"
                      style={{ inset: s.inset, border: `0.35mm solid ${accent}`, outline: `0.2mm solid ${gold}`, outlineOffset: "-1.2mm" }}
                    >
                      {(["left-0 top-0", "right-0 top-0 -scale-x-100", "bottom-0 left-0 -scale-y-100", "bottom-0 right-0 -scale-x-100 -scale-y-100"] as const).map((pos) => (
                        <CornerFlourish key={pos} className={`absolute ${pos}`} style={{ width: s.corner, height: s.corner, color: gold }} />
                      ))}
                      <LotusIcon className="shrink-0" style={{ width: `calc(${s.corner} * 1.3)`, height: `calc(${s.corner} * 0.75)`, color: gold }} />
                      <p className="shrink-0 truncate leading-[1.9]" style={{ fontSize: s.hosts, fontFamily: titleFont, color: accent, maxWidth: "100%" }}>
                        {hostsLabel(event)}
                      </p>
                      <p className="shrink-0 leading-tight text-neutral-600" style={{ fontSize: s.small, fontFamily: `"${c.fontBodyKh}", serif` }}>
                        {w.invited}
                      </p>
                      <p
                        className="line-clamp-2 shrink-0 font-bold leading-snug"
                        style={{
                          fontSize: `calc(${s.name} * ${nameScale(guest.name)})`,
                          fontFamily: bodyFont,
                          color: `color-mix(in srgb, ${accent} 65%, #000)`,
                          marginTop: "0.6mm",
                        }}
                      >
                        {guest.name}
                      </p>
                      <div className="qr-code my-[1.6mm] min-h-0 w-full flex-1" dangerouslySetInnerHTML={{ __html: qr }} />
                      <p className="shrink-0 leading-tight" style={{ fontSize: s.small, fontFamily: `"${c.fontBodyKh}", serif`, color: accent }}>
                        {w.scan}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
