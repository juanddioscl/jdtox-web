import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import "./globals.css";

const barlow = Barlow({ variable: "--font-barlow", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const barlowCondensed = Barlow_Condensed({ variable: "--font-barlow-condensed", subsets: ["latin"], weight: ["600", "700", "800"] });

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://jdtox.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "JDTOX · Membresías y mentorías de bienestar", template: "%s · JDTOX" },
  description: "Recetas fáciles con ingredientes de supermercado, rutinas a tu nivel y mentoría por videollamada. Membresías JDTOX desde Miami para cualquier país.",
  openGraph: {
    type: "website", locale: "es_419", siteName: "JDTOX",
    title: "JDTOX · Lo saludable, fácil y acompañado",
    description: "Recetas, rutinas y mentoría por videollamada. Elige tu membresía.",
    images: [{ url: "/img/og.jpg", width: 1200, height: 630, alt: "Los tres jugos de JDTOX: Blanco, Verde y Rojo" }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#120c16" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${barlow.variable} ${barlowCondensed.variable}`} suppressHydrationWarning>
      <head>
        {/* GitHub Pages no deja poner cabeceras: la política de seguridad va como meta (sin frame-ancestors, que en meta no aplica). */}
        {process.env.NEXT_PUBLIC_STATIC_EXPORT && (
          <>
            <meta httpEquiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'" />
            <meta name="referrer" content="strict-origin-when-cross-origin" />
          </>
        )}
      </head>
      <body>{children}</body>
    </html>
  );
}
