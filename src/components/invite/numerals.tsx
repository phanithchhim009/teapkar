"use client";

import { createContext, useContext } from "react";
import type { Numerals } from "@/lib/types";
import type { Lang } from "./i18n";

// The event's number style for the Khmer page: Khmer numerals (២០២៦) or global ones (2026).
// Defaults to Khmer, which is how every invitation looked before the setting existed.
const NumeralsContext = createContext<Numerals>("kh");
export const NumeralsProvider = NumeralsContext.Provider;

/** True when numbers should be written in Khmer numerals: the Khmer page with the "kh" style. */
export function useKhNumerals(lang: Lang) {
  const numerals = useContext(NumeralsContext);
  return lang === "kh" && numerals === "kh";
}

/** Khmer digits → 0-9, for text the host typed in Khmer (date line, lunar date) when the event uses global numbers. */
export const latinDigits = (s: string) => s.replace(/[០-៩]/g, (d) => String(d.charCodeAt(0) - 0x17e0));
