"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import { useSyncExternalStore } from "react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export { gsap, ScrollTrigger, SplitText, useGSAP };

const RM = "(prefers-reduced-motion: reduce)";
/** Versión reactiva de prefersReducedMotion (false en el servidor). */
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(RM); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(RM).matches,
    () => false,
  );
}