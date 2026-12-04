// Ejecutar: node --test src/lib/registro.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { validateRegistro } from "./registro.ts";

const ok = { nombre: "Ana", email: "ana@correo.com", whatsapp: "+1 305 555 0100", plan: "premium", pago: "anual", mensaje: "", acepto: true };

test("acepta un registro válido y limpia el correo", () => {
  const r = validateRegistro({ ...ok, email: "  ANA@Correo.com " });
  assert.equal(r.ok, true);
  if (r.ok) assert.equal(r.data.email, "ana@correo.com");
});

test("rechaza correo, plan inventado y falta de aceptación", () => {
  const r = validateRegistro({ ...ok, email: "ana", plan: "gratis", acepto: false });
  assert.equal(r.ok, false);
  if (!r.ok) assert.deepEqual(Object.keys(r.errors).sort(), ["acepto", "email", "plan"]);
});

test("recorta textos largos y quita caracteres de control", () => {
  const r = validateRegistro({ ...ok, mensaje: "hola\u0000" + "x".repeat(2000) });
  assert.equal(r.ok, true);
  if (r.ok) { assert.equal(r.data.mensaje.length, 1000); assert.ok(!r.data.mensaje.includes("\u0000")); }
});

test("no falla con entrada basura", () => {
  assert.equal(validateRegistro(null).ok, false);
  assert.equal(validateRegistro("texto").ok, false);
});
