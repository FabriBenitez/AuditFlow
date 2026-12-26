import type { Metadata, Viewport } from "next";
import { Familjen_Grotesk, Figtree } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const display = Familjen_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sans = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      <body className="min-h-[100dvh] overflow-x-clip bg-cream-100 font-sans text-base text-plum-900 antialiased selection:bg-fir-200">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
