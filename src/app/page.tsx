import { CartProvider } from "@/components/Cart";
import { Cursor } from "@/components/Cursor";
import { Hero } from "@/components/Hero";
import { Juices } from "@/components/Juices";
import { Leaves } from "@/components/Leaves";
import { LiquidBackground } from "@/components/LiquidBackground";
import { Plans } from "@/components/Plans";
import { Register } from "@/components/Register";
import { Closing, Footer, Header } from "@/components/Sections";
import { SmoothScroll } from "@/components/SmoothScroll";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "JDTOX",
  url: "https://jdtox.com",
  logo: "https://jdtox.com/img/logo.png",
  email: "jdtoxoficial@gmail.com",
  foundingDate: "2017",
  areaServed: "Worldwide",
  address: { "@type": "PostalAddress", addressLocality: "Miami", addressRegion: "FL", addressCountry: "US" },
};

export default function Home() {
  return (
    <CartProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SmoothScroll />
      <Cursor />
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-lime focus:px-4 focus:py-2 focus:text-ink">Saltar al contenido</a>
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Juices />
        <Plans />
        <Closing />
      </main>
      <Footer />
      <Register />
      <Leaves />
      {/* Al final a propósito: sus disparadores se crean cuando las secciones fijadas ya existen */}
      <LiquidBackground />
    </CartProvider>
  );
}
