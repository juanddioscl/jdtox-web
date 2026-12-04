/* eslint-disable @next/next/no-img-element */
"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { ingImg, type Juice, type IngredientId } from "@/lib/data";
import { Odometer } from "./Odometer";
import { setScrollLocked } from "./SmoothScroll";
import { layoutStage } from "@/lib/stage";
import { WaterFlow } from "./WaterFlow";

const TABS = [
  { id: "lleva", label: "Lo que lleva" },
  { id: "porque", label: "Por qué" },
  { id: "prep", label: "Preparación" },
  { id: "etiqueta", label: "Etiqueta" },
] as const;
type Tab = (typeof TABS)[number]["id"];

// Detalle de un jugo, en UNA sola escena sin scroll: ~2 s de vista previa (la botella real aparece,
// gira y la recorre un brillo) y estalla: los ingredientes salen disparados y quedan alrededor.
// A un lado, la ficha: macros siempre a la vista y pestañas con ingredientes, por qué, preparación y etiqueta.
export function JuiceDetail({ juice: j, onClose }: { juice: Juice; onClose: () => void }) {
  const n = j.ingredients.length;
  const dlg = useRef<HTMLDialogElement>(null);
  const [tip, setTip] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("lleva");
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const d = dlg.current!;
    d.showModal();
    setScrollLocked(true);
    // Reparte botella e ingredientes según el espacio real del escenario (y al cambiar el tamaño de la ventana)
    const stage = d.querySelector<HTMLElement>(".dt-stage")!;
    const place = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      const { iw, H, pts } = layoutStage(w, h, n);
      stage.querySelector<HTMLElement>(".dt-bottle img")!.style.height = `${H}px`;
      stage.querySelectorAll<HTMLElement>(".dt-ing").forEach((el, i) => {
        const { x, y } = pts[i];
        // se ubica por la esquina (no con translate -50 %: GSAP lo absorbe al animar x/y y la fruta queda corrida)
        Object.assign(el.style, { width: `${iw}px`, left: `${w / 2 + x - iw / 2}px`, top: `${h / 2 + y - iw / 2}px` });
        // el globo de info se abre hacia el centro del escenario
        el.dataset.side = x > w * 0.12 ? "r" : x < -w * 0.12 ? "l" : "c";
        el.dataset.v = y < 0 ? "d" : "u";
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(stage);

    const reduce = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const bottle = d.querySelector<HTMLElement>(".dt-bottle")!;
      const b = bottle.getBoundingClientRect();
      const bx = b.left + b.width / 2, by = b.top + b.height / 2;
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      if (reduce) { tl.set(".dt-reveal", { opacity: 1 }); return; }
      tl.set(".dt-reveal", { opacity: 0, y: 30 })
        .set(".dt-ing", { opacity: 0 })
        .set(".dt-wave", { scale: 0, opacity: 0.9 })
        // Fase 1 (≈2 s): la botella sola, al centro de la pantalla, se presenta.
        .fromTo(bottle, { x: innerWidth / 2 - bx, y: innerHeight / 2 - by, scale: 0.4, rotate: -14, opacity: 0 }, { scale: 1.06, rotate: 0, opacity: 1, duration: 0.9 })
        .fromTo(".dt-shine", { backgroundPosition: "150% 0" }, { backgroundPosition: "-60% 0", duration: 0.8, ease: "power2.inOut" }, 0.5)
        .to(bottle, { rotate: 7, duration: 0.3, ease: "sine.inOut", yoyo: true, repeat: 1 }, 0.9)
        .to(bottle, { scale: 1.12, duration: 0.35, ease: "power2.in" }, 1.55)
        // Fase 2: ¡pop! una onda sale de la botella y los ingredientes se desprenden.
        .to(".dt-wave", { scale: 4, opacity: 0, duration: 1.1, ease: "expo.out" }, 1.9)
        .set(".dt-wave", { scale: 0 }) // ya invisible: que no deje contenido de más fuera de la pantalla
        .to(bottle, { x: 0, y: 0, scale: 1, duration: 1, ease: "expo.inOut" }, 1.9)
        .fromTo(".dt-ing", {
          opacity: 0, scale: 0.15, rotate: () => gsap.utils.random(-260, 260),
          x: (_, el: HTMLElement) => { const r = el.getBoundingClientRect(); return bx - (r.left + r.width / 2); },
          y: (_, el: HTMLElement) => { const r = el.getBoundingClientRect(); return by - (r.top + r.height / 2); },
        }, { opacity: 1, scale: 1, rotate: 0, x: 0, y: 0, duration: 1.2, ease: "back.out(1.5)", stagger: 0.05 }, 2)
        .to(".dt-reveal", { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, clearProps: "transform" }, 2.3);
      gsap.to(".dt-ing-art", { y: "+=10", rotate: "+=7", duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.3, from: "random" }, delay: 3.2 });
    }, d);
    return () => { ro.disconnect(); ctx.revert(); setScrollLocked(false); };
  }, [n]);

  // Pestañas accesibles: flechas izquierda/derecha, Inicio y Fin
  const onTabKey = (e: KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const next = TABS[(k + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`dt-tab-${next}`)?.focus();
  };

  return (
    <dialog
      ref={dlg}
      onClose={onClose}
      onCancel={onClose}
      aria-labelledby="dt-title"
      data-lenis-prevent
      data-water={j.deep}
      data-flow
      className="juice-detail m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 p-0"
      style={{ color: j.ink, background: `radial-gradient(110% 80% at 30% 40%, ${j.light} 0%, ${j.color} 45%, ${j.deep} 100%)` }}
    >
      <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-[8%] overflow-hidden opacity-20">
        <p className="marquee font-display text-[24vw] font-extrabold uppercase leading-none text-outline" style={{ ["--speed" as string]: "50s" }}>
          <span className="pr-[6vw]">{j.name} ·&nbsp;</span><span className="pr-[6vw]">{j.name} ·&nbsp;</span>
        </p>
      </div>
      {/* el cursor mueve agua que fluye por detrás de todo */}
      <WaterFlow tint={j.light} />

      <button type="button" onClick={() => dlg.current?.close()} className="dt-reveal fixed right-4 top-4 z-10 grid h-12 w-12 place-items-center rounded-full transition-[rotate] hover:rotate-90 sm:right-6 sm:top-6 short:right-3 short:top-3 short:h-10 short:w-10" style={{ backgroundColor: j.ink, color: j.color }} aria-label="Cerrar">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>

      <div className="dt-grid relative px-4 pb-4 pt-4 short:py-3 roomy:px-8 roomy:pb-6 roomy:pt-6 lg:px-12 lg:pb-8">
        <header className="[grid-area:head] pr-16">
          <h2 id="dt-title" className="dt-reveal font-display text-[clamp(2.3rem,min(6.5vw,9vh),5.5rem)] font-extrabold uppercase leading-[.9]">{j.name}</h2>
          <p className="dt-reveal mt-1 text-xs font-semibold opacity-85 short:hidden roomy:text-sm lg:text-base"><span className="[@media(pointer:coarse)]:hidden">Pasa el cursor por cada ingrediente para ver qué aporta.</span><span className="hidden [@media(pointer:coarse)]:inline">Toca cada ingrediente para ver qué aporta.</span></p>
        </header>

        {/* Ilustración: la botella y los ingredientes se reparten todo el escenario (ver layoutStage) */}
        <div className="dt-stage relative [grid-area:stage]">
          <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden="true">
            <span className="dt-wave aspect-square w-[min(60%,60vh)] rounded-full border-[6px] border-white/80" />
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="dt-bottle relative">
              <img src={j.bottle} alt={`Botella de ${j.name}`} width={670} height={1652} className="h-[40vh] w-auto max-w-none drop-shadow-[0_40px_40px_rgba(0,0,0,.35)]" />
              {/* brillo recortado con la silueta de la botella */}
              <span aria-hidden="true" className="dt-shine shine absolute inset-0" style={{ maskImage: `url(${j.bottle})`, WebkitMaskImage: `url(${j.bottle})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" }} />
            </div>
          </div>
          {j.ingredients.map((ing, i) => (
            <div key={ing.id} className="dt-ing group absolute w-20" style={{ zIndex: tip === i ? 5 : 1 }}>
              <button
                type="button"
                className="block w-full"
                aria-describedby={`tip-${ing.id}`}
                onPointerEnter={() => setTip(i)} onPointerLeave={() => setTip(null)}
                onFocus={() => setTip(i)} onBlur={() => setTip(null)}
                onClick={() => setTip(tip === i ? null : i)}
              >
                <img src={ingImg(ing.id)} alt="" className="dt-ing-art aspect-square h-auto w-full object-contain drop-shadow-[0_18px_18px_rgba(0,0,0,.35)] transition-[scale] duration-500 hover:scale-115" />
                <span className="sr-only">{ing.name}</span>
              </button>
              <div
                id={`tip-${ing.id}`} role="tooltip"
                className={`pointer-events-none absolute w-60 max-w-[70vw] rounded-3xl border border-white/30 bg-[#120C16]/85 p-4 text-left text-[#FFF4E4] shadow-[0_18px_40px_rgba(0,0,0,.35)] backdrop-blur-md transition-[opacity,translate] duration-300 group-data-[side=c]:left-1/2 group-data-[side=c]:-translate-x-1/2 group-data-[side=l]:left-0 group-data-[side=r]:right-0 group-data-[v=d]:top-full group-data-[v=u]:bottom-full ${tip === i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
              >
                <strong className="font-display text-xl uppercase">{ing.name}</strong>
                <span className="block text-xs text-[#E6D9E9]">{ing.amount}</span>
                <span className="mt-1 block text-sm leading-snug">{ing.benefit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Ficha: macros siempre a la vista + pestañas */}
        <div className="dt-reveal flex min-h-0 flex-col justify-center gap-3 [grid-area:info] roomy:gap-4 big:gap-5">
          <dl className="grid grid-cols-[1fr_.85fr_1.3fr_.85fr] gap-2 short:pr-12 roomy:gap-3" aria-label="Macronutrientes por vaso de 12 oz">
            {j.macros.map((m) => (
              <div key={m.label} className="rounded-2xl border border-current/20 bg-white/15 px-2 py-2 backdrop-blur-sm roomy:rounded-3xl roomy:px-4 roomy:py-3 big:py-4">
                <dt className="truncate text-[11px] font-semibold opacity-80 roomy:text-sm">{m.label}</dt>
                <dd className="flex items-baseline gap-0.5 font-display font-extrabold">
                  <Odometer value={m.value} format={String} className="text-[1.7rem] leading-none roomy:text-4xl big:text-5xl" />
                  <span className="text-xs leading-normal roomy:text-lg">{m.unit}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div role="tablist" aria-label={`Ficha del ${j.name}`} className="grid grid-cols-4 gap-1.5 rounded-full border border-current/20 bg-white/10 p-1 backdrop-blur-sm" onKeyDown={onTabKey}>
            {TABS.map((t) => (
              <button
                key={t.id} id={`dt-tab-${t.id}`} type="button" role="tab"
                aria-selected={tab === t.id} aria-controls="dt-panel" tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                className="rounded-full px-1 py-2 text-xs font-bold big:py-2.5 big:text-base transition-[background-color,color] duration-300 roomy:text-sm"
                style={tab === t.id ? { backgroundColor: j.ink, color: j.color } : undefined}
              >{t.label}</button>
            ))}
          </div>

          <div id="dt-panel" role="tabpanel" aria-labelledby={`dt-tab-${tab}`} tabIndex={0} className="dt-panel min-h-0 flex-1 overflow-y-auto overscroll-contain landscape:flex-[0_1_auto] landscape:min-h-[min(20rem,40vh)]">
            {tab === "lleva" && <RevealList items={j.ingredients.map((x) => ({ id: x.id, name: x.name, amount: x.amount }))} ink={j.ink} />}

            {tab === "porque" && (
              <div>
                <ul className="flex flex-col gap-1.5 text-sm leading-snug roomy:gap-3 roomy:text-lg">
                  {j.why.map((w) => (
                    <li key={w} className="flex gap-3">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="mt-px size-[18px] shrink-0 roomy:mt-0.5 roomy:size-[22px]" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                      {w}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 max-w-[60ch] text-[13px] leading-normal opacity-90 roomy:text-base roomy:leading-relaxed">
                  Por qué suma a tu salud: más frutas y verduras en el día suman fibra, vitaminas y minerales a tu alimentación. Un jugo no hace milagros; acompañado de movimiento y constancia, sí suma.
                </p>
              </div>
            )}

            {tab === "prep" && (
              <ol className="flex flex-col gap-2 text-base roomy:gap-3 roomy:text-lg">
                {j.prep.map((p, i) => <li key={p} className="flex gap-3"><span className="font-display font-extrabold">{i + 1}.</span>{p}</li>)}
              </ol>
            )}

            {tab === "etiqueta" && (
              <div className="flip h-full min-h-[9.5rem] overflow-hidden rounded-[24px] landscape:h-[clamp(11rem,38vh,26rem)]" data-flipped={flipped}>
                <button type="button" onClick={() => setFlipped(!flipped)} aria-pressed={flipped} className="flip-inner block h-full w-full max-w-[34rem] text-left" data-cursor="Girar">
                  <span className="flip-face flex items-center justify-center gap-4 overflow-hidden rounded-[24px] border border-white/30 bg-white/20 p-3 backdrop-blur-sm">
                    <img src={j.comp} alt={`${j.name} de JDTOX con sus ingredientes`} className="h-full w-auto min-w-0 object-contain" />
                    <span className="max-w-[9rem] text-sm font-semibold opacity-90">Toca para girar y ver la etiqueta.</span>
                  </span>
                  <span className="flip-face flip-back flex flex-col rounded-[24px] bg-[#FFF8EE] p-3 text-[#120C16] roomy:p-4 big:p-5">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3 border-b-4 border-[#120C16] pb-1 big:border-b-8">
                      <strong className="font-display text-base font-extrabold uppercase leading-none roomy:text-xl big:text-2xl">Información nutricional</strong>
                      <span className="text-[11px] roomy:text-[13px] big:text-sm">1 vaso de 12 oz · sin colar</span>
                    </span>
                    <span className="grid grid-cols-2 gap-x-4">
                      {[...j.macros.map((m) => ({ label: m.label, value: `${m.value} ${m.unit}` })), ...j.extras].map((r) => (
                        <span key={r.label} className="flex justify-between gap-2 border-b border-[#120C16]/30 py-px text-[11px] roomy:py-0.5 roomy:text-[13px] big:py-1 big:text-sm"><span className="truncate">{r.label}</span><strong className="tabular-nums">{r.value}</strong></span>
                      ))}
                    </span>
                    <span className="mt-auto pt-1 text-[10px] leading-snug roomy:text-xs">Valores aproximados con datos de referencia del USDA. %VD sobre una dieta de 2.000 calorías.{j.id === "blanco" ? " *El sodio varía según la marca de leche de almendras." : ""}</span>
                  </span>
                </button>
              </div>
            )}
          </div>

          <p className="text-[11px] leading-snug opacity-85 roomy:text-xs">
            Contenido educativo; no sustituye el consejo médico. Revisa alergias e intolerancias antes de consumir cualquier ingrediente.
          </p>
        </div>
      </div>
    </dialog>
  );
}

// Lista de ingredientes escrita en texto; al pasar el cursor por un nombre, su foto se revela junto al puntero.
function RevealList({ items, ink }: { items: { id: IngredientId; name: string; amount: string }[]; ink: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<IngredientId | null>(null);
  useEffect(() => {
    if (!box.current || !matchMedia("(pointer: fine)").matches) return;
    const el = box.current;
    const x = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
    const y = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });
    const r = gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3" });
    let px = 0;
    const move = (e: PointerEvent) => { x(e.clientX + 28); y(e.clientY - 90); r(gsap.utils.clamp(-14, 14, (e.clientX - px) * 0.8)); px = e.clientX; };
    addEventListener("pointermove", move);
    return () => removeEventListener("pointermove", move);
  }, []);
  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 roomy:gap-x-8" onPointerLeave={() => setHover(null)}>
        {items.map((it) => (
          <li key={it.id} onPointerEnter={() => setHover(it.id)} className="group flex flex-wrap items-baseline justify-between gap-x-2 border-b py-1.5 roomy:py-2.5 big:py-3.5" style={{ borderColor: `${ink}33` }}>
            <span className="font-display text-base font-semibold uppercase tracking-wide transition-[letter-spacing] duration-500 group-hover:tracking-[.08em] roomy:text-xl big:text-2xl">{it.name}</span>
            <span className="text-xs font-semibold opacity-80 roomy:text-sm">{it.amount}</span>
          </li>
        ))}
      </ul>
      <div ref={box} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-20 hidden aspect-square w-40 [@media(pointer:fine)]:block">
        {items.map((it) => (
          <div key={it.id} className="reveal-img absolute inset-0" data-on={hover === it.id}>
            <img src={ingImg(it.id)} alt="" className="h-full w-full object-contain drop-shadow-[0_16px_18px_rgba(0,0,0,.35)]" />
          </div>
        ))}
      </div>
    </>
  );
}
