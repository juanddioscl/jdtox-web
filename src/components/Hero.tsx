/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { BASE, ingImg, type IngredientId } from "@/lib/data";
import { Magnetic } from "./Magnetic";
import { Odometer } from "./Odometer";
import { scrollToId } from "./SmoothScroll";

// Ingredientes reales flotando a distintas profundidades (d): los cercanos se mueven más con el mouse y el scroll.
const FLOATERS: { id: IngredientId; x: string; y: string; w: string; d: number; r: number }[] = [
  { id: "naranja", x: "4%", y: "20%", w: "clamp(90px,12vw,190px)", d: 1.2, r: -12 },
  { id: "fresa", x: "84%", y: "16%", w: "clamp(60px,7vw,120px)", d: 0.8, r: 18 },
  { id: "espinaca", x: "10%", y: "58%", w: "clamp(70px,8vw,140px)", d: 0.6, r: -30 },
  { id: "pina", x: "80%", y: "56%", w: "clamp(90px,11vw,180px)", d: 1.4, r: 14 },
  { id: "limon", x: "66%", y: "8%", w: "clamp(60px,7vw,110px)", d: 0.4, r: 8 },
  { id: "almendra", x: "24%", y: "8%", w: "clamp(40px,4vw,70px)", d: 0.3, r: -20 },
  { id: "remolacha", x: "90%", y: "80%", w: "clamp(60px,6vw,100px)", d: 1, r: -8 },
];

