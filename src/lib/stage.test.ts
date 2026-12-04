// Ejecutar: node --test src/lib/stage.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { layoutStage, BOTTLE_RATIO } from "./stage.ts";

// Escenarios típicos: móvil, tablet vertical/horizontal, portátil y escritorio; recetas de 4, 5 y 8 ingredientes.
// Escena única: el escenario ocupa media pantalla (móvil, tablet, landscape) o la columna izquierda (escritorio).
const sizes = [[343, 300], [343, 640], [430, 290], [720, 420], [720, 860], [520, 560], [690, 720], [760, 780], [990, 640], [1376, 720]];

for (const [w, h] of sizes) for (const n of [4, 5, 6, 8]) {
  test(`${w}×${h} con ${n} ingredientes: todo dentro y la botella no toca ningún ingrediente`, () => {
    const { iw, H, pts } = layoutStage(w, h, n);
    assert.ok(H >= 0.3 * h, "la botella no queda diminuta");
    for (const { x, y } of pts) {
      assert.ok(Math.abs(x) + iw / 2 <= w / 2 + 1, "dentro a lo ancho");
      assert.ok(Math.abs(y) + iw / 2 <= h / 2 + 1, "dentro a lo alto");
      const sepX = Math.abs(x) - iw * 0.4 >= (BOTTLE_RATIO * H) / 2;
      const sepY = Math.abs(y) - iw * 0.4 >= H / 2;
      assert.ok(sepX || sepY, "no se monta sobre la botella");
    }
    for (let i = 0; i < pts.length; i++) for (let k = i + 1; k < pts.length; k++) {
      const d = Math.hypot(pts[i].x - pts[k].x, pts[i].y - pts[k].y);
      assert.ok(d >= 0.8 * iw, "dos ingredientes no se enciman");
    }
  });
}
