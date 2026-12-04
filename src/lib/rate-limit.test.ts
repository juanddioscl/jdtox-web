// Ejecutar: node --test src/lib/rate-limit.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { clientIp, createRateLimit } from "./rate-limit.ts";

test("la IP no se toma del primer x-forwarded-for (falsificable)", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 9.9.9.9" })), "9.9.9.9");
  assert.equal(clientIp(new Headers({ "x-real-ip": "5.5.5.5", "x-forwarded-for": "1.1.1.1" })), "5.5.5.5");
  assert.equal(clientIp(new Headers()), "local");
});

test("bloquea al pasar el máximo y libera al vencer la ventana", () => {
  const allow = createRateLimit(2, 1000);
  assert.ok(allow("a", 0) && allow("a", 10));
  assert.equal(allow("a", 20), false);
  assert.ok(allow("a", 1500));
});

test("la memoria tiene tope aunque lleguen miles de IPs distintas", () => {
  const allow = createRateLimit(5, 60_000, 100);
  for (let i = 0; i < 10_000; i++) allow(`ip-${i}`, i);
  // la última IP sigue contando (no se borró la activa)
  for (let k = 0; k < 4; k++) assert.ok(allow("ip-9999", 10_000));
  assert.equal(allow("ip-9999", 10_000), false);
});
