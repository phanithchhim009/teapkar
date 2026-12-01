import { GuestManager } from "@/components/admin/GuestManager";
import { listGuests, requireEvent } from "@/lib/admin-data";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function GuestsPage({ params }: { params: Promise<{ eventId: string }> }) {
  const event = await requireEvent((await params).eventId);
  const [guests, base] = await Promise.all([listGuests(event.id), siteUrl()]);
  return <GuestManager eventId={event.id} guests={guests} siteUrl={base} />;
}
