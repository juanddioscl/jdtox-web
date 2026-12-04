"use client";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

// Botón magnético. Antes se medía el mismo elemento que se movía, así que al desplazarse
// "huía" del puntero y temblaba. Ahora un envoltorio quieto mide el área de atracción
// (más grande que el botón) y solo se mueve el interior.
let active: HTMLElement | null = null;
/** Elemento magnético que tiene atrapado al puntero (el cursor se adhiere a él). */
export const getMagnet = () => active;

export function Magnetic({ children, strength = 0.45, reach = 1.7, className = "" }: {
  children: React.ReactNode; strength?: number; reach?: number; className?: string;
}) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !matchMedia("(pointer: fine)").matches) return;
    const o = outer.current!, el = inner.current!;
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    let on = false;
    const move = (e: PointerEvent) => {
      const r = o.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.abs(dx) < (r.width / 2) * reach && Math.abs(dy) < (r.height / 2) * reach + 12;
      if (inside) {
        on = true; active = el;
        x(dx * strength); y(dy * strength);
      } else if (on) {
        on = false; if (active === el) active = null;
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)" });
      }
    };
    addEventListener("pointermove", move);
    return () => { removeEventListener("pointermove", move); if (active === el) active = null; };
  }, [strength, reach]);

  return (
    <span ref={outer} className={`inline-block ${className}`}>
      <span ref={inner} data-magnetic className="inline-block will-change-transform">{children}</span>
    </span>
  );
}
