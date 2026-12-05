"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

// Hojas del logo JDTOX (solo las hojas, sin letras) que caen al hacer scroll,
// como si sacudieras el árbol: más scroll, más hojas. Giran y se voltean al caer.
const COLORS = ["#6CB837", "#8BD13F", "#009C40", "#00A88F", "#B8F15A"];
const MAX = 70;

type Leaf = { x: number; y: number; vx: number; vy: number; s: number; r: number; vr: number; flip: number; vf: number; sway: number; c: string; life: number };

// Hoja como la del logo: forma de almendra con dos contornos internos que nacen de la base.
function drawLeaf(ctx: CanvasRenderingContext2D, L: number, color: string) {
  const W = L * 0.42;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.2, L * 0.045);
  ctx.lineJoin = "round";
  for (const k of [1, 0.7, 0.42]) {
    const l = L * k, w = W * k;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(w, -l * 0.12, w * 0.95, -l * 0.72, 0, -l);
    ctx.bezierCurveTo(-w * 0.95, -l * 0.72, -w, -l * 0.12, 0, 0);
    if (k === 1) { ctx.globalAlpha = 0.18; ctx.fillStyle = color; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.stroke();
  }
}

export function Leaves() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    addEventListener("resize", resize);

    const leaves: Leaf[] = [];
    const spawn = (n: number, fromTop: boolean) => {
      for (let i = 0; i < n && leaves.length < MAX; i++) {
        leaves.push({
          x: Math.random() * innerWidth, y: fromTop ? -40 - Math.random() * 80 : innerHeight + 40,
          vx: (Math.random() - 0.5) * 0.6, vy: fromTop ? 0.8 + Math.random() * 1.4 : -(1.5 + Math.random()),
          s: 16 + Math.random() * 30, r: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.04,
          flip: Math.random() * Math.PI * 2, vf: 0.03 + Math.random() * 0.05, sway: Math.random() * Math.PI * 2,
          c: COLORS[(Math.random() * COLORS.length) | 0], life: 0,
        });
      }
    };

    // El lienzo solo se anima mientras hay hojas; sin hojas no gasta nada.
    let raf = 0;
    const start = () => { if (!raf && !document.hidden && leaves.length) raf = requestAnimationFrame(frame); };

    let lastY = scrollY, acc = 0, push = 0;
    const onScroll = () => {
      const d = scrollY - lastY; lastY = scrollY;
      acc += Math.abs(d);
      push += d * 0.02; // el scroll empuja a las hojas que ya están cayendo
      if (acc > 70) { spawn(Math.min(3, Math.floor(acc / 70)), d >= 0); acc = 0; start(); }
    };
    addEventListener("scroll", onScroll, { passive: true });

    const frame = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      push *= 0.9;
      for (let i = leaves.length - 1; i >= 0; i--) {
        const l = leaves[i];
        l.life++; l.sway += 0.02; l.flip += l.vf; l.r += l.vr;
        l.x += l.vx + Math.sin(l.sway) * 0.9;
        l.y += l.vy - push;
        const out = l.y > innerHeight + 80 || l.y < -160 || l.x < -80 || l.x > innerWidth + 80;
        if (out && l.life > 30) { leaves.splice(i, 1); continue; }
        ctx.save();
        ctx.translate(l.x, l.y);
        ctx.rotate(l.r + Math.sin(l.sway) * 0.5);
        ctx.scale(Math.cos(l.flip), 1); // se voltea en 3D al caer
        ctx.globalAlpha = Math.min(1, l.life / 20) * 0.9;
        drawLeaf(ctx, l.s, l.c);
        ctx.restore();
      }
      raf = leaves.length ? requestAnimationFrame(frame) : 0;
    };
    const vis = () => { cancelAnimationFrame(raf); raf = 0; start(); };
    document.addEventListener("visibilitychange", vis);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 h-full w-full" />;
}
