'use client';

import React, { useEffect, useState } from 'react';
import { PILLARS } from '@/lib/pillars';
import { CANDLE_PHOTOS, unsplash } from '@/lib/photos';
import { Photo } from '@/components/ui/Photo';
import { ContentPillarType } from '@/types';

const HOOKS: Record<ContentPillarType, string> = {
  education: 'Si tu vela hace un pozo en el medio, la estás prendiendo mal',
  entertainment: 'Le pedí a mi hermano que adivine el aroma',
  storytelling: 'Hice mi primera vela en una olla prestada',
  conversion: 'Quedan 9 de lavanda antes de la próxima tanda',
};

const STEP_MS = 4500;

/** Un producto de ejemplo en 4 videos: el elegido se abre y muestra cómo empieza. */
export function HeroGallery() {
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(true);
  const [paused, setPaused] = useState(false);

  // Recorre las 4 bases una sola vez y se queda en la primera. Tocar una corta el recorrido.
  useEffect(() => {
    if (!touring || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => {
      const next = (active + 1) % PILLARS.length;
      setActive(next);
      if (next === 0) setTouring(false);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [active, touring, paused]);

  return (
    <figure onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div role="group" aria-label="Ejemplo: 4 videos para vender velas" className="flex h-[380px] [container-type:inline-size] gap-2 sm:h-[440px] lg:h-[500px] lg:gap-3">
        {PILLARS.map((p, i) => {
          const open = i === active;
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={open}
              aria-label={`${p.label}: ${HOOKS[p.id]}`}
              onClick={() => {
                setTouring(false);
                setActive(i);
              }}
              style={{ flexGrow: open ? 1 : 0 }}
              className="group relative min-w-0 basis-11 overflow-hidden rounded-2xl bg-plum-700 text-left transition-[flex-grow] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] sm:basis-16 lg:basis-[68px]"
            >
              <Photo src={unsplash(CANDLE_PHOTOS[p.id], 800)} eager />
              <span
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-300 ${
                  open
                    ? 'bg-gradient-to-t from-plum-950/90 via-plum-950/30 to-transparent'
                    : 'bg-plum-950/35 group-hover:bg-plum-950/10'
                }`}
              />
              {/* El ancho del texto es el del panel ya abierto, así no se reacomoda mientras crece. */}
              {open ? (
                <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6">
                  <span className="hero-caption block w-[calc(100cqw-188px)] sm:w-[min(300px,calc(100cqw-264px))] lg:w-[min(300px,calc(100cqw-288px))]">
                    <span className="flex items-center gap-2 text-[15px] font-semibold text-cream-50">
                      <span className={`h-2.5 w-2.5 rounded-full ring-1 ring-cream-50/60 ${p.dot}`} />
                      {p.label}
                    </span>
                    <span className="mt-2 block font-display text-[20px] font-semibold leading-[1.18] text-white sm:text-[24px] xl:text-[28px]">{HOOKS[p.id]}</span>
                  </span>
                </span>
              ) : (
                <span className={`absolute bottom-5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full ring-2 ring-cream-50/80 ${p.dot}`} />
              )}
            </button>
          );
        })}
      </div>
      <figcaption className="mt-3 text-[15px] text-plum-300">Ejemplo: cuatro videos distintos para vender velas.</figcaption>
    </figure>
  );
}
