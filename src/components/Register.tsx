/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BILLING_LABEL, PLANS, PRICES_ARE_EXAMPLES, type Billing } from "@/lib/data";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useCart } from "./Cart";
import { Odometer } from "./Odometer";
import { setScrollLocked } from "./SmoothScroll";

type Status = { kind: "idle" | "sending" | "ok" | "error"; msg?: string };

// Registro en un panel lateral: se abre al elegir un plan (después del fly to cart)
// o desde el carrito. Así no hay que bajar hasta el final de la página.
export function Register() {
  const { pick, open, setOpen } = useCart();
  const dlg = useRef<HTMLDialogElement>(null);
  const [plan, setPlan] = useState<string>("");
  const [pago, setPago] = useState<Billing>("mensual");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Al elegir un plan, el formulario se rellena con ese plan y forma de pago.
  const [seenPick, setSeenPick] = useState(pick);
  if (pick !== seenPick) {
    setSeenPick(pick);
    if (pick) { setPlan(pick.plan.id); setPago(pick.billing); }
  }

  useEffect(() => {
    const d = dlg.current!;
    if (open && !d.open) {
      d.showModal();
      setScrollLocked(true);
      if (!prefersReducedMotion()) {
        gsap.fromTo(d, { xPercent: 100 }, { xPercent: 0, duration: 0.8, ease: "expo.out" });
        gsap.from(d.querySelectorAll(".sh-in"), { y: 24, opacity: 0, stagger: 0.05, duration: 0.7, ease: "expo.out", delay: 0.2 });
      }
    }
  }, [open]);

  const close = () => {
    const d = dlg.current!;
    const end = () => { d.close(); };
    if (prefersReducedMotion()) end();
    else gsap.to(d, { xPercent: 100, duration: 0.5, ease: "expo.in", onComplete: end });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(f), acepto: f.get("acepto") === "on" };
    // La versión estática (GitHub Pages) no tiene servidor que reciba el formulario.
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT) return setStatus({ kind: "error", msg: "El registro en línea aún no está activo en esta versión de prueba del sitio." });
    setStatus({ kind: "sending" });
    setErrors({});
    try {
      const res = await fetch("/api/registro", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) return setStatus({ kind: "ok", msg: "¡Listo! Te escribimos para agendar tu llamada de bienvenida." });
      if (data.errors) { setErrors(data.errors); setStatus({ kind: "idle" }); return; }
      setStatus({ kind: "error", msg: data.error });
    } catch {
      setStatus({ kind: "error", msg: "Sin conexión. Revisa tu internet e intenta de nuevo." });
    }
  };

  const p = PLANS.find((x) => x.id === plan);
  const field = "w-full rounded-2xl border border-white/20 bg-white/[.06] px-4 py-3.5 text-lg text-fg placeholder:text-[#b9a9bd] focus:border-lime focus:bg-white/[.09] transition-colors";
  const err = (k: string) => errors[k] && <p id={`${k}-err`} className="mt-1.5 text-sm text-[#FFA3B9]">{errors[k]}</p>;
  const a11y = (k: string) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <dialog
      ref={dlg}
      onClose={() => { setOpen(false); setScrollLocked(false); }}
      onCancel={(e) => { e.preventDefault(); close(); }}
      aria-labelledby="reg-title"
      data-lenis-prevent
      className="sheet fixed inset-y-0 left-auto right-0 m-0 h-dvh max-h-none w-full max-w-[36rem] overflow-y-auto border-0 bg-plum p-0 text-fg shadow-[-30px_0_80px_rgba(0,0,0,.5)]"
    >
      <div className="flex min-h-full flex-col gap-7 px-6 py-8 sm:px-10">
        <div className="sh-in flex items-start justify-between gap-6">
          <h2 id="reg-title" className="font-display text-5xl font-extrabold uppercase leading-[.9]">Tu lugar en el club</h2>
          <button type="button" onClick={close} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/10 transition-colors hover:bg-white/20" aria-label="Cerrar registro">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {p && (
          <div className="sh-in flex items-center gap-4 overflow-hidden rounded-3xl p-3 pr-5" style={{ background: p.accent, color: p.accentInk }}>
            <img src={p.image} alt="" className="h-20 w-24 rounded-2xl object-cover" width={96} height={80} />
            <div className="min-w-0 flex-1">
              <p className="font-display text-2xl font-extrabold uppercase leading-none">{p.name}</p>
              <p className="text-sm opacity-85">{p.kind}</p>
            </div>
            <p className="text-right font-display font-extrabold leading-none">
              <Odometer value={p.monthly[pago]} format={(n) => `$${n}`} className="text-4xl" />
              <span className="block text-xs font-semibold">USD / mes</span>
            </p>
          </div>
        )}
        {p && PRICES_ARE_EXAMPLES && <p className="sh-in -mt-4 text-xs text-muted">Precio de ejemplo: el precio final se confirma antes de cobrar.</p>}

        <form onSubmit={submit} noValidate className="flex flex-col gap-5">
          <div className="sh-in grid gap-5 sm:grid-cols-2">
            <label className="flex flex-col gap-2 font-semibold">Plan
              <select name="plan" value={plan} onChange={(e) => setPlan(e.target.value)} required className={field} {...a11y("plan")}>
                <option value="" disabled>Elige un plan</option>
                {PLANS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>{err("plan")}
            </label>
            <label className="flex flex-col gap-2 font-semibold">Forma de pago
              <select name="pago" value={pago} onChange={(e) => setPago(e.target.value as Billing)} className={field} {...a11y("pago")}>
                {(Object.keys(BILLING_LABEL) as Billing[]).map((b) => <option key={b} value={b}>{BILLING_LABEL[b]}</option>)}
              </select>{err("pago")}
            </label>
          </div>
          <label className="sh-in flex flex-col gap-2 font-semibold">Nombre
            <input name="nombre" required autoComplete="name" className={field} {...a11y("nombre")} />{err("nombre")}
          </label>
          <label className="sh-in flex flex-col gap-2 font-semibold">Correo
            <input name="email" type="email" required autoComplete="email" className={field} {...a11y("email")} />{err("email")}
          </label>
          <label className="sh-in flex flex-col gap-2 font-semibold">WhatsApp <span className="-mt-1 text-sm font-normal text-muted">Opcional, con código de país</span>
            <input name="whatsapp" type="tel" autoComplete="tel" placeholder="+1 305 000 0000" className={field} {...a11y("whatsapp")} />{err("whatsapp")}
          </label>
          <label className="sh-in flex flex-col gap-2 font-semibold">¿Qué te gustaría lograr?
            <textarea name="mensaje" rows={3} maxLength={1000} placeholder="Por ejemplo: organizar mis comidas o empezar a hacer ejercicio" className={field} />
          </label>
          <input name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          <label className="sh-in flex items-start gap-3 text-base">
            <input name="acepto" type="checkbox" className="mt-1 h-5 w-5 accent-[#B8F15A]" {...a11y("acepto")} />
            <span>Acepto los <Link href="/terminos" className="underline">términos</Link> y la <Link href="/privacidad" className="underline">política de privacidad</Link>.</span>
          </label>
          {err("acepto")}
          <button type="submit" disabled={status.kind === "sending"} className="sh-in btn-primary self-start disabled:cursor-wait disabled:opacity-60">
            {status.kind === "sending" ? "Enviando…" : "Quiero empezar"}
          </button>
          <p role="status" aria-live="polite" className={status.kind === "error" ? "text-[#FFA3B9]" : "text-lime"}>{status.msg}</p>
        </form>
        <p className="mt-auto text-xs leading-relaxed text-muted">Contenido educativo; no sustituye el consejo médico.</p>
      </div>
    </dialog>
  );
}
