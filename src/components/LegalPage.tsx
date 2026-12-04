import Link from "next/link";

export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <Link href="/" className="font-display text-lg font-bold text-brand underline underline-offset-4">Volver a JDTOX</Link>
      <h1 className="mt-8 font-display text-6xl font-extrabold uppercase leading-none">{title}</h1>
      <p className="mt-4 rounded-2xl border border-amber/60 p-4 text-sm text-muted">
        Texto base pendiente de revisión por un abogado en Florida. Los datos marcados [POR CONFIRMAR] se completan con la información oficial de la empresa.
      </p>
      <div className="legal mt-10 flex flex-col gap-6 text-lg leading-relaxed text-muted [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-3xl [&_h2]:font-extrabold [&_h2]:uppercase [&_h2]:text-fg">
        {children}
      </div>
    </main>
  );
}
