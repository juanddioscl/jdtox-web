"use client";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

// Agua que fluye detrás del contenido de "Ver por dentro": una simulación de fluido real (WebGL,
// "stable fluids": advección, vorticidad y presión). El cursor (o el dedo) empuja el agua, que se
// arremolina y se desvanece; se dibuja como agua sobre vidrio: transparente, con brillos de luz y un
// toque del color del jugo. Sin WebGL con texturas flotantes, o con movimiento reducido, no se muestra.

const VS = `precision highp float;
attribute vec2 aPos; uniform vec2 texel;
varying vec2 vUv, vL, vR, vT, vB;
void main(){
  vUv = aPos * .5 + .5;
  vL = vUv - vec2(texel.x, 0.); vR = vUv + vec2(texel.x, 0.);
  vT = vUv + vec2(0., texel.y); vB = vUv - vec2(0., texel.y);
  gl_Position = vec4(aPos, 0., 1.);
}`;
const HEAD = `precision highp float; varying vec2 vUv, vL, vR, vT, vB;\n`;

const SPLAT = HEAD + `uniform sampler2D uTarget; uniform float aspect, radius; uniform vec3 color; uniform vec2 point;
void main(){ vec2 p = vUv - point; p.x *= aspect;
  gl_FragColor = vec4(texture2D(uTarget, vUv).xyz + exp(-dot(p, p) / radius) * color, 1.); }`;
const ADVECT = HEAD + `uniform sampler2D uVelocity, uSource; uniform vec2 velTexel; uniform float dt, keep;
void main(){ vec2 c = vUv - dt * texture2D(uVelocity, vUv).xy * velTexel;
  gl_FragColor = vec4(keep * texture2D(uSource, c).xyz, 1.); }`;
const DIVERGENCE = HEAD + `uniform sampler2D uVelocity;
void main(){ vec2 C = texture2D(uVelocity, vUv).xy;
  float L = texture2D(uVelocity, vL).x, R = texture2D(uVelocity, vR).x, T = texture2D(uVelocity, vT).y, B = texture2D(uVelocity, vB).y;
  if (vL.x < 0.) L = -C.x; if (vR.x > 1.) R = -C.x; if (vT.y > 1.) T = -C.y; if (vB.y < 0.) B = -C.y;
  gl_FragColor = vec4(.5 * (R - L + T - B), 0., 0., 1.); }`;
const CURL = HEAD + `uniform sampler2D uVelocity;
void main(){ float L = texture2D(uVelocity, vL).y, R = texture2D(uVelocity, vR).y, T = texture2D(uVelocity, vT).x, B = texture2D(uVelocity, vB).x;
  gl_FragColor = vec4(.5 * (R - L - T + B), 0., 0., 1.); }`;
const VORTICITY = HEAD + `uniform sampler2D uVelocity, uCurl; uniform float curl, dt;
void main(){ float L = texture2D(uCurl, vL).x, R = texture2D(uCurl, vR).x, T = texture2D(uCurl, vT).x, B = texture2D(uCurl, vB).x, C = texture2D(uCurl, vUv).x;
  vec2 f = .5 * vec2(abs(T) - abs(B), abs(R) - abs(L)); f /= length(f) + .0001; f *= curl * C; f.y *= -1.;
  gl_FragColor = vec4(clamp(texture2D(uVelocity, vUv).xy + f * dt, -1000., 1000.), 0., 1.); }`;
const PRESSURE = HEAD + `uniform sampler2D uPressure, uDivergence;
void main(){ float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x, T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
  gl_FragColor = vec4((L + R + T + B - texture2D(uDivergence, vUv).x) * .25, 0., 0., 1.); }`;
const GRADIENT = HEAD + `uniform sampler2D uPressure, uVelocity;
void main(){ float L = texture2D(uPressure, vL).x, R = texture2D(uPressure, vR).x, T = texture2D(uPressure, vT).x, B = texture2D(uPressure, vB).x;
  gl_FragColor = vec4(texture2D(uVelocity, vUv).xy - vec2(R - L, T - B), 0., 1.); }`;
