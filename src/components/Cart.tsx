"use client";
import { createContext, useContext, useRef, useState } from "react";
import type { Billing, Plan } from "@/lib/data";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

type Pick = { plan: Plan; billing: Billing } | null;
type Ctx = {
  pick: Pick;
  choose: (plan: Plan, billing: Billing, from: HTMLElement) => Promise<void>;
  cartRef: React.RefObject<HTMLButtonElement | null>;
  open: boolean;
  setOpen: (v: boolean) => void;
};
const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [pick, setPick] = useState<Pick>(null);
  const [open, setOpen] = useState(false);
  const cartRef = useRef<HTMLButtonElement | null>(null);

  // Fly to cart: una ficha con la foto y el nombre del plan vuela en arco hasta el carrito,
  // el carrito rebota y se abre el registro con ese plan.
  const choose: Ctx["choose"] = async (plan, billing, from) => {
    const target = cartRef.current;
    if (target && !prefersReducedMotion()) {
      const a = from.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const chip = document.createElement("div");
      chip.className = "fly-chip";
      chip.setAttribute("aria-hidden", "true");
      chip.style.background = plan.accent;
      chip.style.color = plan.accentInk;
      const img = document.createElement("img");
      img.src = plan.image; img.alt = "";
      chip.append(img, document.createTextNode(plan.short));
      document.body.appendChild(chip);
      const sx = a.left + a.width / 2, sy = a.top + a.height / 2;
      const ex = b.left + b.width / 2, ey = b.top + b.height / 2;
      gsap.set(chip, { x: sx, y: sy, xPercent: -50, yPercent: -50 });
      await new Promise<void>((done) => {
        const p = { t: 0 };
        gsap.timeline()
          .from(chip, { scale: 0.4, duration: 0.25, ease: "back.out(3)" })
          .to(p, {
            t: 1, duration: 0.95, ease: "power2.inOut",
            onUpdate: () => {
              const t = p.t, lift = Math.min(sy, ey) - 200;
              const x = (1 - t) ** 2 * sx + 2 * (1 - t) * t * ((sx + ex) / 2 - 120) + t * t * ex;
              const y = (1 - t) ** 2 * sy + 2 * (1 - t) * t * lift + t * t * ey;
              gsap.set(chip, { x, y, scale: 1 - t * 0.65, rotate: t * 18 });
            },
            onComplete: () => { chip.remove(); done(); },
          });
      });
      gsap.fromTo(target, { scale: 1.3, rotate: -6 }, { scale: 1, rotate: 0, duration: 0.7, ease: "elastic.out(1,0.35)" });
    }
    setPick({ plan, billing });
    setOpen(true);
  };

  return <CartCtx.Provider value={{ pick, choose, cartRef, open, setOpen }}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart fuera de CartProvider");
  return c;
}
