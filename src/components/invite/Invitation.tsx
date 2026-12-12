"use client";

import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll } from "framer-motion";
import { Cake, Camera, Check, ChevronDown, Copy, MapPin, Music, PartyPopper, Sparkles, UtensilsCrossed, VolumeX, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { trackOpen } from "@/app/actions/guest";
import type { EventData, ScheduleDay } from "@/lib/types";
import { AngkorSkyline, Lotus, LotusBud, NagaArch } from "./angkor/Ornaments";
import { BloomInvitation } from "./bloom/BloomInvitation";
import { Countdown } from "./Countdown";
import { Fireworks } from "./Fireworks";
import { GardenInvitation } from "./garden/GardenInvitation";
import { Hosts } from "./Hosts";
import { labelsFor, type Lang } from "./i18n";
import { Lightbox, type Zoom } from "./Lightbox";
import { ParentsGrid, weddingParents } from "./parents";
import { AgeBadge, Balloons, CONFETTI } from "./party";
import { LotusInvitation } from "./lotus/LotusInvitation";
import { latinDigits, NumeralsProvider } from "./numerals";
import { unoptimized } from "./media";
import { Flourish, Reveal, SectionTitle } from "./Reveal";
import { Rsvp } from "./Rsvp";
import { SaveTheDate } from "./SaveTheDate";
import { Story } from "./Story";
import { Videos } from "./Videos";
import { Wishes, type PublicWish } from "./Wishes";

export type InviteGuest = {
  code: string;
  name: string;
  lang: Lang;
  rsvp_status: "pending" | "yes" | "no";
  rsvp_count: number;
};

type Props = {
  event: EventData;
  agenda: ScheduleDay[];
  guest: InviteGuest;
  wishes: PublicWish[];
  initialLang: Lang;
  preview?: boolean;
};

function bg(url: string, fallback: string) {
  // Percent-encode characters that would end the CSS string early (pasted URLs aren't sanitised).
  const safe = url.replace(/["\\\n\r]/g, encodeURIComponent);
  return url ? { backgroundImage: `url("${safe}")` } : { background: fallback };
}

// Stable arrays (module level) so the fireworks effect doesn't restart on every render.
const PARTY_FIREWORKS = ["#f06292", "#ffb300", "#4fc3f7", "#81c784", "#ba68c8", "#ffe082"];
const GALA_FIREWORKS = ["#ffd98a", "#e8c26a", "#ffffff", "#f8bbd0", "#b39ddb"];

/** Party icons for agenda steps on birthdays: cake, dinner, music, photos, welcome. */
const AGENDA_ICONS: [RegExp, LucideIcon][] = [
  [/នំ|cake/i, Cake],
  [/អាហារ|ភោជនា|dinner|meal|food/i, UtensilsCrossed],
  [/រាំ|តន្ត្រី|ច្រៀង|dance|music|sing/i, Music],
  [/ថតរូប|photo/i, Camera],
  [/ទទួលភ្ញៀវ|welcome|reception/i, PartyPopper],
];
const agendaIcon = (name: string) => AGENDA_ICONS.find(([re]) => re.test(name))?.[1] ?? Sparkles;

export function Invitation(props: Props) {
  // Khmer-only events always open in Khmer; each theme also hides its language button.
  const initialLang = props.event.config.english ? props.initialLang : "kh";
  return (
    <NumeralsProvider value={props.event.config.numerals}>
      <ThemedInvitation {...props} initialLang={initialLang} />
    </NumeralsProvider>
  );
}

function ThemedInvitation(props: Props) {
  // Bloom, Lotus and Garden have their own component trees; classic and angkor share the one below.
  if (props.event.config.theme === "bloom") return <BloomInvitation {...props} />;
  if (props.event.config.theme === "lotus") return <LotusInvitation {...props} />;
  if (props.event.config.theme === "garden") return <GardenInvitation {...props} />;
  return (
    <MotionConfig reducedMotion="user">
      <ClassicInvitation {...props} />
    </MotionConfig>
  );
}

function ClassicInvitation({ event, agenda, guest, wishes, initialLang, preview = false }: Props) {
  const { config: c, sections } = event;
  const [lang, setLang] = useState<Lang>(initialLang);
  const [opened, setOpened] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [zoom, setZoom] = useState<Zoom>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const tracked = useRef(false);
  const pausedForVideo = useRef(false);
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));

  const t = labelsFor(lang, event.type);
  const text = lang === "kh" ? event.text_kh : event.text_en;
  // The date lines are typed by the host; with global numbers, Khmer digits in them show as 0-9 too.
  const typedDate = (s: string) => (c.numerals === "latin" ? latinDigits(s) : s);

  useEffect(() => {
    if (preview || tracked.current) return;
    tracked.current = true;
    trackOpen(guest.code).catch(() => {});
  }, [guest.code, preview]);

  const themeVars = useMemo(
    () =>
      ({
        "--primary": c.primaryColor,
        "--text": c.textColor,
        "--guest": c.guestNameColor,
        "--radius": `${c.borderRadius}px`,
        "--font-title": lang === "kh" ? `"${c.fontKh}"` : `"${c.fontEn}"`,
        "--font-heading": lang === "kh" ? `"${c.fontKh}"` : `"Ovo"`,
        "--font-body": lang === "kh" ? `"${c.fontBodyKh}"` : `"Ovo"`,
        "--font-script": `"${c.fontEn}"`,
        fontSize: `${c.fontSize}px`,
      }) as React.CSSProperties,
    [c, lang],
  );

  // Bumped to launch a fireworks show (festive styles only).
  const [fireworks, setFireworks] = useState(0);
  const celebrate = () => setFireworks((n) => n + 1);

  const open = () => {
    setOpened(true);
    // Let the cover start lifting first, then light up the sky.
    if (c.theme === "party" || c.theme === "gala") window.setTimeout(celebrate, 450);
    if (audio.current && c.music) {
      audio.current.play().then(() => setPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    const a = audio.current;
    if (!a) return;
    pausedForVideo.current = false;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  };

  // Hush the background music while a video plays, and bring it back afterwards if we were the ones who stopped it.
  const videoStarted = () => {
    const a = audio.current;
    if (!a || a.paused) return;
    a.pause();
    setPlaying(false);
    pausedForVideo.current = true;
  };
  const videoStopped = () => {
    if (!pausedForVideo.current) return;
    pausedForVideo.current = false;
    audio.current?.play().then(() => setPlaying(true)).catch(() => {});
  };

  const story = c.story.filter((s) => s.photo || s.title_kh || s.title_en || s.text_kh || s.text_en);
  const videos = c.videos.filter((v) => v.src);

  const copyAccount = () =>
    navigator.clipboard
      ?.writeText(c.accountNumber.replace(/\s+/g, ""))
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => {});

  const angkor = c.theme === "angkor";
  const royal = c.theme === "royal";
  const party = c.theme === "party";
  const gala = c.theme === "gala";
  // Celebration styles get fireworks and agenda icons.
  const festive = party || gala;
  const parents = weddingParents(event, text);
  // Birthdays show "turning N" when an age is set.
  const age = event.type === "birthday" ? c.age : null;
  const gradient = angkor
    ? `linear-gradient(180deg, #f8f1e3, #efe1c3)`
    : royal
      ? `linear-gradient(160deg, #fffaf0, #f4e2c3)`
      : party
        ? `linear-gradient(160deg, #fff5fb, #f1e6fb)`
        : gala
          ? `radial-gradient(120% 70% at 50% 0%, #3a1f5c 0%, #1a1033 55%, #0d0920 100%)`
          : `linear-gradient(160deg, #fffaf2, color-mix(in srgb, ${c.primaryColor} 18%, #fff))`;
  const petalColor = royal ? "#c9a227" : gala ? "#e8c26a" : `color-mix(in srgb, ${c.primaryColor} 55%, #fff)`;
  // The couple's photo opens the page once the cover lifts; without one, the text block is the first screen.
  const heroPhoto = c.coverBackground || c.gallery[0] || "";
  // First-screen content waits for the cover to lift, so the guest actually sees it arrive.
  const enter = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: opened ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 },
    transition: { duration: 0.7, ease: "easeOut" as const, delay: opened ? 0.35 + delay : 0 },
  });
  // Dawn over the moat at Angkor Wat.
  const sunrise = "linear-gradient(180deg, #f3d6a6 0%, #f9ead0 40%, #f4e5c8 72%, #e8d3ab 100%)";
  // Section helpers: sandstone texture + lotus-petal frieze on top in the Angkor theme.
  const sec = (cls: string) => (angkor ? `${cls} temple-section` : cls);
  const band = angkor ? <div aria-hidden className="frieze absolute inset-x-0 top-0" /> : null;

  return (
    <div className={`invite min-h-dvh bg-neutral-900 ${angkor ? "theme-angkor" : ""} ${gala ? "theme-gala" : ""}`} style={themeVars}>
      {c.music && <audio ref={audio} src={c.music} loop preload="none" />}

      <div className={`relative mx-auto min-h-dvh max-w-[480px] overflow-hidden shadow-2xl ${gala ? "stars bg-[#120b26]" : "bg-white"}`}>
        {/* ---------- Cover ---------- */}
        <AnimatePresence>
          {!opened && (
            <motion.section
              key="cover"
              className={`fixed inset-0 z-40 mx-auto flex max-w-[480px] flex-col items-center justify-between overflow-hidden text-center ${angkor ? "px-6 py-10" : "px-8 py-16"}`}
              exit={{ opacity: 0, scale: 1.08, filter: "blur(6px)" }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
            >
              {/* Slow zoom on the background photo */}
              <motion.div
                aria-hidden
                className="absolute inset-0 bg-cover bg-center"
                style={bg(c.coverBackground, angkor ? sunrise : gradient)}
                initial={{ scale: 1 }}
                animate={{ scale: 1.12 }}
                transition={{ duration: 20, ease: "linear" }}
              />
              {/* Soft light wash at the top and bottom so the dark lettering stays readable over a photo. */}
              {c.coverBackground && (
                <div
                  aria-hidden
                  className="absolute inset-0"
                  style={{
                    background:
                      gala
                        ? "linear-gradient(180deg, rgb(18 11 38 / 0.85) 0%, rgb(18 11 38 / 0.5) 28%, rgb(18 11 38 / 0) 45%, rgb(18 11 38 / 0) 58%, rgb(18 11 38 / 0.65) 75%, rgb(18 11 38 / 0.9) 100%)"
                        : "linear-gradient(180deg, rgb(255 250 242 / 0.88) 0%, rgb(255 250 242 / 0.55) 28%, rgb(255 250 242 / 0) 45%, rgb(255 250 242 / 0) 58%, rgb(255 250 242 / 0.7) 75%, rgb(255 250 242 / 0.92) 100%)",
                  }}
                />
              )}
              {!angkor && (
                <>
                  {/* Double frame */}
                  <div aria-hidden className="pointer-events-none absolute inset-3 border" style={{ borderColor: "var(--primary)", borderRadius: "var(--radius)" }} />
                  <div aria-hidden className="pointer-events-none absolute inset-[18px] border opacity-50" style={{ borderColor: "var(--primary)", borderRadius: "var(--radius)" }} />
                </>
              )}

              {angkor ? (
                <div className="relative w-full">
                  <div className="relative mx-auto w-full max-w-[300px]" style={{ color: "var(--primary)" }}>
                    <NagaArch className="w-full" />
                    <p className="font-title absolute inset-x-[19%] bottom-[20%] text-base leading-relaxed">{text.main_title}</p>
                  </div>
                  <p className="font-title mt-3 text-2xl leading-loose">
                    <Hosts
                      event={event}
                      amp={
                        <span className="font-script mx-3 text-3xl" style={{ color: "var(--primary)" }}>
                          &amp;
                        </span>
                      }
                    />
                  </p>
                </div>
              ) : (
                <div className="relative space-y-3">
                  <p className="font-title text-lg" style={{ color: "var(--primary)" }}>
                    {text.main_title}
                  </p>
                  <Flourish />
                  <p className="font-title text-2xl leading-loose">
                    <Hosts
                      event={event}
                      amp={
                        <span className="font-script mx-3 text-3xl" style={{ color: "var(--primary)" }}>
                          &amp;
                        </span>
                      }
                    />
                  </p>
                  {age && <AgeBadge age={age} lang={lang} t={t} />}
                </div>
              )}

              {/* Without a cover photo, the date fills the middle of the card instead of empty space. */}
              {!angkor && !c.coverBackground && (party || event.event_date) && (
                <div className="relative w-full">
                  {party && <Balloons className="mx-auto mb-3 h-28 text-[var(--text)]" />}
                  {event.event_date && <SaveTheDate date={event.event_date} lang={lang} label={t.saveTheDate} />}
                </div>
              )}

              {angkor && !c.coverBackground && (
                <div className="relative w-full shrink" style={{ color: "var(--primary)" }}>
                  <div
                    aria-hidden
                    className="sun absolute top-[2%] h-28 w-28 rounded-full"
                    style={{ left: "calc(50% - 3.5rem)", background: "radial-gradient(circle, #ffe7b3 0%, #f8c77e 40%, transparent 70%)" }}
                  />
                  <AngkorSkyline className="relative mx-auto max-h-[30dvh] w-full" />
                </div>
              )}

              <div className="relative w-full space-y-4">
                <p className="text-sm">{text.subtitle || t.dear}</p>
                <div className="card mx-auto w-full max-w-xs px-4 py-3">
                  <p className="font-title text-lg" style={{ color: "var(--guest)" }}>
                    {guest.name}
                  </p>
                </div>
                <motion.button
                  onClick={open}
                  className="btn-primary mx-auto px-8 py-3 shadow-lg"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                >
                  {t.open}
                </motion.button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* ---------- Scroll progress ---------- */}
        {opened && (
          <motion.div
            aria-hidden
            className="fixed inset-x-0 top-0 z-30 mx-auto h-0.5 max-w-[480px] origin-left"
            style={{ scaleX: scrollYProgress, background: "var(--primary)" }}
          />
        )}

        {/* ---------- Floating controls ---------- */}
        {opened && (
          <div className="fixed bottom-5 z-30 flex w-full max-w-[480px] justify-end gap-2 px-4 pointer-events-none">
            {c.english && (
              <button
                onClick={() => setLang(lang === "kh" ? "en" : "kh")}
                className="btn-primary pointer-events-auto h-11 w-11 rounded-full! text-xs font-bold shadow-lg"
                aria-label="Switch language"
              >
                {lang === "kh" ? "EN" : "ខ្មែរ"}
              </button>
            )}
            {c.music && (
              <button
                onClick={toggleMusic}
                className="btn-primary pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full! shadow-lg"
                aria-label="Toggle music"
              >
                {playing ? <Music size={18} className="animate-spin [animation-duration:3s]" /> : <VolumeX size={18} />}
              </button>
            )}
            {festive && (
              <button
                onClick={celebrate}
                className="btn-primary pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full! text-lg shadow-lg"
                aria-label="Fireworks"
              >
                🎆
              </button>
            )}
          </div>
        )}

        {/* ---------- Scroll hint, until the guest starts scrolling ---------- */}
        <AnimatePresence>
          {opened && !scrolled && heroPhoto && (
            <motion.div
              aria-hidden
              className="pointer-events-none fixed inset-x-0 bottom-6 z-30 mx-auto flex max-w-[480px] justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 1.6 } }}
              exit={{ opacity: 0 }}
            >
              <ChevronDown size={30} className="scroll-cue text-white drop-shadow" />
            </motion.div>
          )}
        </AnimatePresence>

        <Petals color={petalColor} confetti={party} />

        {/* ---------- Hero photo ---------- */}
        {heroPhoto && (
          <section className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden text-center text-white">
            <Image src={heroPhoto} alt="" fill priority unoptimized={unoptimized(heroPhoto)} sizes="(max-width: 480px) 100vw, 480px" className="object-cover" />
            <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(0 0 0 / 0) 40%, rgb(0 0 0 / 0.7) 100%)" }} />
            <div className="relative space-y-3 px-6 pb-24 [text-shadow:0_2px_12px_rgb(0_0_0/0.45)]">
              <motion.p {...enter(0)} className="font-title text-lg leading-relaxed">
                {text.main_title}
              </motion.p>
              <motion.p {...enter(0.15)} className="font-title text-3xl leading-loose">
                <Hosts
                  event={event}
                  amp={
                    <span className="font-script mx-3 text-4xl" style={{ color: "color-mix(in srgb, var(--primary) 35%, #fff)" }}>
                      &amp;
                    </span>
                  }
                />
              </motion.p>
              {age && (
                <motion.div {...enter(0.22)} className="[text-shadow:none]">
                  <AgeBadge age={age} lang={lang} t={t} />
                </motion.div>
              )}
              {text.date_time && (
                <motion.p {...enter(0.3)} className="text-sm leading-7">
                  {typedDate(text.date_time)}
                </motion.p>
              )}
            </div>
          </section>
        )}

        {/* ---------- Main ---------- */}
        <section className={sec("relative bg-cover bg-center px-6 py-16 text-center")} style={bg(c.mainBackground, gradient)}>
          {/* With a hero photo this block is below the fold, so it reveals on scroll; otherwise it is the first screen. */}
          {heroPhoto ? (
            <Reveal className="space-y-3">
              <p className="text-sm">{text.subtitle}</p>
              <p className="font-title text-lg" style={{ color: "var(--guest)" }}>
                {guest.name}
              </p>
            </Reveal>
          ) : (
          <motion.div {...enter(0)} className="space-y-5">
            {angkor ? (
              <div className="relative mx-auto w-full max-w-[300px]" style={{ color: "var(--primary)" }}>
                <NagaArch className="w-full" />
                <p className="font-title absolute inset-x-[19%] bottom-[20%] text-lg leading-relaxed">{text.main_title}</p>
              </div>
            ) : (
              <p className="font-title text-2xl leading-loose" style={{ color: "var(--primary)" }}>
                {text.main_title}
              </p>
            )}
            <p className="font-title text-xl leading-loose">
              <Hosts
                event={event}
                amp={
                  <span className="font-script mx-3 text-3xl" style={{ color: "var(--primary)" }}>
                    &amp;
                  </span>
                }
              />
            </p>
            {age && <AgeBadge age={age} lang={lang} t={t} />}
            <div className="divider mx-auto w-48" />
            <p className="text-sm">{text.subtitle}</p>
            <p className="font-title text-lg" style={{ color: "var(--guest)" }}>
              {guest.name}
            </p>
          </motion.div>
          )}

          {event.event_date &&
            (heroPhoto ? (
              <Reveal className="mt-8">
                <SaveTheDate date={event.event_date} lang={lang} label={t.saveTheDate} />
              </Reveal>
            ) : (
              <motion.div {...enter(0.2)} className="mt-8">
                <SaveTheDate date={event.event_date} lang={lang} label={t.saveTheDate} />
              </motion.div>
            ))}

          <Reveal className="card mt-8 space-y-4 p-5" delay={0.05}>
            {parents && (
              <>
                <ParentsGrid
                  sides={parents}
                  labels={[t.parentsA, t.parentsB]}
                  labelClassName="font-heading mb-1 text-xs leading-relaxed"
                  labelStyle={{ color: "var(--primary)" }}
                  nameClassName="text-sm leading-7"
                />
                <div className="divider" />
              </>
            )}
            <p className="font-heading text-base leading-relaxed" style={{ color: "var(--primary)" }}>
              {text.invitation_title}
            </p>
            <p className="whitespace-pre-line text-sm leading-7">{text.invitation_message}</p>
            <div className="divider" />
            <div>
              <p className="text-sm font-semibold leading-7">{typedDate(text.date_time)}</p>
              {text.lunar_date && <p className="text-xs leading-6">{typedDate(text.lunar_date)}</p>}
            </div>
            <p className="flex items-start justify-center gap-1 text-sm leading-7">
              <MapPin size={16} className="mt-1.5 shrink-0" style={{ color: "var(--primary)" }} />
              {text.location}
            </p>
          </Reveal>
        </section>

        {/* ---------- Countdown ---------- */}
        {sections.countdown && event.event_date && (
          <section className={sec("px-6 py-12")} style={{ background: gradient }}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.countdown}</SectionTitle>
              <Countdown date={event.event_date} t={t} lang={lang} />
            </Reveal>
          </section>
        )}

        {/* ---------- Agenda ---------- */}
        {sections.agenda && agenda.length > 0 && (
          <section className={sec("bg-cover bg-center px-6 py-14")} style={bg(c.detailsBackground, gradient)}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{text.details_title}</SectionTitle>
            </Reveal>
            <div className="space-y-6">
              {agenda.map((day) => (
                <Reveal key={day.id} className="card p-5">
                  <p className="font-heading mb-4 text-center text-base leading-relaxed" style={{ color: "var(--primary)" }}>
                    {day.title}
                  </p>
                  <ol className="relative ml-2 space-y-4 border-l pl-5" style={{ borderColor: "var(--primary)" }}>
                    {day.items.map((it) => (
                      <li key={it.id} className="relative">
                        {angkor ? (
                          <LotusBud className="absolute -left-[28px] top-0 h-[18px] w-[14px]" style={{ color: "var(--primary)" }} />
                        ) : festive || event.type === "birthday" ? (
                          (() => {
                            const Icon = agendaIcon(it.name);
                            return (
                              <span
                                className="absolute -left-[33px] top-0 flex h-6 w-6 items-center justify-center rounded-full shadow-sm ring-2 ring-white/70"
                                style={{ background: "var(--primary)", color: "var(--on-primary, #fff)" }}
                              >
                                <Icon size={13} />
                              </span>
                            );
                          })()
                        ) : (
                          <span
                            className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white"
                            style={{ background: "var(--primary)" }}
                          />
                        )}
                        <p className="text-xs font-semibold tabular-nums opacity-80">{it.time}</p>
                        <p className="text-sm">{it.name}</p>
                      </li>
                    ))}
                  </ol>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ---------- Our story ---------- */}
        {sections.story && story.length > 0 && (
          <section className={sec("px-6 py-14")} style={angkor ? { background: gradient } : undefined}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.story}</SectionTitle>
            </Reveal>
            <Story items={story} lang={lang} onZoom={setZoom} />
          </section>
        )}

        {/* ---------- Pre-wedding video ---------- */}
        {sections.video && videos.length > 0 && (
          <section
            className="px-4 py-14"
            // Dark backdrop: lighten the accent so a deep colour (Royal maroon) stays readable on it.
            style={
              {
                background: "linear-gradient(180deg, #1c1917, #0c0a09)",
                "--primary": royal ? "#d9b36b" : `color-mix(in srgb, ${c.primaryColor} 45%, #f3dcae)`,
              } as React.CSSProperties
            }
          >
            <Reveal>
              <SectionTitle angkor={angkor}>{t.video}</SectionTitle>
            </Reveal>
            <Videos videos={videos} t={t} onPlay={videoStarted} onStop={videoStopped} />
          </section>
        )}

        {/* ---------- Gallery ---------- */}
        {sections.gallery && c.gallery.length > 0 && (
          <section className={sec("px-4 py-14")} style={{ background: gradient }}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.gallery}</SectionTitle>
            </Reveal>
            <div className="grid grid-cols-2 gap-2">
              {c.gallery.map((src, i) => {
                // Every 3rd photo is full width; a trailing photo left alone in its row is too.
                const wide = i % 3 === 0 || (i % 3 === 1 && i === c.gallery.length - 1);
                return (
                <Reveal key={src + i} delay={(i % 2) * 0.08} className={wide ? "col-span-2" : ""}>
                  <button onClick={() => setZoom({ images: c.gallery, index: i })} className="photo block w-full overflow-hidden" style={{ borderRadius: "var(--radius)" }}>
                    <Image
                      src={src}
                      alt=""
                      unoptimized={unoptimized(src)}
                      width={wide ? 960 : 480}
                      height={wide ? 720 : 640}
                      sizes={wide ? "(max-width: 480px) 100vw, 480px" : "(max-width: 480px) 50vw, 240px"}
                      className={`w-full object-cover transition duration-500 hover:scale-105 ${wide ? "aspect-[4/3]" : "aspect-[3/4]"}`}
                    />
                  </button>
                </Reveal>
                );
              })}
            </div>
          </section>
        )}

        {/* ---------- Location ---------- */}
        {sections.map && (c.mapUrl || c.mapImage) && (
          <section className={sec("px-6 py-14")} style={angkor ? { background: gradient } : undefined}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.location}</SectionTitle>
              <div className="card overflow-hidden">
                {c.mapImage && <Image src={c.mapImage} alt="map" unoptimized={unoptimized(c.mapImage)} width={960} height={640} sizes="(max-width: 480px) 100vw, 480px" className="h-auto w-full object-cover" />}
                <div className="space-y-3 p-4 text-center">
                  <p className="text-sm leading-7">{text.location}</p>
                  {c.mapUrl && (
                    <a href={c.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2 px-5 py-2 text-sm">
                      <MapPin size={16} /> {t.openMap}
                    </a>
                  )}
                </div>
              </div>
            </Reveal>
          </section>
        )}

        {/* ---------- RSVP ---------- */}
        {sections.rsvp && (
          <section className={sec("px-6 py-12")} style={{ background: gradient }}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.rsvp}</SectionTitle>
              <Rsvp
                code={guest.code}
                initialStatus={guest.rsvp_status}
                initialCount={guest.rsvp_count}
                preview={preview}
                t={t}
                onAnswered={(status) => festive && status === "yes" && celebrate()}
              />
            </Reveal>
          </section>
        )}

        {/* ---------- Wishes ---------- */}
        {sections.wishes && (
          <section className={sec("px-6 py-12")} style={angkor ? { background: gradient } : undefined}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.wishes}</SectionTitle>
              <Wishes code={guest.code} initial={wishes} preview={preview} t={t} />
            </Reveal>
          </section>
        )}

        {/* ---------- Gift ---------- */}
        {sections.gift && (c.qrUsd || c.qrKhr) && (
          <section className={sec("px-6 py-12")} style={{ background: gradient }}>
            {band}
            <Reveal>
              <SectionTitle angkor={angkor}>{t.gift}</SectionTitle>
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["USD", c.qrUsd],
                  ["KHR", c.qrKhr],
                ]
                  .filter(([, src]) => src)
                  .map(([cur, src]) => (
                    <button key={cur} onClick={() => setZoom({ images: [src], index: 0 })} className="card plain p-3 text-center">
                      <img src={src} alt={`KHQR ${cur}`} className="mx-auto aspect-square w-full object-contain" />
                      <p className="mt-2 text-sm font-semibold">{cur}</p>
                    </button>
                  ))}
              </div>
              {(c.accountName || c.accountNumber) && (
                <div className="card mt-3 p-3 text-center text-sm">
                  {c.bankName && <p className="font-semibold">{c.bankName}</p>}
                  {c.accountName && <p>{c.accountName}</p>}
                  {c.accountNumber && (
                    <button onClick={copyAccount} className="mx-auto mt-1 flex items-center gap-2 tabular-nums" aria-label={`${t.copy} ${c.accountNumber}`}>
                      {c.accountNumber}
                      <span className="flex items-center gap-1 rounded-full px-2 py-0.5 text-xs" style={{ background: "color-mix(in srgb, var(--primary) 12%, #fff)", color: "var(--primary)" }}>
                        {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? t.copied : t.copy}
                      </span>
                    </button>
                  )}
                </div>
              )}
              <p className="mt-2 text-center text-xs opacity-70">{t.giftNote}</p>
            </Reveal>
          </section>
        )}

        {/* ---------- Gratitude ---------- */}
        <section className={sec("bg-cover bg-center px-6 pb-28 pt-14 text-center")} style={bg(c.mainBackground, gradient)}>
          {band}
          <Reveal className="card space-y-4 p-6">
            {angkor ? <Lotus className="mx-auto h-8 w-12" style={{ color: "var(--primary)" }} /> : <Flourish />}
            <p className="font-heading text-base leading-relaxed" style={{ color: "var(--primary)" }}>
              {text.gratitude_title}
            </p>
            <p className="whitespace-pre-line text-sm leading-7">{text.gratitude_message}</p>
            <div className="divider" />
            <p className="font-title text-lg leading-loose">
              <Hosts
                event={event}
                amp={
                  <>
                    {" "}
                    <span className="font-script text-2xl" style={{ color: "var(--primary)" }}>
                      &amp;
                    </span>{" "}
                  </>
                }
              />
            </p>
          </Reveal>
          {angkor && (
            <Reveal className="mt-10" delay={0.15}>
              <AngkorSkyline reflection={false} className="mx-auto w-full max-w-[340px] opacity-80" style={{ color: "var(--primary)" }} />
            </Reveal>
          )}
        </section>
      </div>

      {festive && <Fireworks show={fireworks} colors={gala ? GALA_FIREWORKS : PARTY_FIREWORKS} rockets={gala ? 7 : 6} glow={gala} />}
      <Lightbox zoom={zoom} onChange={setZoom} />
    </div>
  );
}

/** Floating petals, or colourful confetti (strips and dots) for the Party style. */
function Petals({ color, confetti = false }: { color: string; confetti?: boolean }) {
  // Deterministic positions so server and client render the same markup. A handful of small pieces: enough to feel
  // alive without covering text or costing frames on cheaper phones.
  const petals = Array.from({ length: confetti ? 8 : 6 }, (_, i) => ({
    left: 6 + ((i * 37) % 88),
    size: 7 + ((i * 5) % 6),
    duration: 12 + ((i * 5) % 10),
    delay: (i * 1.7) % 12,
  }));
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 mx-auto max-w-[480px] overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className={`petal absolute -bottom-6 ${confetti ? (i % 2 ? "rounded-full opacity-70" : "rounded-[2px] opacity-70") : "rounded-[50%_0_50%_0] opacity-50"}`}
          style={{
            left: `${p.left}%`,
            width: confetti && i % 2 === 0 ? p.size * 0.5 : p.size,
            height: p.size,
            background: confetti ? CONFETTI[i % CONFETTI.length] : color,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
