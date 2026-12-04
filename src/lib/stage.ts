// Reparte la botella y los ingredientes en el escenario de "Ver por dentro".
// Prueba dos formas y se queda con la que deja botella e ingredientes más grandes:
//  · anillo: ingredientes sobre una "superelipse" (llega más a las esquinas que un círculo);
//  · paréntesis "( )": dos columnas que abrazan la botella (mejor en escenarios anchos y bajos).
// En ambas, la botella toma la mayor altura posible sin tocar ningún ingrediente.
export const BOTTLE_RATIO = 0.41; // ancho / alto de las fotos de botella

type Pt = { x: number; y: number };
const PAD = 10;

// La fruta real ocupa ~80 % de su cuadro: se permite que el cuadro roce la botella, no la fruta.
function tallestBottle(pts: Pt[], iw: number, h: number) {
  const hits = (H: number) => pts.some(({ x, y }) =>
    Math.abs(x) - iw * 0.4 < (BOTTLE_RATIO * H) / 2 + PAD && Math.abs(y) - iw * 0.4 < H / 2 + PAD);
  let H = 0.88 * h;
  while (H > 0.3 * h && hits(H)) H -= 4;
  return H;
}

function ring(w: number, h: number, n: number) {
  const iw = Math.min(260, Math.max(64, Math.min(0.24 * w, 0.27 * h)));
  const rx = Math.min(w / 2 - 0.55 * iw, 0.85 * h), ry = h / 2 - 0.55 * iw;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2;
    const c = Math.cos(a), s = Math.sin(a);
    return { x: Math.sign(c) * Math.abs(c) ** 0.6 * rx, y: Math.sign(s) * Math.abs(s) ** 0.6 * ry };
  });
  return { iw, pts };
}

function columns(w: number, h: number, n: number) {
  const left = Math.ceil(n / 2), right = n - left;
  const iw = Math.min(260, Math.max(64, Math.min(0.27 * w, h / (1.1 + 0.86 * (left - 1)))));
  const xOut = w / 2 - 0.52 * iw, bulge = 0.16 * iw;
  const col = (k: number, side: 1 | -1, shift: number): Pt[] => Array.from({ length: k }, (_, j) => {
    const t = k === 1 ? 0.5 : (j + shift) / (k - 1 + 2 * shift);
    // las filas del medio se abren hacia afuera y las de los extremos entran un poco: forma de paréntesis
    return { x: side * (xOut - bulge * (1 - Math.sin(Math.PI * t))), y: (t - 0.5) * (h - 1.1 * iw) };
  });
  // la columna derecha, si tiene una fruta menos, se intercala con la izquierda
  return { iw, pts: [...col(left, -1, 0), ...col(right, 1, left === right ? 0 : 0.5)] };
}

export function layoutStage(w: number, h: number, n: number) {
  const options = [ring(w, h, n), columns(w, h, n)].map((o) => ({ ...o, H: tallestBottle(o.pts, o.iw, h) }));
  // puntaje: área de la botella + área de los ingredientes
  const score = (o: (typeof options)[number]) => BOTTLE_RATIO * o.H * o.H + n * 0.6 * o.iw * o.iw;
  return options.reduce((a, b) => (score(b) > score(a) ? b : a));
}
