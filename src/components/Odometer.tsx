"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

// Odómetro: cada dígito es una columna 0–9 que rueda hasta su valor.
// Rueda al entrar en pantalla y cada vez que cambia `value`. Lectores de pantalla leen el número final.
export function Odometer({ value, format = (n) => n.toLocaleString("es-CO"), className }: {
  value: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState(false);
  const text = format(value);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.4 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    const cols = ref.current!.querySelectorAll<HTMLElement>("[data-digit]");
    cols.forEach((col, i) => {
      const d = Number(col.dataset.digit);
      gsap.to(col, {
        yPercent: -d * 10,
        duration: prefersReducedMotion() ? 0 : 1.4 + i * 0.12,
        ease: "expo.out",
      });
    });
  }, [seen, text]);

  return (
    <span ref={ref} className={`odometer ${className ?? ""}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {[...text].map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={`${text.length}-${i}`} className="odo-window">
              <span data-digit={ch} className="odo-col">
                {"0123456789".split("").map((n) => <span key={n}>{n}</span>)}
              </span>
            </span>
          ) : (
            <span key={`${text.length}-${i}`}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}
