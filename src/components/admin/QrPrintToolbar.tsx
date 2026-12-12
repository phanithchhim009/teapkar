"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button, Select } from "./ui";

type Props = {
  eventId: number;
  eventName: string;
  size: "s" | "m" | "l";
  style: "card" | "plain";
  group: string;
  groups: string[];
  /** Number of guests picked on the Guests page, or null when printing a whole list. */
  selected: number | null;
  count: number;
  pages: number;
  /** The list is empty and the sheet shows example names. */
  sample?: boolean;
};

/** Options above the QR sheets. Hidden when printing. */
export function QrPrintToolbar({ eventId, eventName, size, style, group, groups, selected, count, pages, sample = false }: Props) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${path}?${next}`, { scroll: false }));
  };
  const printAll = () => {
    const next = new URLSearchParams(params.toString());
    next.delete("codes");
    start(() => router.replace(`${path}?${next}`, { scroll: false }));
  };

  return (
    <div className="qr-toolbar sticky top-0 z-10 border-b border-neutral-300 bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-[210mm] flex-wrap items-end gap-3">
        <Link href={`/admin/events/${eventId}/guests`} className="mb-2 inline-flex items-center gap-1 text-sm text-neutral-600 hover:text-neutral-900">
          <ArrowLeft size={16} /> Guests
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-semibold">Print QR cards · {eventName}</h1>
          <p className="text-xs text-neutral-500" aria-live="polite">
            {pending
              ? "Updating…"
              : `${count} guest${count === 1 ? "" : "s"} · ${pages} A4 page${pages === 1 ? "" : "s"}${selected !== null ? " · selected guests only" : ""}`}
            {selected !== null && (
              <button type="button" onClick={printAll} className="ml-2 text-rose-600 hover:underline">
                Print everyone instead
              </button>
            )}
          </p>
        </div>
        <label className="space-y-1 text-xs font-medium text-neutral-600">
          <span>Card size</span>
          <Select value={size} onChange={(e) => set("size", e.target.value === "m" ? "" : e.target.value)} className="w-44">
            <option value="s">Small · 20 per page</option>
            <option value="m">Medium · 12 per page</option>
            <option value="l">Large · 6 per page</option>
          </Select>
        </label>
        <label className="space-y-1 text-xs font-medium text-neutral-600">
          <span>Style</span>
          <Select value={style} onChange={(e) => set("style", e.target.value === "card" ? "" : e.target.value)} className="w-48">
            <option value="card">Card (invitation colours)</option>
            <option value="plain">Plain (black &amp; white)</option>
          </Select>
        </label>
        {selected === null && groups.length > 0 && (
          <label className="space-y-1 text-xs font-medium text-neutral-600">
            <span>Group</span>
            <Select value={group} onChange={(e) => set("group", e.target.value)} className="w-40">
              <option value="">All groups</option>
              {groups.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </Select>
          </label>
        )}
        <Button onClick={() => window.print()} disabled={count === 0}>
          <Printer size={16} /> Print
        </Button>
      </div>
      {sample && (
        <p className="mx-auto mt-2 max-w-[210mm] rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          No guests yet, so this is a <b>sample with example names</b> to show the design. Add your guests on the Guests page, then
          come back here to print their cards.
        </p>
      )}
      <p className="mx-auto mt-2 max-w-[210mm] text-xs text-neutral-500">
        In the print dialog: paper <b>A4</b>, scale <b>100%</b> (not &ldquo;fit&rdquo;), margins <b>None</b>, and tick <b>Background graphics</b> for
        the card colours. Choose &ldquo;Save as PDF&rdquo; to get a file. Cut along the dashed lines.
      </p>
    </div>
  );
}
