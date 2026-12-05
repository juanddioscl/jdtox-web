"use client";
import { useEffect, useRef } from "react";
import { ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

// Fondo vivo: manchas de color que fluyen como líquido (WebGL) y cambian de paleta
// según la sección que estás viendo ([data-mood="…"]). Sin WebGL queda el color de base.
export const MOODS: Record<string, string[]> = {
  hero: ["#6CB837", "#F7AE2D", "#00C2A8", "#8A4FD0"],
  verde: ["#8BD13F", "#00C2A8", "#C8F46E", "#1F7A3A"],
  rojo: ["#FF2E63", "#9D002C", "#8A4FD0", "#FF7A4A"],
  blanco: ["#E3A56E", "#F7AE2D", "#FFD9A8", "#8C4A2C"],
  planes: ["#8A4FD0", "#FF2E63", "#F7AE2D", "#00C2A8"],
  nutricional: ["#B8F15A", "#00C2A8", "#6CB837", "#F7AE2D"],
  premium: ["#FF2E63", "#8A4FD0", "#FF7A4A", "#9D002C"],
  deluxe: ["#F7AE2D", "#8A4FD0", "#FFD27A", "#9D002C"],
  cierre: ["#6CB837", "#F7AE2D", "#FF2E63", "#00C2A8"],
};

let target = MOODS.hero;
export function setMood(name: string) {
  if (MOODS[name]) target = MOODS[name];
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FRAG = `
precision mediump float;
uniform vec2 res; uniform float t; uniform vec2 mouse; uniform vec3 c0, c1, c2, c3;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float blob(vec2 uv, vec2 c, float r){ return exp(-dot(uv-c, uv-c) / r); }
void main(){
  vec2 uv = gl_FragCoord.xy / res; uv.x *= res.x / res.y;
  float a = res.x / res.y;
  // deformación tipo líquido
  vec2 w = uv + 0.18 * vec2(noise(uv*2.2 + t*0.08), noise(uv*2.2 - t*0.07 + 4.)) - 0.09;
  vec2 m = vec2(mouse.x * a, mouse.y);
  vec3 col = vec3(0.071, 0.047, 0.086);
  col = mix(col, c0, 0.85 * blob(w, vec2(a*(0.25 + 0.12*sin(t*0.21)), 0.75 + 0.1*cos(t*0.17)), 0.09));
  col = mix(col, c1, 0.8 * blob(w, vec2(a*(0.78 + 0.1*cos(t*0.19)), 0.3 + 0.12*sin(t*0.23)), 0.1));
  col = mix(col, c2, 0.7 * blob(w, vec2(a*(0.6 + 0.15*sin(t*0.13 + 2.)), 0.85 + 0.08*sin(t*0.29)), 0.06));
  col = mix(col, c3, 0.75 * blob(w, vec2(a*(0.15 + 0.1*cos(t*0.27)), 0.2 + 0.1*cos(t*0.16)), 0.08));
  col = mix(col, mix(c0, c2, 0.5), 0.45 * blob(w, m, 0.03));
  // viñeta para que el texto respire y grano fino
  vec2 q = gl_FragCoord.xy / res - 0.5;
  col *= 1. - 0.55 * dot(q, q) * 1.6;
  col += (hash(gl_FragCoord.xy + t) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.);
}`;

export function LiquidBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    // Cada sección con data-mood cambia la paleta al ocupar el centro de la pantalla.
    const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-mood]")).map((el) =>
      ScrollTrigger.create({ trigger: el, start: "top 55%", end: "bottom 55%", onToggle: (s) => s.isActive && setMood(el.dataset.mood!) }),
    );
    if (!gl) return () => triggers.forEach((s) => s.kill());

    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("res"), uT = u("t"), uMouse = u("mouse");
    const uC = [u("c0"), u("c1"), u("c2"), u("c3")];

    // Media resolución: es un degradado suave, no hace falta más y ahorra batería.
    const scale = 0.5;
    const resize = () => {
      canvas.width = Math.ceil(innerWidth * scale);
      canvas.height = Math.ceil(innerHeight * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    addEventListener("resize", resize);

    const cur = target.map(hex);
    const mouse = [0.5, 0.5], mt = [0.5, 0.5];
    const onMove = (e: PointerEvent) => { mt[0] = e.clientX / innerWidth; mt[1] = 1 - e.clientY / innerHeight; };
    addEventListener("pointermove", onMove);

    const reduce = prefersReducedMotion();
    let raf = 0, t = 0, last = performance.now();
    const root = document.documentElement;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // 30 cuadros bastan para manchas que se mueven lento; con un modal abierto el fondo queda quieto (está tapado).
      if (now - last < 32 || root.classList.contains("scroll-locked")) return;
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      if (!reduce) t += dt;
      const tgt = target.map(hex);
      cur.forEach((c, i) => c.forEach((v, k) => (c[k] = v + (tgt[i][k] - v) * Math.min(dt * 1.8, 1))));
      mouse[0] += (mt[0] - mouse[0]) * 0.04; mouse[1] += (mt[1] - mouse[1]) * 0.04;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uT, t);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      cur.forEach((c, i) => gl.uniform3f(uC[i], c[0], c[1], c[2]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      triggers.forEach((s) => s.kill());
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
