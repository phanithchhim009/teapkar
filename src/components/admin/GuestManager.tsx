"use client";

import { Check, Copy, Download, ExternalLink, Loader2, Plus, Printer, QrCode, RefreshCw, Send, Trash2, Upload } from "lucide-react";
import QRCode from "qrcode";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  bulkCreateGuests,
  createGuest,
  deleteGuests,
  regenerateGuestCode,
  resetGuestRsvp,
  updateGuest,
  type GuestInput,
} from "@/app/actions/admin";
import { unwrap } from "@/lib/action-result";
import { parseCsv, toCsv } from "@/lib/csv";
import type { QrCardTheme } from "@/lib/qr-card";
import type { Guest } from "@/lib/types";
import { renderQrCard } from "./qr-card-image";
import { Badge, Button, Card, Field, Input, Modal, Select, Textarea } from "./ui";

type Filter = { q: string; group: string; rsvp: string; opened: string };

type QrCardInfo = { theme: QrCardTheme; fontHrefs: string[] };

export function GuestManager({ eventId, guests, siteUrl, card }: { eventId: number; guests: Guest[]; siteUrl: string; card: QrCardInfo }) {
  const [filter, setFilter] = useState<Filter>({ q: "", group: "", rsvp: "", opened: "" });
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [qrFor, setQrFor] = useState<Guest | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const [base, setBase] = useState(siteUrl);
  useEffect(() => {
    if (!siteUrl) setBase(window.location.origin);
  }, [siteUrl]);
  const linkFor = (g: Guest) => `${base}/i/${g.code}`;

  const groups = useMemo(() => [...new Set(guests.map((g) => g.group_tag).filter(Boolean))] as string[], [guests]);

  const visible = guests.filter((g) => {
    const q = filter.q.toLowerCase();
    if (q && !`${g.name} ${g.phone ?? ""} ${g.code}`.toLowerCase().includes(q)) return false;
    if (filter.group && g.group_tag !== filter.group) return false;
    if (filter.rsvp && g.rsvp_status !== filter.rsvp) return false;
    if (filter.opened === "yes" && !g.opened_at) return false;
    if (filter.opened === "no" && g.opened_at) return false;
    return true;
  });

  const copy = async (g: Guest) => {
    await navigator.clipboard.writeText(linkFor(g));
    setCopied(g.id);
    setTimeout(() => setCopied(null), 1500);
  };

  const exportCsv = () => {
    const rows = [
      ["Name", "Phone", "Group", "Language", "Link", "Opened", "Open count", "RSVP", "Attendees", "Note"],
      ...visible.map((g) => [
        g.name,
        g.phone,
        g.group_tag,
        g.lang,
        linkFor(g),
        g.opened_at ? new Date(g.opened_at).toISOString() : "",
        g.open_count,
        g.rsvp_status,
        g.rsvp_count,
        g.note,
      ]),
    ];
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `guests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    // Revoking synchronously can cancel the download in Safari/Firefox.
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  };

  // Printable sheets of name + QR cards; the selection wins over the group filter.
  const printHref = (codes?: string[]) => {
    const q = new URLSearchParams();
    if (codes) q.set("codes", codes.join(","));
    else if (filter.group) q.set("group", filter.group);
    const qs = q.toString();
    return `/admin/print/${eventId}${qs ? `?${qs}` : ""}`;
  };
  const selectedCodes = () => guests.filter((g) => selected.has(g.id)).map((g) => g.code);

  const removeSelected = () => {
    if (!selected.size || !confirm(`Delete ${selected.size} guest(s)? Their RSVPs and wishes will be deleted too.`)) return;
    start(async () => {
      const res = await deleteGuests(eventId, [...selected]);
      if (res.ok) setSelected(new Set());
      else alert(res.error);
    });
  };

  const allChecked = visible.length > 0 && visible.every((g) => selected.has(g.id));
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(visible.map((g) => g.id)));
  const toggle = (id: string) => {
    const s = new Set(selected);
    if (s.has(id)) s.delete(id);
    else s.add(id);
    setSelected(s);
  };
  const emptyText = guests.length === 0 ? "No guests yet — add one or bulk add a list." : "No guests match the filters.";

  const status = (g: Guest) => (
    <>
      {g.opened_at ? (
        <span title={new Date(g.opened_at).toLocaleString()}>
          <Badge tone="blue">Opened ×{g.open_count}</Badge>
        </span>
      ) : (
        <Badge>Not opened</Badge>
      )}
      {g.rsvp_status === "yes" && <Badge tone="green">Yes · {g.rsvp_count}</Badge>}
      {g.rsvp_status === "no" && <Badge tone="red">No</Badge>}
      {g.rsvp_status === "pending" && <Badge tone="amber">Pending</Badge>}
    </>
  );

  // Copy / Telegram / QR / open. On phones they get labels and full-height touch targets.
  const linkActions = (g: Guest, labelled: boolean) => {
    const cls = labelled
      ? "flex h-11 flex-col items-center justify-center gap-0.5 rounded-lg text-[11px] text-neutral-600 hover:bg-neutral-100"
      : "inline-flex h-8 items-center rounded-lg px-2.5 text-neutral-700 hover:bg-neutral-100";
    return (
      <>
        <button className={cls} onClick={() => copy(g)} title="Copy link">
          {copied === g.id ? <Check size={labelled ? 16 : 14} className="text-emerald-600" /> : <Copy size={labelled ? 16 : 14} />}
          {labelled && (copied === g.id ? "Copied" : "Copy link")}
        </button>
        <a
          className={cls}
          href={`https://t.me/share/url?url=${encodeURIComponent(linkFor(g))}&text=${encodeURIComponent(`សូមគោរពអញ្ជើញ ${g.name}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          title="Share via Telegram"
        >
          <Send size={labelled ? 16 : 14} />
          {labelled && "Telegram"}
        </a>
        <button className={cls} onClick={() => setQrFor(g)} title="QR code">
          <QrCode size={labelled ? 16 : 14} />
          {labelled && "QR"}
        </button>
        <a className={cls} href={`/i/${g.code}`} target="_blank" title="Open invitation (counts as an open)">
          <ExternalLink size={labelled ? 16 : 14} />
          {labelled && "Open"}
        </a>
      </>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">
          Guests <span className="text-base font-normal text-neutral-400">({guests.length})</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={exportCsv}>
            <Download size={16} /> Export
          </Button>
          <a
            href={printHref()}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50"
            title={filter.group ? `Print name + QR cards for “${filter.group}”` : "Print name + QR cards for every guest"}
          >
            <Printer size={16} /> Print QR
          </a>
          <Button variant="outline" onClick={() => setBulkOpen(true)}>
            <Upload size={16} /> Bulk add
          </Button>
          <Button onClick={() => setEditing("new")}>
            <Plus size={16} /> Add guest
          </Button>
        </div>
      </div>

      <Card className="p-3">
        <div className="grid gap-2 sm:grid-cols-4">
          <Input placeholder="Search name, phone, code…" value={filter.q} onChange={(e) => setFilter({ ...filter, q: e.target.value })} />
          <Select value={filter.group} onChange={(e) => setFilter({ ...filter, group: e.target.value })}>
            <option value="">All groups</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </Select>
          <Select value={filter.rsvp} onChange={(e) => setFilter({ ...filter, rsvp: e.target.value })}>
            <option value="">All RSVP</option>
            <option value="yes">Attending</option>
            <option value="no">Declined</option>
            <option value="pending">No reply</option>
          </Select>
          <Select value={filter.opened} onChange={(e) => setFilter({ ...filter, opened: e.target.value })}>
            <option value="">Opened or not</option>
            <option value="yes">Opened</option>
            <option value="no">Not opened</option>
          </Select>
        </div>
      </Card>

      {selected.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg bg-rose-50 px-4 py-2 text-sm">
          <span>{selected.size} selected</span>
          <a
            href={printHref(selectedCodes())}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50"
          >
            <Printer size={14} /> Print QR
          </a>
          <Button size="sm" variant="danger" onClick={removeSelected} loading={pending}>
            {!pending && <Trash2 size={14} />} Delete
          </Button>
          <button className="text-neutral-500 hover:underline" onClick={() => setSelected(new Set())}>
            Clear
          </button>
        </div>
      )}

      {/* Phones: one card per guest, with labelled link buttons. */}
      <div className="space-y-2 sm:hidden">
        {visible.length > 0 && (
          <label className="flex items-center gap-2 px-1 text-sm text-neutral-600">
            <input type="checkbox" className="h-4 w-4" checked={allChecked} onChange={toggleAll} /> Select all ({visible.length})
          </label>
        )}
        {visible.length === 0 && <Card className="py-10 text-center text-sm text-neutral-500">{emptyText}</Card>}
        {visible.map((g) => (
          <Card key={g.id} className="p-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 shrink-0"
                checked={selected.has(g.id)}
                onChange={() => toggle(g.id)}
                aria-label={`Select ${g.name}`}
              />
              <div className="min-w-0 flex-1">
                <button className="block w-full truncate text-left font-medium hover:text-rose-600" onClick={() => setEditing(g)}>
                  {g.name}
                </button>
                <div className="truncate text-xs text-neutral-400">
                  {g.code}
                  {g.phone && ` · ${g.phone}`}
                  {g.lang === "en" && " · EN"}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {g.group_tag && <Badge>{g.group_tag}</Badge>}
                  {status(g)}
                </div>
              </div>
            </div>
            <div className="mt-2 grid grid-cols-4 border-t border-neutral-100 pt-1">{linkActions(g, true)}</div>
          </Card>
        ))}
      </div>

      <Card className="hidden overflow-hidden p-0 sm:block">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="w-10 px-3 py-2">
                  <input type="checkbox" checked={allChecked} onChange={toggleAll} aria-label="Select all" />
                </th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Group</th>
                <th className="px-3 py-2">Opened</th>
                <th className="px-3 py-2">RSVP</th>
                <th className="px-3 py-2 text-right">Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-3 py-10 text-center text-neutral-500">
                    {emptyText}
                  </td>
                </tr>
              )}
              {visible.map((g) => (
                <tr key={g.id} className="hover:bg-neutral-50">
                  <td className="px-3 py-2">
                    <input type="checkbox" checked={selected.has(g.id)} onChange={() => toggle(g.id)} aria-label={`Select ${g.name}`} />
                  </td>
                  <td className="px-3 py-2">
                    <button className="text-left font-medium hover:text-rose-600" onClick={() => setEditing(g)}>
                      {g.name}
                    </button>
                    <div className="text-xs text-neutral-400">
                      {g.code}
                      {g.phone && ` · ${g.phone}`}
                      {g.lang === "en" && " · EN"}
                    </div>
                  </td>
                  <td className="px-3 py-2">{g.group_tag && <Badge>{g.group_tag}</Badge>}</td>
                  <td className="px-3 py-2">
                    {g.opened_at ? (
                      <span title={new Date(g.opened_at).toLocaleString()}>
                        <Badge tone="blue">Opened ×{g.open_count}</Badge>
                      </span>
                    ) : (
                      <span className="text-xs text-neutral-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    {g.rsvp_status === "yes" && <Badge tone="green">Yes · {g.rsvp_count}</Badge>}
                    {g.rsvp_status === "no" && <Badge tone="red">No</Badge>}
                    {g.rsvp_status === "pending" && <Badge tone="amber">Pending</Badge>}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">{linkActions(g, false)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {editing && <GuestForm eventId={eventId} guest={editing === "new" ? null : editing} groups={groups} onClose={() => setEditing(null)} />}
      {bulkOpen && <BulkImport eventId={eventId} onClose={() => setBulkOpen(false)} />}
      {qrFor && <QrModal guest={qrFor} link={linkFor(qrFor)} card={card} onClose={() => setQrFor(null)} />}
    </div>
  );
}

function GuestForm({ eventId, guest, groups, onClose }: { eventId: number; guest: Guest | null; groups: string[]; onClose: () => void }) {
  const [form, setForm] = useState<GuestInput>({
    name: guest?.name ?? "",
    phone: guest?.phone ?? "",
    group_tag: guest?.group_tag ?? "",
    lang: guest?.lang ?? "kh",
    note: guest?.note ?? "",
  });
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  // Which button started the running action, so only that one spins.
  const [busy, setBusy] = useState<"save" | "link" | "reset" | "delete" | null>(null);
  const set = (k: keyof GuestInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const run = (which: NonNullable<typeof busy>, fn: () => ReturnType<typeof createGuest>, close = true) =>
    start(async () => {
      setBusy(which);
      try {
        unwrap(await fn());
        if (close) onClose();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed");
      }
    });

  return (
    <Modal open onClose={onClose} title={guest ? "Edit guest" : "Add guest"}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          run("save", () => (guest ? updateGuest(eventId, guest.id, form) : createGuest(eventId, form)));
        }}
      >
        <Field label="Name (shown on the invitation)">
          <Input value={form.name} onChange={set("name")} required autoFocus placeholder="លោក សុខ សុភា និងភរិយា" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone">
            <Input value={form.phone ?? ""} onChange={set("phone")} />
          </Field>
          <Field label="Group">
            <Input value={form.group_tag ?? ""} onChange={set("group_tag")} list="groups" placeholder="Groom side…" />
            <datalist id="groups">
              {["Groom side", "Bride side", "Friends", "Work", ...groups].filter((v, i, a) => a.indexOf(v) === i).map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
          </Field>
        </div>
        <Field label="Default language">
          <Select value={form.lang} onChange={set("lang")}>
            <option value="kh">ខ្មែរ</option>
            <option value="en">English</option>
          </Select>
        </Field>
        <Field label="Note (admin only)">
          <Textarea rows={2} value={form.note ?? ""} onChange={set("note")} />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}

        {guest && (
          <div className="flex flex-wrap gap-2 border-t border-neutral-100 pt-3">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pending}
              loading={pending && busy === "link"}
              onClick={() => confirm("Generate a new link? The old link will stop working.") && run("link", () => regenerateGuestCode(eventId, guest.id))}
            >
              {!(pending && busy === "link") && <RefreshCw size={14} />} New link
            </Button>
            {guest.rsvp_status !== "pending" && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={pending}
                loading={pending && busy === "reset"}
                onClick={() => run("reset", () => resetGuestRsvp(eventId, guest.id))}
              >
                Reset RSVP
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-red-600"
              disabled={pending}
              loading={pending && busy === "delete"}
              onClick={() => confirm(`Delete ${guest.name}?`) && run("delete", () => deleteGuests(eventId, [guest.id]))}
            >
              {!(pending && busy === "delete") && <Trash2 size={14} />} Delete
            </Button>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={pending} loading={pending && busy === "save"}>
            {pending && busy === "save" ? "Saving…" : "Save"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function BulkImport({ eventId, onClose }: { eventId: number; onClose: () => void }) {
  const [text, setText] = useState("");
  const [group, setGroup] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  const rows = useMemo<GuestInput[]>(() => {
    const parsed = parseCsv(text);
    // Skip a header row if present
    if (parsed[0]?.[0]?.toLowerCase() === "name") parsed.shift();
    return parsed.map(([name, phone, group_tag, lang]) => ({
      name,
      phone: phone || null,
      group_tag: group_tag || group || null,
      lang: lang === "en" ? "en" : "kh",
    }));
  }, [text, group]);

  return (
    <Modal open onClose={onClose} title="Bulk add guests">
      <div className="space-y-3">
        <p className="text-sm text-neutral-600">
          One guest per line. Optional columns, comma-separated: <code className="rounded bg-neutral-100 px-1">name, phone, group, lang</code>
        </p>
        <Textarea
          rows={8}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={"លោក សុខ សុភា និងភរិយា\nកញ្ញា ចាន់ ធីតា, 012345678, Friends\nJohn Smith, , Work, en"}
        />
        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-rose-600 hover:underline">
            <Upload size={14} /> Load CSV file
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setText(await f.text());
              }}
            />
          </label>
        </div>
        <Field label="Default group (for lines without one)">
          <Input value={group} onChange={(e) => setGroup(e.target.value)} placeholder="e.g. Bride side" />
        </Field>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-neutral-500">{rows.length} guest(s)</span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              disabled={rows.length === 0}
              loading={pending}
              onClick={() =>
                start(async () => {
                  try {
                    unwrap(await bulkCreateGuests(eventId, rows));
                    onClose();
                  } catch (e) {
                    setError(e instanceof Error ? e.message : "Failed");
                  }
                })
              }
            >
              {pending ? "Adding…" : `Add ${rows.length}`}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/** One guest's QR: the same designed card as the printed sheets (PNG), or the bare code. */
function QrModal({ guest, link, card, onClose }: { guest: Guest; link: string; card: QrCardInfo; onClose: () => void }) {
  const [cardSrc, setCardSrc] = useState("");
  const [qrSrc, setQrSrc] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(link, { width: 600, margin: 2 }).then((s) => live && setQrSrc(s));
    renderQrCard({ link, name: guest.name, lang: guest.lang, theme: card.theme, fontHrefs: card.fontHrefs })
      .then((s) => live && setCardSrc(s))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [link, guest.name, guest.lang, card]);
  // File names keep the guest's name (minus characters Windows forbids), so a folder of cards is easy to find.
  const file = guest.name.replace(/[\\/:*?"<>|]/g, "").trim() || guest.code;
  const btn = "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-medium transition";
  return (
    <Modal open onClose={onClose} title={guest.name}>
      <div className="space-y-3 text-center">
        <div className="mx-auto aspect-[10/11] w-full max-w-72 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 shadow-sm">
          {cardSrc ? (
            <img src={cardSrc} alt={`QR card for ${guest.name}`} className="h-full w-full" />
          ) : (
            <div className="flex h-full items-center justify-center gap-2 text-sm text-neutral-500" aria-live="polite">
              {failed ? (
                "Couldn't draw the card. The QR-only download still works."
              ) : (
                <>
                  <Loader2 size={16} className="animate-spin" /> Preparing card…
                </>
              )}
            </div>
          )}
        </div>
        <p className="break-all text-xs text-neutral-500">{link}</p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <a
            href={cardSrc || undefined}
            download={`${file} - QR card.png`}
            aria-disabled={!cardSrc}
            className={`${btn} bg-rose-600 text-white hover:bg-rose-700 ${cardSrc ? "" : "pointer-events-none opacity-50"}`}
          >
            <Download size={16} /> Download card
          </a>
          <a
            href={qrSrc || undefined}
            download={`${file} - QR.png`}
            aria-disabled={!qrSrc}
            className={`${btn} border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50 ${qrSrc ? "" : "pointer-events-none opacity-50"}`}
          >
            <QrCode size={16} /> QR only
          </a>
        </div>
      </div>
    </Modal>
  );
}
