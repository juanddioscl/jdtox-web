import { NextResponse } from "next/server";
import { validateRegistro } from "@/lib/registro";

// shortcut: límite de envíos en memoria por IP (5 cada 10 min); en Vercel cada instancia lleva su cuenta.
// Pasar a un store compartido (p. ej. Upstash/Redis) si el formulario recibe abuso.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000, MAX = 5;

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== req.headers.get("host")) {
    return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= MAX) {
    return NextResponse.json({ error: "Demasiados intentos. Prueba de nuevo en unos minutos." }, { status: 429 });
  }
  hits.set(ip, [...recent, now]);

  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Datos no válidos." }, { status: 400 }); }
  if ((body as Record<string, unknown>)?.empresa) return NextResponse.json({ ok: true }); // trampa para bots

  const r = validateRegistro(body);
  if (!r.ok) return NextResponse.json({ errors: r.errors }, { status: 422 });

  // El destino (plataforma de membresías, CRM o WhatsApp Business) aún no está elegido:
  // se configura con REGISTRO_WEBHOOK_URL. Sin él, el registro no se pierde en silencio: se avisa al usuario.
  const hook = process.env.REGISTRO_WEBHOOK_URL;
  if (!hook) {
    return NextResponse.json({ error: "El registro en línea aún no está activo. Escríbenos a jdtoxoficial@gmail.com." }, { status: 503 });
  }
  const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...r.data, fecha: new Date().toISOString() }) });
  if (!res.ok) return NextResponse.json({ error: "No pudimos enviar tu registro. Intenta de nuevo o escríbenos a jdtoxoficial@gmail.com." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
