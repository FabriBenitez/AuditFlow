'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Mate } from './HeroIllustration';

/** Dibujos centrados en (0, 0), de unos 140 de alto. */
const PRODUCTS: { label: string; query: string; tone: string; art: React.ReactNode }[] = [
  {
    label: 'Mate térmico',
    query: 'Mate térmico Stanley',
    tone: 'bg-apricot-400',
    art: <g transform="translate(-4 24)"><Mate body="#255A42" shade="#143526" light="#79A58D" metal="#FBF7EE" metalDark="#D4C09A" /></g>,
  },
  {
    label: 'Velas de soja',
    query: 'Velas de soja artesanales',
    tone: 'bg-lilac-300',
    art: (
      <>
        <circle cy="-52" r="38" fill="#EFE6FA" />
        <path d="M0 -84 C18 -62 16 -44 0 -40 C-16 -44 -14 -62 0 -84Z" fill="#EFA262" />
        <path d="M0 -64 C8 -54 7 -45 0 -42 C-7 -45 -8 -54 0 -64Z" fill="#FBF7EE" />
        <path d="M0 -44 V-22" stroke="#2B1C33" strokeWidth="4" strokeLinecap="round" />
        <path d="M-44 -22 H44 V58 A14 14 0 0 1 30 72 H-30 A14 14 0 0 1 -44 58Z" fill="#463351" />
        <path d="M24 -22 H44 V58 A14 14 0 0 1 30 72 H14 Q24 66 24 54Z" fill="#2B1C33" />
        <ellipse cy="-22" rx="44" ry="9" fill="#FBF7EE" />
        <rect x="-26" y="8" width="42" height="36" rx="4" fill="#EEE2CB" />
        <path d="M-16 20 H6 M-16 31 H-2" stroke="#2B1C33" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  {
    label: 'Skincare',
    query: 'Skincare coreano',
    tone: 'bg-yerba-300',
    art: (
      <>
        <path d="M-13 -84 H13 V-60 H-13Z" fill="#2B1C33" />
        <rect x="-20" y="-62" width="40" height="26" rx="5" fill="#463351" />
        <path d="M-24 -36 H24 Q42 -28 42 -8 V58 A14 14 0 0 1 28 72 H-28 A14 14 0 0 1 -42 58 V-8 Q-42 -28 -24 -36Z" fill="#FBF7EE" />
        <path d="M16 -36 H24 Q42 -28 42 -8 V58 A14 14 0 0 1 28 72 H10 Q22 66 22 54 V-8 Q22 -28 16 -36Z" fill="#EEE2CB" />
        <path d="M-10 2 C8 20 10 40 -10 46 C-30 40 -28 20 -10 2Z" fill="#306B50" />
      </>
    ),
  },
  {
    label: 'Café de especialidad',
    query: 'Café de especialidad',
    tone: 'bg-fir-300',
    art: (
      <>
        <path d="M-18 -46 Q-28 -60 -18 -72 M6 -46 Q-4 -62 6 -78" fill="none" stroke="#FBF7EE" strokeWidth="6" strokeLinecap="round" />
        <path d="M44 -8 H58 A20 20 0 0 1 58 32 H40" fill="none" stroke="#D4C09A" strokeWidth="10" />
        <path d="M-52 -26 H48 V20 A40 40 0 0 1 8 60 H-12 A40 40 0 0 1 -52 20Z" fill="#EEE2CB" />
        <path d="M26 -26 H48 V20 A40 40 0 0 1 8 60 H-4 Q26 50 26 18Z" fill="#D4C09A" />
        <ellipse cx="-2" cy="-26" rx="50" ry="10" fill="#463351" />
        <ellipse cx="-2" cy="68" rx="62" ry="8" fill="#FBF7EE" />
      </>
    ),
  },
  {
    label: 'Zapatillas',
    query: 'Zapatillas urbanas',
    tone: 'bg-apricot-300',
    art: (
      <>
        <path d="M-66 -36 Q-52 -26 -36 -38 Q-26 -46 -16 -36 L20 -4 Q30 4 50 8 Q74 14 74 38 H-66Z" fill="#463351" />
        <path d="M-66 -36 Q-52 -26 -40 -36 L-34 38 H-66Z" fill="#2B1C33" />
        <path d="M42 6 Q74 12 74 38 H34 Q32 18 42 6Z" fill="#C7AAEA" />
        <path d="M-10 -14 L4 -28 M4 -2 L18 -16 M18 8 L32 -4" stroke="#FBF7EE" strokeWidth="6" strokeLinecap="round" />
        <path d="M-70 36 H78 V46 A12 12 0 0 1 66 58 H-58 A12 12 0 0 1 -70 46Z" fill="#FBF7EE" />
      </>
    ),
  },
];

/** Para quien no sabe qué escribir: cada producto es una búsqueda de prueba. */
export function ProductMenu({ onPick }: { onPick: (query: string) => void }) {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="probar-con" className="wrap grid items-center gap-x-14 gap-y-5 pt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:pt-16">
      <div>
        <h2 id="probar-con" className="text-lg font-semibold tracking-normal text-plum-600">¿Querés ver cómo funciona? Probá con uno de estos</h2>
        <ul className="mt-3 lg:mt-2">
          {PRODUCTS.map((product, i) => (
            <li key={product.query}>
              <button
                type="button"
                onClick={() => onPick(product.query)}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className={`flex min-h-[64px] w-full items-center gap-4 text-left font-display text-[27px] font-bold leading-tight tracking-[-0.03em] transition-colors lg:min-h-0 lg:py-1 lg:text-[58px] xl:text-[68px] ${
                  i === active ? 'lg:text-plum-900' : 'lg:text-plum-400'
                }`}
              >
                <svg viewBox="-90 -100 180 190" className={`h-14 w-14 shrink-0 rounded-xl p-1 lg:hidden ${product.tone}`} aria-hidden="true">{product.art}</svg>
                {product.label}
                <ArrowRight className={`ml-auto h-6 w-6 shrink-0 text-plum-900 transition-opacity lg:ml-0 lg:h-11 lg:w-11 ${i === active ? '' : 'lg:opacity-0'}`} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative hidden aspect-square overflow-hidden rounded-[28px] lg:block" aria-hidden="true">
        {PRODUCTS.map((product, i) => (
          <div key={product.query} className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${product.tone} ${i === active ? 'opacity-100' : 'opacity-0'}`}>
            <svg viewBox="-110 -120 220 220" className="h-full w-full">{product.art}</svg>
          </div>
        ))}
      </div>
    </section>
  );
}
