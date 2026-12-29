import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

// Fuentes propias (licencia OFL): la compilación no depende de Google Fonts.
const display = localFont({
  src: "./fonts/familjen-grotesk.woff2",
  weight: "400 700",
  variable: "--font-display",
  display: "swap",
});

const sans = localFont({
  src: "./fonts/figtree.woff2",
  weight: "300 900",
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pegala | Videos virales para tu producto o servicio",
  description:
    "Encontrá videos reales de TikTok e Instagram para tu producto o servicio, armá tu plan de contenido y auditá tu perfil.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2B1C33",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-[100dvh] overflow-x-clip bg-cream-50 font-sans text-base text-plum-900 antialiased selection:bg-fir-200">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