const SCALE = HEAD + `uniform sampler2D uTarget; uniform float value;
void main(){ gl_FragColor = value * texture2D(uTarget, vUv); }`;
// Superficie de agua: la cantidad de agua da una "altura"; su pendiente, la normal para la luz.
const DISPLAY = HEAD + `uniform sampler2D uDye; uniform vec3 tint; uniform vec2 texel;
void main(){
  vec2 o = texel * 4.; // pendiente medida con algo de distancia: superficie suave, sin arrugas
  float c = texture2D(uDye, vUv).r;
  float l = texture2D(uDye, vUv - vec2(o.x, 0.)).r, r = texture2D(uDye, vUv + vec2(o.x, 0.)).r;
  float t = texture2D(uDye, vUv + vec2(0., o.y)).r, b = texture2D(uDye, vUv - vec2(0., o.y)).r;
  vec3 n = normalize(vec3(l - r, b - t, .24));
  vec3 L = normalize(vec3(-.45, .6, 1.));
  float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 48.);
  float rim = 1. - n.z;                       // bordes de la corriente, donde el agua se curva
  float a = smoothstep(.02, .45, c);
  vec3 col = mix(tint, vec3(1.), .35) * (.9 + .25 * dot(n, L)) + spec;
  float alpha = clamp(a * (.05 + .9 * rim) + spec * a, 0., .8);
  gl_FragColor = vec4(col * alpha, alpha);
}`;

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function WaterFlow({ tint }: { tint: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = ref.current!;
    const host = canvas.parentElement!;
    const opts = { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" as const };
    // WebGL2 si se puede (texturas flotantes nativas); si no, WebGL1 con extensiones
    const gl2 = canvas.getContext("webgl2", opts) as WebGL2RenderingContext | null;
    const gl = (gl2 ?? canvas.getContext("webgl", opts)) as WebGLRenderingContext | null;
    if (!gl) return;
    let fmt: { internal: number; type: number };
    if (gl2) {
      if (!gl2.getExtension("EXT_color_buffer_float")) return;
      fmt = { internal: gl2.RGBA16F, type: gl2.HALF_FLOAT };
    } else {
      const half = gl.getExtension("OES_texture_half_float");
      if (!half || !gl.getExtension("OES_texture_half_float_linear")) return;
      fmt = { internal: gl.RGBA, type: half.HALF_FLOAT_OES };
    }

    // Programas
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VS);
    const program = (fs: string) => {
      const p = gl.createProgram()!;
      gl.attachShader(p, vs); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(p, 0, "aPos"); gl.linkProgram(p);
      const u: Record<string, WebGLUniformLocation | null> = {};
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
      for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i)!.name; u[name] = gl.getUniformLocation(p, name); }
      return { p, u, ok: gl.getProgramParameter(p, gl.LINK_STATUS) as boolean };
    };
    const P = {
      splat: program(SPLAT), advect: program(ADVECT), div: program(DIVERGENCE), curl: program(CURL),
      vort: program(VORTICITY), pres: program(PRESSURE), grad: program(GRADIENT), scale: program(SCALE), show: program(DISPLAY),
    };
    if (Object.values(P).some((x) => !x.ok)) return;

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Texturas de trabajo
    type FBO = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };
    const fbo = (w: number, h: number): FBO | null => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, fmt.internal, w, h, 0, gl.RGBA, fmt.type, null);
      const fb = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
      gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fb, w, h };
    };
    const double = (w: number, h: number) => {
      const a = fbo(w, h), b = fbo(w, h);
      if (!a || !b) return null;
      return { read: a, write: b, swap() { [this.read, this.write] = [this.write, this.read]; } };
    };
    const size = (res: number) => {
      const ar = innerWidth / innerHeight;
      return ar > 1 ? [Math.round(res * ar), res] : [res, Math.round(res / ar)];
    };
    const [sw, sh] = size(128), [dw, dh] = size(512);
    const vel = double(sw, sh), dye = double(dw, dh), pres = double(sw, sh), div = fbo(sw, sh), curl = fbo(sw, sh);
    if (!vel || !dye || !pres || !div || !curl) return;

    // Ejecuta un programa sobre una textura destino (null = la pantalla)
    let unit = 0;
    const tex = (t: FBO) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t.tex); return unit++; };
    const run = (prog: (typeof P)[keyof typeof P], target: FBO | null, set: (u: typeof prog.u) => void) => {
      gl.useProgram(prog.p); unit = 0;
      const w = target ? target.w : canvas.width, h = target ? target.h : canvas.height;
      gl.uniform2f(prog.u.texel, 1 / (target ?? dye.read).w, 1 / (target ?? dye.read).h);
      set(prog.u);
      gl.viewport(0, 0, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.fb : null);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let idleAt = 0; // hasta cuándo seguir simulando
    const fit = () => {
      const k = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k);
    };
    fit();
    addEventListener("resize", fit);

    const splat = (x: number, y: number, dx: number, dy: number, amount: number, radius = 0.0022) => {
      const aspect = innerWidth / innerHeight;
      run(P.splat, vel.write, (u) => {
        gl.uniform1i(u.uTarget, tex(vel.read)); gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.radius, radius);
        gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, dx, dy, 0);
      });
      vel.swap();
      run(P.splat, dye.write, (u) => {
        gl.uniform1i(u.uTarget, tex(dye.read)); gl.uniform1f(u.aspect, aspect); gl.uniform1f(u.radius, radius * 1.4);
        gl.uniform2f(u.point, x, y); gl.uniform3f(u.color, amount, 0, 0);
      });
      dye.swap();
      idleAt = performance.now() + 7000;
    };

    const step = (dt: number) => {
      run(P.curl, curl, (u) => gl.uniform1i(u.uVelocity, tex(vel.read)));
      run(P.vort, vel.write, (u) => {
        gl.uniform1i(u.uVelocity, tex(vel.read)); gl.uniform1i(u.uCurl, tex(curl));
        gl.uniform1f(u.curl, 9); gl.uniform1f(u.dt, dt);
      });
      vel.swap();
      run(P.div, div, (u) => gl.uniform1i(u.uVelocity, tex(vel.read)));
      run(P.scale, pres.write, (u) => { gl.uniform1i(u.uTarget, tex(pres.read)); gl.uniform1f(u.value, 0.8); });
      pres.swap();
      for (let i = 0; i < 20; i++) {
        run(P.pres, pres.write, (u) => { gl.uniform1i(u.uPressure, tex(pres.read)); gl.uniform1i(u.uDivergence, tex(div)); });
        pres.swap();
      }
      run(P.grad, vel.write, (u) => { gl.uniform1i(u.uPressure, tex(pres.read)); gl.uniform1i(u.uVelocity, tex(vel.read)); });
      vel.swap();
      run(P.advect, vel.write, (u) => {
        gl.uniform1i(u.uVelocity, tex(vel.read)); gl.uniform1i(u.uSource, tex(vel.read));
        gl.uniform2f(u.velTexel, 1 / sw, 1 / sh); gl.uniform1f(u.dt, dt); gl.uniform1f(u.keep, 0.985);
      });
      vel.swap();
      run(P.advect, dye.write, (u) => {
        gl.uniform1i(u.uVelocity, tex(vel.read)); gl.uniform1i(u.uSource, tex(dye.read));
        gl.uniform2f(u.velTexel, 1 / sw, 1 / sh); gl.uniform1f(u.dt, dt); gl.uniform1f(u.keep, 0.968);
      });
      dye.swap();
    };

    const [tr, tg, tb] = hex(tint);
    const draw = () => {
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      run(P.show, null, (u) => { gl.uniform1i(u.uDye, tex(dye.read)); gl.uniform3f(u.tint, tr, tg, tb); });
      gl.disable(gl.BLEND);
    };

    // Puntero: cada movimiento empuja agua en su dirección
    let px = -1, py = -1;
    const move = (e: PointerEvent) => {
      const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
      if (px >= 0) {
        const dx = (x - px) * (innerWidth / innerHeight), dy = y - py;
        if (dx || dy) splat(x, y, dx * 5200, dy * 5200, 0.32);
      }
      px = x; py = y;
    };
    const down = (e: PointerEvent) => {
      const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
      // salpicón: agua hacia todos lados
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; splat(x, y, Math.cos(a) * 260, Math.sin(a) * 260, 0.35, 0.0014); }
      px = x; py = y;
    };
    const leave = () => { px = -1; py = -1; };
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointerleave", leave);

    // Al estallar la botella (≈1,9 s) el agua sale en remolino desde donde queda la botella
    const burst = setTimeout(() => {
      const st = host.querySelector(".dt-stage")?.getBoundingClientRect();
      const cx = st ? (st.left + st.width / 2) / innerWidth : 0.5, cy = st ? 1 - (st.top + st.height / 2) / innerHeight : 0.5;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        splat(cx + Math.cos(a) * 0.02, cy + Math.sin(a) * 0.03, Math.cos(a + 0.6) * 900, Math.sin(a + 0.6) * 900, 0.3, 0.003);
      }
    }, 1900);

    // Solo simula mientras hay agua: sin movimiento por 7 s, se detiene hasta el próximo gesto
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
      if (now < idleAt) { step(dt); draw(); }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf); clearTimeout(burst);
      removeEventListener("resize", fit);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointerleave", leave);
      // sin loseContext(): React (modo estricto) vuelve a montar sobre el mismo canvas y heredaría un contexto muerto
    };
  }, [tint]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 h-full w-full" />;
}
