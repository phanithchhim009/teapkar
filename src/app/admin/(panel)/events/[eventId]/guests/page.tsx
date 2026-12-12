import { GuestManager } from "@/components/admin/GuestManager";
import { listGuests, requireEvent } from "@/lib/admin-data";
import { googleFontsHref } from "@/lib/event";
import { hostsLabel } from "@/lib/event-types";
import { QR_NAME_FONT_HREF, qrCardTheme } from "@/lib/qr-card";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const event = await requireEvent((await params).eventId);
  const [guests, base] = await Promise.all([listGuests(event.id), siteUrl()]);
  const card = {
    theme: qrCardTheme(event.config, hostsLabel(event)),
    fontHrefs: [googleFontsHref([event.config.fontKh, event.config.fontBodyKh]), QR_NAME_FONT_HREF],
  };
  return <GuestManager eventId={event.id} guests={guests} siteUrl={base} card={card} />;
}
