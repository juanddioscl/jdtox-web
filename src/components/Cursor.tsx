"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { getMagnet } from "./Magnetic";

// Cursor propio (solo con mouse):
// · punto + anillo que crece sobre lo clicable y muestra etiquetas ([data-cursor="Abrir"]);
// · se ADHIERE a los botones magnéticos: el anillo toma la forma del botón;
// · dentro de [data-water="#color"] se vuelve una gota de agua cristalina teñida de ese color
//   que refracta lo de abajo y deja ondas al moverse.
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const ripples = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const html = document.documentElement;
    html.classList.add("has-cursor");
    // Los <dialog> modales viven en la "capa superior" del navegador, por encima de cualquier z-index.
    // El cursor es un popover (también capa superior) y se vuelve a poner encima cada vez que se abre uno.
    const lay = layer.current!;
    const raise = () => { if (lay.matches(":popover-open")) lay.hidePopover(); lay.showPopover(); };
    raise();
    const mo = new MutationObserver((ms) => { if (ms.some((m) => (m.target as HTMLElement).hasAttribute("open"))) raise(); });
    mo.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    const r = ring.current!, d = dot.current!;
    const xd = gsap.quickTo(d, "x", { duration: 0.06 }), yd = gsap.quickTo(d, "y", { duration: 0.06 });
    const xr = gsap.quickTo(r, "x", { duration: 0.4, ease: "power3" }), yr = gsap.quickTo(r, "y", { duration: 0.4, ease: "power3" });
    const size = (w: number, h: number, radius: string) => gsap.to(r, { width: w, height: h, borderRadius: radius, duration: 0.4, ease: "power3", overwrite: "auto" });

    // Ondas de agua
    const cv = ripples.current!, ctx = cv.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    fit(); addEventListener("resize", fit);
    const rings: { x: number; y: number; t: number; c: string }[] = [];
    let lx = 0, ly = 0, tint = "", raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = rings.length - 1; i >= 0; i--) {
        const g = rings[i]; g.t += 0.022;
        if (g.t >= 1) { rings.splice(i, 1); continue; }
        if (g.t < 0) continue; // onda retrasada (doble onda al hacer clic)
        const e = 1 - (1 - g.t) ** 3;
        for (const [k, a] of [[1, 0.55], [0.62, 0.35]] as const) {
          ctx.beginPath();
          ctx.ellipse(g.x, g.y, 10 + e * 70 * k, (10 + e * 70 * k) * 0.42, 0, 0, Math.PI * 2);
          ctx.strokeStyle = g.c; ctx.globalAlpha = (1 - g.t) * a; ctx.lineWidth = 2.2 * (1 - g.t) + 0.4; ctx.stroke();
          ctx.strokeStyle = "#ffffff"; ctx.globalAlpha = (1 - g.t) * a * 0.6; ctx.lineWidth = 1; ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      raf = rings.length ? requestAnimationFrame(draw) : 0;
    };

    let mode = "";
    const move = (e: PointerEvent) => {
      const { clientX: x, clientY: y } = e;
      xd(x); yd(y);
      const t = e.target as HTMLElement;
      const water = t.closest<HTMLElement>("[data-water]");
      const tagged = t.closest<HTMLElement>("[data-cursor]");
      const text = t.closest("input:not([type=range]),textarea,select");
      const magnet = getMagnet();
      const next = text ? "hidden" : tagged ? "label" : magnet ? "magnet" : water ? "water" : t.closest("a,button,label,summary,[role=tab],[role=radio]") ? "hover" : "";

      if (next === "magnet" && magnet) {
        // se pega al botón: toma su tamaño y se queda en su centro, apenas tirando hacia el puntero
        const b = magnet.getBoundingClientRect();
        const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
        xr(cx + (x - cx) * 0.18); yr(cy + (y - cy) * 0.18);
        if (mode !== "magnet") size(b.width + 14, b.height + 14, getComputedStyle(magnet.firstElementChild as Element).borderRadius || "999px");
      } else {
        xr(x); yr(y);
        if (next !== mode) {
          if (next === "water") size(74, 74, "999px");
          else if (next === "label") size(92, 92, "999px");
          else if (next === "hover") size(60, 60, "999px");
          else size(40, 40, "999px");
        }
      }
      r.dataset.state = next === "water" ? "" : next;
      r.dataset.water = String(next === "water" || (!!water && next === "label"));
      if (water) { tint = water.dataset.water!; r.style.setProperty("--tint", tint); }
      label.current!.textContent = tagged?.dataset.cursor ?? "";
      mode = next;

      // donde hay agua que fluye ([data-flow]) las ondas sobran: el agua ya reacciona sola
      if (water && !water.hasAttribute("data-flow") && Math.hypot(x - lx, y - ly) > 26) {
        rings.push({ x, y, t: 0, c: tint });
        lx = x; ly = y;
        if (!raf) raf = requestAnimationFrame(draw);
      }
    };
    const down = () => gsap.to(r, { scale: 0.82, duration: 0.15 });
    const up = (e: PointerEvent) => {
      gsap.to(r, { scale: 1, duration: 0.5, ease: "elastic.out(1,0.4)" });
      if ((mode === "water" || r.dataset.water === "true") && !(e.target as HTMLElement).closest("[data-flow]")) {
        rings.push({ x: e.clientX, y: e.clientY, t: 0, c: tint }, { x: e.clientX, y: e.clientY, t: -0.25, c: tint });
        if (!raf) raf = requestAnimationFrame(draw);
      }
    };
    const leave = () => gsap.to([d, r], { opacity: 0, duration: 0.2 });
    const enter = () => gsap.to([d, r], { opacity: 1, duration: 0.2 });

    addEventListener("pointermove", move);
    addEventListener("pointerdown", down);
    addEventListener("pointerup", up);
    document.addEventListener("pointerleave", leave);
    document.addEventListener("pointerenter", enter);
    return () => {
      html.classList.remove("has-cursor");
      mo.disconnect();
      if (lay.matches(":popover-open")) lay.hidePopover();
      cancelAnimationFrame(raf);
      removeEventListener("resize", fit);
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", down);
      removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave);
      document.removeEventListener("pointerenter", enter);
    };
  }, []);

  return (
    <div ref={layer} popover="manual" aria-hidden="true" className="cursor-layer">
      <canvas ref={ripples} className="cursor-ripples" />
      {/* Refracción de la gota: distorsiona lo que hay detrás (Chrome/Edge) */}
      <svg width="0" height="0" className="absolute">
        <filter id="water-lens" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="18" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div ref={ring} className="cursor-ring"><span ref={label} /></div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
