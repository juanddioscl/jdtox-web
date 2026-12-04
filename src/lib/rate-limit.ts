// IP del cliente según la infraestructura, no según lo que mande el cliente:
// en Vercel, x-real-ip lo pone la plataforma; si no está, se usa el ÚLTIMO valor de x-forwarded-for
// (lo agrega el proxy más cercano). El primero lo puede inventar cualquiera para saltarse el límite.
export function clientIp(headers: Headers) {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const chain = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return chain?.at(-1) || "local";
}

// shortcut: límite en memoria por instancia; si el formulario recibe abuso, pasar a un store compartido
// con TTL (p. ej. Upstash/Redis).
export function createRateLimit(max: number, windowMs: number, maxKeys = 5000) {
  const hits = new Map<string, number[]>();
  return (key: string, now = Date.now()) => {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    if (recent.length >= max) return false;
    hits.delete(key); // reinsertar deja las claves en orden de último uso
    hits.set(key, [...recent, now]);
    if (hits.size > maxKeys) {
      // limpieza: fuera las claves vencidas; si aún sobran, las de uso más antiguo (la memoria no crece sin tope)
      for (const [k, ts] of hits) if (ts.every((t) => now - t >= windowMs)) hits.delete(k);
      for (const k of hits.keys()) { if (hits.size <= maxKeys) break; hits.delete(k); }
    }
    return true;
  };
}
