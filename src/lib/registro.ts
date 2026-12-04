// Validación del formulario de registro. Se usa en el servidor (fuente de verdad).
export type Registro = {
  nombre: string;
  email: string;
  whatsapp: string;
  plan: "nutricional" | "premium" | "deluxe";
  pago: "mensual" | "trimestral" | "anual";
  mensaje: string;
};

const PLANS = ["nutricional", "premium", "deluxe"];
const PAGOS = ["mensual", "trimestral", "anual"];
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, max) : "");

export function validateRegistro(input: unknown): { ok: true; data: Registro } | { ok: false; errors: Record<string, string> } {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const data = {
    nombre: clean(o.nombre, 80),
    email: clean(o.email, 120).toLowerCase(),
    whatsapp: clean(o.whatsapp, 25),
    plan: clean(o.plan, 20),
    pago: clean(o.pago, 20),
    mensaje: clean(o.mensaje, 1000),
  };
  const errors: Record<string, string> = {};
  if (data.nombre.length < 2) errors.nombre = "Escribe tu nombre.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "Revisa tu correo: falta algo, como la @ o el dominio.";
  if (data.whatsapp && !/^\+?[\d\s()-]{7,20}$/.test(data.whatsapp)) errors.whatsapp = "Escribe el número con el código del país, por ejemplo +1 305 000 0000.";
  if (!PLANS.includes(data.plan)) errors.plan = "Elige un plan.";
  if (!PAGOS.includes(data.pago)) errors.pago = "Elige la forma de pago.";
  if (o.acepto !== true) errors.acepto = "Necesitamos que aceptes los términos y la política de privacidad.";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: data as Registro };
}