// Portada: titular gigante con split text; las tres botellas reales al frente se inclinan con el mouse
// (3D) y los ingredientes flotan alrededor. Al bajar, todo se separa como si abrieras la escena.
export function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const reduce = prefersReducedMotion();
    const split = SplitText.create(".hero-line", { type: "chars", mask: "chars" });
    // la máscara mide solo el alto de la línea (muy apretada): se abre hacia arriba para no recortar tildes ni la ñ
    gsap.set(split.masks, { paddingTop: "0.28em", marginTop: "-0.28em" });
    const tl = gsap.timeline({ delay: 0.15, defaults: { ease: "expo.out" } });
    tl.from(split.chars, { yPercent: 120, rotate: 8, stagger: 0.022, duration: reduce ? 0 : 1.3 })
      .from(".hero-trio", { yPercent: 30, scale: 0.85, opacity: 0, duration: reduce ? 0 : 1.6 }, 0.2)
      .from(".floater", { scale: 0, rotate: -90, opacity: 0, stagger: 0.07, duration: reduce ? 0 : 1.4, ease: "back.out(1.7)" }, 0.5)
      .from(".hero-foot > :not(.hero-trio-wrap)", { y: 30, opacity: 0, stagger: 0.08, duration: reduce ? 0 : 1 }, 0.7);
    if (reduce) return;

    // Profundidad con el mouse
    const items = gsap.utils.toArray<HTMLElement>(".floater").map((el) => ({
      d: Number(el.dataset.depth),
      x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
      y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
    }));
    const tilt = { rx: gsap.quickTo(".hero-trio", "rotationX", { duration: 1, ease: "power3" }), ry: gsap.quickTo(".hero-trio", "rotationY", { duration: 1, ease: "power3" }) };
    let visible = true;
    const move = (e: PointerEvent) => {
      if (!visible) return;
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      items.forEach((it) => { it.x(nx * -70 * it.d); it.y(ny * -50 * it.d); });
      tilt.ry(nx * 18); tilt.rx(ny * -12);
    };
    addEventListener("pointermove", move);

    // Escena que se mueve con el scroll
    const st = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 1 } });
    st.to(".hero-line-1", { xPercent: -18 }, 0)
      .to(".hero-line-2", { xPercent: 14 }, 0)
      .to(".hero-trio-wrap", { yPercent: 18, scale: 0.86 }, 0);
    const bob: gsap.core.Tween[] = [];
    gsap.utils.toArray<HTMLElement>(".floater-in").forEach((f, i) => {
      const d = Number((f.parentElement as HTMLElement).dataset.depth);
      st.to(f, { yPercent: -160 * d, xPercent: (i % 2 ? 1 : -1) * 60 * d, rotate: (i % 2 ? 1 : -1) * 120 * d }, 0);
      bob.push(gsap.to(f, { y: "+=16", duration: 2.2 + d, repeat: -1, yoyo: true, ease: "sine.inOut" }));
    });
    // Fuera de pantalla, el hero deja de animar (flotación y seguimiento del mouse).
    ScrollTrigger.create({ trigger: root.current, start: "top bottom", end: "bottom top", onToggle: (s) => {
      visible = s.isActive;
      bob.forEach((t) => (visible ? t.resume() : t.pause()));
    } });
    return () => removeEventListener("pointermove", move);
  }, { scope: root });

  return (
    <section ref={root} data-mood="hero" aria-labelledby="hero-title" className="relative flex min-h-[100svh] flex-col overflow-hidden pb-10 pt-28">
      {FLOATERS.map((f) => (
        <div key={f.id} className="floater pointer-events-none absolute z-20 max-sm:z-0 max-sm:opacity-80" data-depth={f.d} style={{ left: f.x, top: f.y, width: f.w }}>
          <img src={ingImg(f.id)} alt="" aria-hidden="true" className="floater-in h-auto w-full drop-shadow-[0_24px_28px_rgba(0,0,0,.45)]" style={{ rotate: `${f.r}deg` }} />
        </div>
      ))}

      <h1 id="hero-title" className="relative z-10 mx-auto w-full max-w-[96rem] px-4 text-center font-display font-extrabold uppercase leading-[.8]">
        <span className="hero-line hero-line-1 block text-[clamp(3.1rem,12vw,12rem)]">Lo saludable,</span>
        <span className="hero-line hero-line-2 block whitespace-nowrap pt-[.14em] text-[clamp(2.2rem,7.4vw,7.6rem)]">
          <span className="text-lime">fácil</span> <span className="text-outline">y acompañado.</span>
        </span>
      </h1>

      {/* Debajo del titular, sin taparlo: texto | botellas | cifras (en móvil, las botellas primero) */}
      <div className="hero-foot relative z-30 mx-auto mt-6 grid w-full max-w-7xl flex-1 items-end gap-8 px-6 lg:grid-cols-[1fr_auto_1fr]">
        <div className="hero-trio-wrap pointer-events-none flex justify-center self-stretch [perspective:1200px] max-lg:order-first lg:col-start-2 lg:row-start-1">
          <img src={`${BASE}/img/trio.webp`} alt="Los tres jugos JDTOX: Blanco, Verde y Rojo" width={1702} height={1653} fetchPriority="high"
            className="hero-trio mt-auto h-[min(50vh,560px)] w-auto drop-shadow-[0_50px_60px_rgba(0,0,0,.55)] max-lg:h-[min(34vh,360px)]" />
        </div>
        <div className="flex max-w-sm flex-col gap-5 lg:col-start-1 lg:row-start-1 lg:max-w-[19rem]">
          <p className="text-lg leading-relaxed text-fg/90">Recetas únicas cada mes, rutinas a tu nivel y mentoría por videollamada. Desde Miami, en tu idioma, para cualquier país.</p>
          <div className="flex flex-wrap gap-3">
            <Magnetic><button type="button" onClick={() => scrollToId("planes")} className="btn-primary">Quiero mi mentoría</button></Magnetic>
            <Magnetic><button type="button" onClick={() => scrollToId("jugos")} className="btn-ghost">Ver los jugos</button></Magnetic>
          </div>
        </div>
        <dl className="grid grid-cols-[repeat(3,auto)] gap-4 text-right sm:gap-6 lg:col-start-3 lg:row-start-1 lg:justify-self-end max-lg:text-left">
          <div><dt className="text-xs uppercase tracking-wider text-muted">Seguidores</dt><dd className="font-display text-[1.7rem] font-extrabold sm:text-4xl"><Odometer value={122000} /></dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted">Recomiendan</dt><dd className="font-display text-[1.7rem] font-extrabold sm:text-4xl"><Odometer value={96} format={(n) => `${n} %`} /></dd></div>
          <div><dt className="text-xs uppercase tracking-wider text-muted">Desde</dt><dd className="font-display text-[1.7rem] font-extrabold sm:text-4xl"><Odometer value={2017} format={String} /></dd></div>
        </dl>
      </div>
    </section>
  );
}
