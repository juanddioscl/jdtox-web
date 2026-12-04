import { NextResponse } from "next/server";
import { validateRegistro } from "@/lib/registro";
import { clientIp, createRateLimit } from "@/lib/rate-limit";

// 5 envíos cada 10 min por IP (ver el límite de esta solución en rate-limit.ts)
const allow = createRateLimit(5, 10 * 60_000);

// Solo se aceptan envíos desde este mismo sitio: los navegadores siempre mandan Origin en un POST.
function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === req.headers.get("host"); } catch { return false; }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: "Origen no permitido." }, { status: 403 });
  if (!allow(clientIp(req.headers))) {
    return NextResponse.json({ error: "Demasiados intentos. Prueba de nuevo en unos minutos." }, { status: 429 });
  }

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
  // con tiempo límite: un webhook colgado no deja la función esperando
  const res = await fetch(hook, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...r.data, fecha: new Date().toISOString() }), signal: AbortSignal.timeout(8000) })
    .catch(() => null);
  if (!res?.ok) return NextResponse.json({ error: "No pudimos enviar tu registro. Intenta de nuevo o escríbenos a jdtoxoficial@gmail.com." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
