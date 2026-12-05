/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef, useState } from "react";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { BILLING_LABEL, JUICES, PLANS, PRICES_ARE_EXAMPLES, TODAY_IMAGE, type Billing } from "@/lib/data";
import { Odometer } from "./Odometer";
import { Magnetic } from "./Magnetic";
import { useCart } from "./Cart";
import { setMood } from "./LiquidBackground";

const PERIOD: Record<Billing, string> = { mensual: "/ mes", trimestral: "/ mes · pago trimestral", anual: "/ mes · pago anual" };
const juiceOf = (id: string) => JUICES.find((j) => j.id === id)!;

// Mentorías: eliges un plan y todo cambia con él (color del fondo, imagen, precio).
// · La imagen nueva se revela en círculo; un comparador "Hoy / Con tu plan" se arrastra.
// · La tarjeta gira en 3D y muestra tu mes semana a semana, de la mano de los jugos.
// · "Elegir" lanza el fly to cart y abre el registro con ese plan.
export function Plans() {
  const [billing, setBilling] = useState<Billing>("mensual");
  const [sel, setSel] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [cmp, setCmp] = useState(50);
  const [prevSel, setPrevSel] = useState(1);
  const root = useRef<HTMLElement>(null);
  const prev = useRef(1);
  const p = PLANS[sel];
  const { choose, pick } = useCart();

  useGSAP(() => {
    const reduce = prefersReducedMotion();
    const split = SplitText.create(".plans-title", { type: "words,chars", mask: "chars" });
    gsap.from(split.chars, { yPercent: 115, stagger: 0.018, duration: reduce ? 0 : 1.1, ease: "expo.out", scrollTrigger: { trigger: ".plans-title", start: "top 82%" } });
    gsap.from(".plan-row", { x: -60, opacity: 0, stagger: 0.1, duration: reduce ? 0 : 1, ease: "expo.out", scrollTrigger: { trigger: ".plan-row", start: "top 92%" } });
    gsap.from(".plan-stage", { y: 80, rotateX: -10, opacity: 0, duration: reduce ? 0 : 1.3, ease: "expo.out", scrollTrigger: { trigger: ".plan-stage", start: "top 85%" } });
    // pista: el comparador se desliza solo la primera vez que lo ves
    if (!reduce) {
      const o = { v: 88 };
      gsap.to(o, { v: 50, duration: 1.6, ease: "expo.inOut", delay: 0.4, onUpdate: () => setCmp(o.v), scrollTrigger: { trigger: ".plan-media", start: "top 70%" } });
    }
  }, { scope: root });

  // Al cambiar de plan: la imagen nueva se abre en círculo y el fondo toma la paleta del plan.
  useGSAP(() => {
    if (prev.current === sel) return;
    prev.current = sel;
    setMood(p.id);
    if (prefersReducedMotion()) return;
    gsap.fromTo(`.plan-img-${p.id}`, { clipPath: "circle(0% at 50% 55%)" }, { clipPath: "circle(120% at 50% 55%)", duration: 1.2, ease: "expo.inOut" });
    gsap.fromTo(".stage-swap", { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.8, ease: "expo.out" });
  }, { scope: root, dependencies: [sel] });

  const select = (i: number) => { if (i === sel) return; setPrevSel(sel); setSel(i); setFlipped(false); };
  const onChoose = (e: React.MouseEvent<HTMLButtonElement>) => choose(p, billing, e.currentTarget);

  return (
    <section ref={root} id="planes" data-mood={p.id} aria-labelledby="planes-title" className="relative px-5 py-28 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="font-display text-lg font-bold uppercase tracking-[.2em] text-muted">Mentorías JDTOX</p>
            <h2 id="planes-title" className="plans-title mt-2 max-w-[14ch] font-display text-[clamp(3.2rem,8.5vw,8rem)] font-extrabold uppercase leading-[.84]">
              Elige en quién te <span style={{ color: p.accent }} className="transition-colors duration-700">conviertes</span>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-2">
            <div role="radiogroup" aria-label="Forma de pago" className="flex flex-wrap gap-1 rounded-full border border-white/20 bg-white/[.07] p-1.5 backdrop-blur-md">
              {(Object.keys(BILLING_LABEL) as Billing[]).map((b) => (
                <button key={b} type="button" role="radio" aria-checked={billing === b} onClick={() => setBilling(b)}
                  className="rounded-full px-4 py-2.5 font-display text-lg font-bold transition-colors duration-300"
                  style={billing === b ? { background: p.accent, color: p.accentInk } : undefined}>
                  {BILLING_LABEL[b]}
                </button>
              ))}
            </div>
            {PRICES_ARE_EXAMPLES && <p className="text-sm text-muted">Precios de ejemplo: los finales se publican al definirlos.</p>}
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.6fr)]">
          {/* Selector de plan */}
          <div role="radiogroup" aria-label="Plan" className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {PLANS.map((x, i) => {
              const on = i === sel;
              return (
                <button key={x.id} type="button" role="radio" aria-checked={on} onClick={() => select(i)}
                  className="plan-row group relative flex min-w-[17rem] flex-1 snap-start flex-col gap-1 overflow-hidden rounded-[28px] border p-5 text-left transition-[background-color,border-color,color,translate] duration-500 hover:-translate-y-0.5 lg:min-w-0 lg:flex-none"
                  style={on ? { background: x.accent, color: x.accentInk, borderColor: x.accent } : { borderColor: "rgb(255 255 255 / .2)", background: "rgb(255 255 255 / .05)" }}>
                  <span className="flex items-center justify-between gap-4 font-display text-lg font-bold uppercase tracking-widest opacity-80">
                    <span>0{i + 1} · {x.kind}</span>
                    {x.featured && <span className="rounded-full border border-current px-2 py-0.5 text-xs tracking-wider">Recomendado</span>}
                  </span>
                  <span className="flex items-end justify-between gap-4">
                    <span className="font-display text-4xl font-extrabold uppercase leading-none">{x.short}</span>
                    <span className="font-display text-4xl font-extrabold leading-none"><Odometer value={x.monthly[billing]} format={(n) => `$${n}`} /></span>
                  </span>
                  <span className={`text-sm leading-snug transition-opacity duration-500 ${on ? "opacity-90" : "opacity-70"}`}>{x.forWho}</span>
                </button>
              );
            })}
            <p className="hidden pt-2 text-base text-muted lg:block">Miembros fundadores: [TU OFERTA] para los primeros [N] lugares, mientras sigan activos.</p>
          </div>

          {/* Escenario del plan: tarjeta que gira en 3D */}
          <article className="plan-stage flip" data-flipped={flipped} aria-labelledby="plan-name">
            <div className="flip-inner">
              <div className="flip-face flex flex-col overflow-hidden rounded-[32px] border border-white/15 bg-[#120c16]/70 backdrop-blur-md" aria-hidden={flipped}>
                {/* Comparador Hoy / Con tu plan */}
                <div className="plan-media relative aspect-[16/10] w-full overflow-hidden" data-cursor="Arrastra">
                  {PLANS.map((x, i) => (
                    <img key={x.id} src={x.image} alt={i === sel ? `Ilustración: ${x.become.title.toLowerCase()} con el ${x.name}` : ""} width={1264} height={848} loading="lazy"
                      className={`plan-img-${x.id} absolute inset-0 h-full w-full object-cover`} style={{ zIndex: i === sel ? 2 : i === prevSel ? 1 : 0 }} />
                  ))}
                  <img src={TODAY_IMAGE} alt="" aria-hidden="true" width={1264} height={848} loading="lazy"
                    className="absolute inset-0 z-[3] h-full w-full object-cover grayscale-[.6]" style={{ clipPath: `inset(0 ${100 - cmp}% 0 0)` }} />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 z-[4] w-0.5 bg-white" style={{ left: `${cmp}%` }}>
                    <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#120C16] shadow-[0_10px_30px_rgba(0,0,0,.4)]">
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l-5 6 5 6M15 6l5 6-5 6" /></svg>
                    </span>
                  </div>
                  <span className="pointer-events-none absolute left-4 top-4 z-[5] rounded-full bg-[#120C16]/75 px-3 py-1.5 font-display text-base font-bold uppercase tracking-wider backdrop-blur">Hoy</span>
                  <span className="pointer-events-none absolute right-4 top-4 z-[5] rounded-full px-3 py-1.5 font-display text-base font-bold uppercase tracking-wider" style={{ background: p.accent, color: p.accentInk }}>Con {p.short}</span>
                  {/* los jugos que acompañan este plan */}
                  <div aria-hidden="true" className="pointer-events-none absolute bottom-3 right-4 z-[5] flex items-end gap-1">
                    {[...new Set(p.journey.map((w) => w.juice))].map((id) => <img key={id} src={juiceOf(id).bottle} alt="" className="stage-swap h-20 w-auto drop-shadow-[0_12px_14px_rgba(0,0,0,.5)] sm:h-24" />)}
                  </div>
                  <input type="range" min={0} max={100} value={Math.round(cmp)} onChange={(e) => setCmp(Number(e.target.value))}
                    aria-label="Comparar: hoy frente a con tu plan" className="absolute inset-0 z-[6] h-full w-full cursor-ew-resize opacity-0" />
                </div>

                <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="flex flex-col gap-4">
                    <h3 id="plan-name" className="stage-swap font-display text-5xl font-extrabold uppercase leading-[.9]">{p.name}</h3>
                    <p className="stage-swap text-lg text-muted">{p.become.title}.</p>
                    <ul className="stage-swap grid gap-2 sm:grid-cols-2">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2.5 leading-snug">
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: p.accent, color: p.accentInk }}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                          </span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-col items-start gap-4 md:items-end md:text-right">
                    <p className="font-display font-extrabold leading-none">
                      <Odometer value={p.monthly[billing]} format={(n) => `$${n}`} className="text-7xl" />
                      <span className="mt-1 block text-sm font-semibold text-muted">USD {PERIOD[billing]}</span>
                    </p>
                    <Magnetic>
                      <button type="button" onClick={onChoose} tabIndex={flipped ? -1 : 0} className="btn-primary" style={{ background: p.accent, color: p.accentInk }}>
                        {pick?.plan.id === p.id ? "Plan elegido · Continuar" : `Elegir ${p.short}`}
                      </button>
                    </Magnetic>
                    <button type="button" onClick={() => setFlipped(true)} tabIndex={flipped ? -1 : 0} className="font-display text-lg font-bold underline decoration-2 underline-offset-4">
                      Tu mes con este plan
                    </button>
                  </div>
                </div>
                <p className="px-6 pb-5 text-xs text-muted sm:px-8">Ilustración, no son clientes reales. Lo que ganas depende de tu constancia; no es una promesa de resultados.</p>
              </div>

              {/* Reverso: el mes semana a semana, con el jugo que acompaña cada etapa */}
              <div className="flip-face flip-back flex flex-col gap-6 overflow-hidden rounded-[32px] p-6 sm:p-8" style={{ background: p.accent, color: p.accentInk }} aria-hidden={!flipped}>
                <div className="flex items-start justify-between gap-6">
                  <h3 className="font-display text-5xl font-extrabold uppercase leading-[.9]">Tu mes con {p.short}</h3>
                  <button type="button" onClick={() => setFlipped(false)} tabIndex={flipped ? 0 : -1} className="btn-dark shrink-0">Volver</button>
                </div>
                <ol className="grid flex-1 gap-3 sm:grid-cols-2">
                  {p.journey.map((w) => {
                    const jj = juiceOf(w.juice);
                    return (
                      <li key={w.week} className="flex gap-4 rounded-3xl bg-[#120C16]/10 p-4">
                        <img src={jj.bottle} alt="" width={40} height={100} className="h-24 w-auto shrink-0 drop-shadow-[0_10px_12px_rgba(0,0,0,.3)]" />
                        <div className="flex flex-col gap-1">
                          <span className="font-display text-sm font-bold uppercase tracking-widest opacity-75">{w.week} · {jj.name}</span>
                          <strong className="font-display text-2xl font-extrabold uppercase leading-none">{w.title}</strong>
                          <span className="text-base leading-snug opacity-90">{w.text}</span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <div>
                  <p className="font-display text-xl font-extrabold uppercase">En quién te conviertes</p>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {p.become.points.map((x) => <li key={x} className="rounded-full border border-current/40 px-3 py-1.5 text-sm font-semibold">{x}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        </div>
        <p className="mt-6 text-base text-muted lg:hidden">Miembros fundadores: [TU OFERTA] para los primeros [N] lugares, mientras sigan activos.</p>
      </div>
    </section>
  );
}

