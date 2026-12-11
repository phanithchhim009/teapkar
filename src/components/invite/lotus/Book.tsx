"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CornerFlourish, GoldRule, LotusIcon, NamePlate, TempleFace as Face } from "./Art";
import { CORNERS } from "./Envelope";
import { EASE, useLotus } from "./ui";

/** How long the cover takes to swing open, in ms. */
const SWING_MS = 1500;

type Props = {
  title: string;
  subtitle: string;
  hosts: [string] | [string, string];
  greeting: string;
  guestName: string;
  /** Transparent picture of a Bayon face; empty uses the drawn gold face. */
  faceImage: string;
  /** Called on the tap: the page underneath should become visible, it shows as the cover swings away. */
  onOpen: () => void;
  onDone: () => void;
};

/**
 * Printed-card cover: a folded card that opens from the side like a book. The cover is hinged on its left edge;
 * tapping it swings it open to the left, showing its inside page as it turns and uncovering the invitation.
 */
export function BookCover({ title, subtitle, hosts, greeting, guestName, faceImage, onOpen, onDone }: Props) {
  const { t } = useLotus();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const finished = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };
  const tap = () => {
    if (open) return finish();
    onOpen();
    if (reduced) return finish();
    setOpen(true);
    timer.current = setTimeout(finish, SWING_MS + 100);
  };

  return (
    <motion.section
      className="fixed inset-0 z-50 mx-auto max-w-[480px] [perspective:1700px] [perspective-origin:0%_50%]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.button
        type="button"
        onClick={tap}
        aria-label={t.open}
        className="absolute inset-0 block h-full w-full cursor-pointer text-left [transform-style:preserve-3d]"
        style={{ transformOrigin: "0% 50%" }}
        initial={false}
        animate={open ? { rotateY: -180 } : { rotateY: 0 }}
        transition={{ duration: SWING_MS / 1000, ease: [0.55, 0.05, 0.25, 1] }}
      >
        {/* Outside of the cover. */}
        <Page className="[backface-visibility:hidden]">
          <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.1, ease: EASE }}>
            <Face id="lt-book-front" src={faceImage} className="mx-auto h-[clamp(9rem,36vh,19rem)] w-auto" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.3 }}>
            <p className="lt-gold font-title mt-2 text-[1.55rem] leading-[1.9]">{title}</p>
            {subtitle && <p className="font-[Cormorant_Garamond] text-lg italic tracking-wide text-[#f6e9d8]">{subtitle}</p>}
            <GoldRule className="mx-auto my-3 h-3 w-40 text-[var(--lt-gold)]" />
          </motion.div>
          <motion.div className="w-full" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7 }}>
            <p className="text-sm text-[#f6e9d8]/85">{greeting}</p>
            <div className="mt-2">
              <NamePlate>
                <p className="font-title text-xl leading-[1.9]" style={{ color: "var(--guest)" }}>
                  {guestName}
                </p>
              </NamePlate>
            </div>
            <motion.p
              className="mt-5 text-xs tracking-wide text-[#f6e9d8]/75"
              animate={open ? { opacity: 0 } : { opacity: [0.4, 1, 0.4] }}
              transition={open ? { duration: 0.3 } : { duration: 2.4, repeat: Infinity }}
            >
              {t.tapCard} ›
            </motion.p>
          </motion.div>
        </Page>

        {/* Inside of the cover (the left page once open), seen while it turns. */}
        <Page className="[backface-visibility:hidden] [transform:rotateY(180deg)]" spine="right">
          <Face id="lt-book-inside" src={faceImage} className="mx-auto h-[clamp(11rem,46vh,24rem)] w-auto" />
          <LotusIcon className="mx-auto mt-4 h-7 w-12 text-[var(--lt-gold)]" />
          <p className="lt-gold font-title mt-1 text-xl leading-[1.9]">{hosts.join(" & ")}</p>
        </Page>
      </motion.button>
    </motion.section>
  );
}

/** One full-screen side of the card: cherry paper, gold sparkles, a double gold frame and a shaded fold at the spine. */
function Page({ className = "", spine = "left", children }: { className?: string; spine?: "left" | "right"; children: React.ReactNode }) {
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden px-8 text-center ${className}`}
      style={{
        background:
          "radial-gradient(120% 75% at 50% 30%, color-mix(in srgb, var(--lt-olive) 88%, #fff), var(--lt-olive) 45%, color-mix(in srgb, var(--lt-olive) 60%, var(--lt-night)))",
      }}
    >
      <div aria-hidden className="lt-sparkles absolute inset-0" />
      <div aria-hidden className="absolute inset-3 border-[1.5px] border-[var(--lt-gold)]/80" />
      <div aria-hidden className="absolute inset-[18px] border border-[var(--lt-gold)]/40" />
      {CORNERS.map((c) => (
        <CornerFlourish key={c} className={`absolute h-14 w-14 text-[var(--lt-gold)] opacity-70 ${c}`} />
      ))}
      {/* The fold: a soft shadow along the hinged edge. */}
      <div
        aria-hidden
        className={`absolute inset-y-0 w-6 ${spine === "left" ? "left-0 bg-gradient-to-r" : "right-0 bg-gradient-to-l"} from-black/35 to-transparent`}
      />
      <div className="relative flex w-full flex-col items-center">{children}</div>
    </div>
  );
}
