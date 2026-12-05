import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

const dev = process.env.NODE_ENV !== "production";

// Desarrollo: deja abrir el sitio desde otros dispositivos de la red local (celular, tablet)
// con la IP de este equipo. Solo IPs privadas de este PC; en producción no aplica.
const lanIps = Object.values(networkInterfaces()).flat()
  .filter((n) => n && n.family === "IPv4" && !n.internal && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address))
  .map((n) => n!.address);

// Cabeceras de seguridad. 'unsafe-inline' en scripts lo necesita Next para su hidratación sin nonces;
// 'unsafe-eval' solo en desarrollo.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

// Versión estática para GitHub Pages: PAGES_BASE_PATH=/jdtox-web next build -> carpeta out/.
// Sin servidor: no hay API (el workflow quita src/app/api) ni cabeceras propias.
const pagesBase = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  allowedDevOrigins: dev ? lanIps : [],
  ...(pagesBase
    ? {
        output: "export",
        basePath: pagesBase,
        trailingSlash: true,
        images: { unoptimized: true },
        env: { NEXT_PUBLIC_BASE_PATH: pagesBase, NEXT_PUBLIC_STATIC_EXPORT: "1" },
      }
    : { cacheComponents: true, partialPrefetching: true }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  ...(!pagesBase && { async headers() {
    return [{
      source: "/(.*)",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }];
  } }),
};

export default nextConfig;
