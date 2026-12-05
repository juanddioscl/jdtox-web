/* eslint-disable @next/next/no-img-element */
"use client";
import { useRef } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import Link from "next/link";
import { BASE, FAQ, JUICES } from "@/lib/data";
import { useCart } from "./Cart";
import { Magnetic } from "./Magnetic";
import { scrollToId } from "./SmoothScroll";

// Encabezado flotante tipo cápsula de vidrio. El carrito abre el registro con el plan elegido.
export function Header() {
  const { pick, cartRef, setOpen } = useCart();
  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-white/15 bg-[#120c16]/55 py-2 pl-5 pr-2 backdrop-blur-xl">
        <a href="#contenido" aria-label="JDTOX, inicio" className="shrink-0"><img src={`${BASE}/img/logo.png`} alt="JDTOX" width={110} height={49} className="h-9 w-auto" /></a>
        <nav aria-label="Principal" className="hidden items-center gap-8 font-display text-lg font-semibold md:flex">
          <a href="#jugos" className="nav-link">Jugos</a>
          <a href="#planes" className="nav-link">Mentorías</a>
          <a href="#preguntas" className="nav-link">Preguntas</a>
        </nav>
        <button
          ref={cartRef} type="button"
          onClick={() => (pick ? setOpen(true) : scrollToId("planes"))}
          className="flex items-center gap-2 rounded-full px-4 py-2.5 font-display text-base font-extrabold transition-colors"
          style={{ background: pick?.plan.accent ?? "#B8F15A", color: pick?.plan.accentInk ?? "#120C16" }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
          <span>{pick ? `Tu plan: ${pick.plan.short}` : "Únete al club"}</span>
        </button>
      </div>
    </header>
  );
}

// Cierre: una frase grande, preguntas frecuentes compactas y la última invitación.
export function Closing() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const split = SplitText.create(".close-title", { type: "words,chars", mask: "chars" });
    gsap.from(split.chars, { yPercent: 110, stagger: 0.02, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".close-title", start: "top 80%" } });
    gsap.from(".close-bottle", { yPercent: 40, rotate: (i) => (i - 1) * 20, opacity: 0, stagger: 0.1, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: ".close-title", start: "top 70%" } });
  }, { scope: root });

  return (
    <section ref={root} id="preguntas" data-mood="cierre" aria-labelledby="faq-title" className="relative px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-10">
          <p className="close-title max-w-[12ch] font-display text-[clamp(3.5rem,10vw,8.5rem)] font-extrabold uppercase leading-[.85]">
            Nunca empiezas <span className="text-lime">solo.</span>
          </p>
          <div className="flex items-end gap-3" aria-hidden="true">
            {JUICES.map((j) => <img key={j.id} src={j.bottle} alt="" width={80} height={200} loading="lazy" className="close-bottle h-40 w-auto drop-shadow-[0_24px_30px_rgba(0,0,0,.45)] sm:h-52" />)}
          </div>
        </div>

        <div className="mt-20 grid gap-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
          <div className="flex flex-col items-start gap-6">
            <h2 id="faq-title" className="font-display text-5xl font-extrabold uppercase leading-[.9]">Preguntas frecuentes</h2>
            <p className="max-w-[36ch] text-lg leading-relaxed text-muted">¿Te queda una duda? Escríbenos a <a href="mailto:jdtoxoficial@gmail.com" className="underline">jdtoxoficial@gmail.com</a>.</p>
            <Magnetic><button type="button" onClick={() => scrollToId("planes")} className="btn-primary">Quiero mi mentoría</button></Magnetic>
          </div>
          <div className="border-t border-white/20">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-white/20 py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 font-display text-2xl font-bold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/10 transition-[rotate,background-color] duration-500 group-open:rotate-[135deg] group-open:bg-lime group-open:text-ink">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                  </span>
                </summary>
                <p className="mt-3 max-w-[62ch] text-lg leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-white/15 bg-ink/70 backdrop-blur">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-14 md:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-3">
          <img src={`${BASE}/img/logo.png`} alt="JDTOX" width={150} height={67} className="h-14 w-auto self-start" />
          <p className="max-w-[52ch] text-sm leading-relaxed text-muted">Contenido educativo sobre hábitos, alimentación y ejercicio. No sustituye el consejo, diagnóstico ni tratamiento médico. Las personas de las ilustraciones no son clientes reales.</p>
          <p className="text-sm text-muted">Miami · desde 2017 · <a href="mailto:jdtoxoficial@gmail.com" className="underline">jdtoxoficial@gmail.com</a></p>
        </div>
        <nav aria-label="Legal" className="flex flex-col gap-2 text-sm md:items-end">
          <Link href="/privacidad" className="nav-link">Política de privacidad</Link>
          <Link href="/terminos" className="nav-link">Términos y condiciones</Link>
          <span className="text-muted">© 2026 JDTOX</span>
        </nav>
      </div>
    </footer>
  );
}
