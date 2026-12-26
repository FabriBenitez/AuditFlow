import type { Config } from "tailwindcss";

/**
 * Paleta de Pegala. Los tonos base son plum-900, cream-100 y fir-700.
 *  - plum:  Ciruela Eclipse #2B1C33 (títulos, menú, botones principales)
 *  - cream: Crema Clásica #EEE2CB (fondos)
 *  - fir:   Verde Abeto #1B4532 (enlaces, estados positivos y Educación)
 * Acentos, siempre con texto ciruela encima:
 *  - apricot: Damasco #EFA262 (acción principal sobre ciruela, resaltados y Entretenimiento)
 *  - lilac:   Lila #C7AAEA (Narración)
 *  - yerba:   Yerba clara #CBD970 (Ventas)
 */
const plum = {
  50: "#F5F1F7",
  100: "#E9E0ED",
  200: "#D3C5DA",
  300: "#B29EBD",
  400: "#8C7499",
  500: "#6F577C",
  600: "#594365",
  700: "#463351",
  800: "#382642",
  900: "#2B1C33",
  950: "#1D1223",
};

const cream = {
  50: "#FBF7EE",
  100: "#EEE2CB",
  200: "#E3D3B4",
  300: "#D4C09A",
  400: "#BCA478",
};

const fir = {
  50: "#EAF1EC",
  100: "#D5E3DA",
  200: "#AECBBA",
  300: "#79A58D",
  500: "#306B50",
  600: "#255A42",
  700: "#1B4532",
  800: "#143526",
  900: "#0D251A",
};

const apricot = { 100: "#FBE4CF", 200: "#F8D2AF", 300: "#F4BE8C", 400: "#EFA262", 500: "#D9823F" };
const lilac = { 100: "#EFE6FA", 200: "#DDCBF3", 300: "#C7AAEA", 400: "#A883D3" };
const yerba = { 100: "#EFF3CF", 200: "#DFE8A2", 300: "#CBD970", 400: "#A9B94A" };

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  // En pantallas táctiles el hover queda pegado después de tocar: solo se usa con mouse.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        plum,
        cream,
        fir,
        apricot,
        lilac,
        yerba,
        brick: { 100: "#F8E1DC", 300: "#E5B0A6", 700: "#92291F" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        lift: "0 18px 40px -22px rgb(43 28 51 / 0.5)",
      },
    },
  },
  plugins: [],
};
export default config;
