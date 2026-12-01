import "server-only";
import { headers } from "next/headers";

/**
 * The address guest and sign-in links start with: the domain the admin page was opened on.
 * With several domains on one Vercel project (e.g. a new one added next to the old one), links follow
 * whichever domain you signed in on, and every domain keeps working. NEXT_PUBLIC_SITE_URL is the fallback.
 */
export async function siteUrl() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.0\.0\.1)(:|$)/.test(host) ? "http" : "https");
  return `${proto.split(",")[0].trim()}://${host}`;
}
