import type { Config } from "tailwindcss";

/**
 * Paleta de Pegala. Los tonos base son plum-900, cream-100 y fir-700;
 * el resto son variaciones más claras u oscuras de esos tres.
 *  - plum:  Ciruela Eclipse #2B1C33 (títulos, menú, botones principales)
 *  - cream: Crema Clásica #EEE2CB (fondos)
 *  - fir:   Verde Abeto #1B4532 (acentos y estados positivos)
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
