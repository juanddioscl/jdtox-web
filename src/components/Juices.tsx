/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion, useReducedMotion } from "@/lib/gsap";
import { JUICES } from "@/lib/data";
import { Magnetic } from "./Magnetic";
import { Odometer } from "./Odometer";
import dynamic from "next/dynamic";
import { setMood } from "./LiquidBackground";

// "Ver por dentro" (con la simulación de agua) se descarga aparte, al acercarse a esta sección.
const loadDetail = () => import("./JuiceDetail").then((m) => m.JuiceDetail);
const JuiceDetail = dynamic(loadDetail, { ssr: false });

// Burbujas con valores fijos (no aleatorios) para que el HTML del servidor y del cliente coincidan.
const BUBBLES = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37) % 100}%`, size: 6 + ((i * 7) % 18), dur: 7 + ((i * 5) % 9), delay: -((i * 3) % 11), dx: `${((i % 5) - 2) * 18}px`,
}));

// Vista previa de los jugos. La sección se fija y, al hacer scroll, el siguiente jugo SUBE como un
// líquido con su ola y llena la pantalla (como llenar un vaso). Adentro: la foto real del jugo con sus
// ingredientes, que se inclina en 3D con el mouse; el cursor se vuelve una gota del color del jugo.
export function Juices() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const stRef = useRef<ScrollTrigger | null>(null);
  const n = JUICES.length;
  const j = JUICES[active];
  const reduce = useReducedMotion(); // sin animación las capas se apilan y todas son navegables

  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const layers = gsap.utils.toArray<HTMLElement>(".juice-layer");
    const comps = layers.map((l) => l.querySelector<HTMLElement>(".comp")!);
    let progress = 0, t = 0, current = 0;

    stRef.current = ScrollTrigger.create({
      trigger: root.current, start: "top top", end: `+=${(n - 1) * 110}%`, pin: true, scrub: true,
      snap: { snapTo: 1 / (n - 1), duration: { min: 0.3, max: 0.8 }, delay: 0.08, ease: "power2.inOut" },
      onUpdate: (s) => {
        progress = s.progress * (n - 1);
        const i = Math.round(progress);
        if (i !== current) { current = i; setActive(i); setMood(JUICES[i].id); }
      },
      onToggle: (s) => s.isActive && setMood(JUICES[current].id),
    });

    // La ola: cada capa se recorta con un polígono cuyo borde superior ondula mientras sube.
    const AMP = 3.2, N = 28;
    // Solo trabaja mientras la sección se ve, y no repinta capas quietas (llenas o vacías).
    const settled: (number | null)[] = layers.map(() => null);
    const wave = () => {
      t += gsap.ticker.deltaRatio() * 0.035;
      layers.forEach((layer, i) => {
        const fill = i === 0 ? 1 : gsap.utils.clamp(0, 1, progress - (i - 1));
        if ((fill === 0 || fill === 1) && settled[i] === fill) return;
        settled[i] = fill === 0 || fill === 1 ? fill : null;
        const amp = fill > 0 && fill < 1 ? AMP : 0;
        const top = (1 - fill) * (100 + AMP * 2) - AMP;
        const pts = ["0% 100%", "100% 100%"];
        for (let k = N; k >= 0; k--) {
          const y = top + amp * Math.sin((k / N) * Math.PI * 3 + t * 2 + i) * (0.6 + 0.4 * Math.sin(t + k));
          pts.push(`${(k / N) * 100}% ${y.toFixed(2)}%`);
        }
        layer.style.clipPath = `polygon(${pts.join(",")})`;
        // la foto emerge con el líquido
        gsap.set(comps[i], { yPercent: (1 - fill) * 30, scale: 0.82 + fill * 0.18 });
      });
    };
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen) loadDetail();
      if (onScreen) gsap.ticker.add(wave); else gsap.ticker.remove(wave);
    });
    io.observe(root.current!);

    // Inclinación 3D de la foto con el mouse
    const rx = comps.map((c) => gsap.quickTo(c.parentElement, "rotationX", { duration: 0.9, ease: "power3" }));
    const ry = comps.map((c) => gsap.quickTo(c.parentElement, "rotationY", { duration: 0.9, ease: "power3" }));
    const move = (e: PointerEvent) => {
      if (!onScreen) return;
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      rx.forEach((f) => f(ny * -14)); ry.forEach((f) => f(nx * 20));
    };
    addEventListener("pointermove", move);
    return () => { io.disconnect(); gsap.ticker.remove(wave); removeEventListener("pointermove", move); };
  }, { scope: root });

  const pick = (i: number) => {
    const st = stRef.current;
    if (!st) return setActive(i);
    const y = st.start + (st.end - st.start) * (i / (n - 1));
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.4 }); else scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section ref={root} id="jugos" aria-labelledby="jugos-title" className="juices relative h-[100svh] overflow-hidden motion-reduce:h-auto">
      <h2 id="jugos-title" className="sr-only">Las tres recetas insignia</h2>

      {JUICES.map((x, i) => (
        <div
          key={x.id}
          className="juice-layer absolute inset-0 overflow-hidden motion-reduce:relative motion-reduce:min-h-[100svh]"
          style={{ zIndex: i, color: x.ink, background: `radial-gradient(120% 90% at 50% 62%, ${x.light} 0%, ${x.color} 42%, ${x.deep} 100%)` }}
          data-water={x.color}
          aria-hidden={(!reduce && i !== active) || undefined}
          inert={(!reduce && i !== active) || undefined}
        >
          {BUBBLES.map((b, k) => (
            <span key={k} aria-hidden="true" className="bubble" style={{ left: b.left, width: b.size, height: b.size, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s`, ["--dx" as string]: b.dx }} />
          ))}
          {/* Nombre gigante que corre detrás */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden opacity-25">
            <div className="marquee font-display text-[28vw] font-extrabold uppercase leading-none text-outline md:text-[19vw]" style={{ ["--speed" as string]: "36s" }}>
              <span className="pr-[6vw]">{x.name} · {x.name} ·&nbsp;</span><span className="pr-[6vw]">{x.name} · {x.name} ·&nbsp;</span>
            </div>
          </div>

          <div className="relative mx-auto grid h-full max-w-7xl grid-rows-[auto_minmax(0,1fr)_auto] items-center gap-2 px-6 pb-28 pt-24 lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-1 lg:gap-8 lg:pb-16">
            <div className="flex flex-col gap-4 lg:gap-6">
              <p className="font-display text-lg font-bold uppercase tracking-[.2em] opacity-80">0{i + 1} / 0{n} · Receta insignia</p>
              <p className="font-display text-[clamp(3.4rem,8vw,7.5rem)] font-extrabold uppercase leading-[.82]">{x.name}</p>
              <p className="max-w-[30ch] text-lg leading-snug max-lg:text-base">{x.tagline}</p>
              <ul className="flex max-w-md flex-wrap gap-2 max-lg:hidden" aria-label="Ingredientes">
                {x.ingredients.map((g) => <li key={g.id} className="rounded-full border border-current/30 px-3 py-1 text-sm font-semibold">{g.name}</li>)}
              </ul>
              <div className="max-lg:hidden">
                <Magnetic>
                  <button type="button" onClick={() => setOpen(true)} className="btn-stage" style={{ backgroundColor: x.ink, color: x.color }}>Ver por dentro</button>
                </Magnetic>
              </div>
            </div>

            <button type="button" onClick={() => setOpen(true)} data-cursor="Abrir" aria-label={`Ver ingredientes y especificaciones del ${x.name}`}
              className="relative mx-auto block h-full max-h-[62vh] [perspective:1100px] lg:max-h-[78vh]">
              <span className="block h-full [transform-style:preserve-3d]">
                <img src={x.comp} alt="" width={900} height={1400} loading="lazy"
                  className="comp h-full w-auto object-contain drop-shadow-[0_50px_50px_rgba(0,0,0,.35)]" />
              </span>
            </button>

            <div className="flex items-end justify-between gap-6 lg:flex-col lg:items-end lg:text-right">
              <p className="font-display font-extrabold leading-none">
                <Odometer value={x.macros[0].value} format={String} className="text-6xl lg:text-8xl" /><span className="ml-2 text-2xl">kcal</span>
                <span className="mt-2 block text-base font-semibold opacity-80">por vaso de 12 oz · 5 min</span>
              </p>
              <p className="max-w-[24ch] text-lg leading-snug max-lg:hidden">{x.why[0]}</p>
              <button type="button" onClick={() => setOpen(true)} className="btn-stage min-h-12 px-6 text-lg lg:hidden" style={{ backgroundColor: x.ink, color: x.color }}>Ver por dentro</button>
            </div>
          </div>
        </div>
      ))}

      {/* Selector de jugo: siempre visible, cambia de color con el jugo activo */}
      <div className="pointer-events-none absolute inset-x-0 bottom-5 z-10 flex justify-center motion-reduce:hidden" style={{ color: j.ink }}>
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-current/25 bg-white/15 p-1.5 backdrop-blur-md">
          {JUICES.map((x, i) => (
            <button key={x.id} type="button" onClick={() => pick(i)} aria-current={i === active || undefined} aria-label={x.name}
              className="flex h-14 items-center gap-2 rounded-full px-3 transition-[background-color,padding] duration-500"
              style={{ backgroundColor: i === active ? j.ink : "transparent", color: i === active ? j.color : "inherit" }}>
              <img src={x.bottle} alt="" width={40} height={100} className="h-11 w-auto" />
              <span className={`font-display text-lg font-extrabold uppercase transition-all duration-500 ${i === active ? "max-w-32 opacity-100" : "max-w-0 overflow-hidden opacity-0"}`}>{x.name.replace("Jugo ", "")}</span>
            </button>
          ))}
        </div>
      </div>

      {open && <JuiceDetail juice={j} onClose={() => setOpen(false)} />}
    </section>
  );
}
