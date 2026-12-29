'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CURATED_VIRAL_BENCHMARKS } from '@/lib/viralRecommendationsData';
import { PILLARS, PILLAR_BY_ID } from '@/lib/pillars';
import { Photo } from '@/components/ui/Photo';
import { ViralRecommendedVideo } from '@/types';
import type { ReplicateTarget } from './ReplicatePanel';

/** Una base distinta en cada tarjeta mientras se pueda, para que se vean todas de entrada. */
const FORMATS = [0, 1, 2].flatMap((round) =>
  PILLARS.flatMap((p) => CURATED_VIRAL_BENCHMARKS.filter((v) => v.pillar === p.id).slice(round, round + 1))
);

const toTarget = (format: ViralRecommendedVideo): ReplicateTarget => ({
  id: format.id,
  title: format.title,
  cover: format.coverUrl,
  noviceTip: `${format.remixFormula} ${format.noviceProTip ?? ''}`.trim(),
});

function Caption({ text }: { text: string }) {
  return (
    <p className="text-balance font-display text-[24px] font-bold leading-[1.15] text-white">
      {text.split(' ').map((word, i) => (
        <span key={i} className="caption-word" style={{ animationDelay: `${300 + i * 130}ms` }}>{word} </span>
      ))}
    </p>
  );
}

function BaseTag({ format }: { format: ViralRecommendedVideo }) {
  const pillar = PILLAR_BY_ID[format.pillar];
  return (
    <span className="tag self-start bg-white text-plum-900">
      <span className={`h-2 w-2 rounded-full ${pillar.dot}`} aria-hidden="true" />
      {pillar.label}
    </span>
  );
}

/** Ideas de ejemplo: se elige una miniatura y el teléfono muestra cómo arranca. */
export function IdeaStage({ onUse }: { onUse: (target: ReplicateTarget) => void }) {
  const [selected, setSelected] = useState(FORMATS[0]);

  return (
    <section className="wrap pt-14 lg:pt-20" aria-labelledby="ideas">
      <div className="rounded-[32px] bg-cream-100 max-lg:-mx-4 max-lg:rounded-none max-lg:py-10 sm:max-lg:-mx-6 lg:grid lg:grid-cols-[320px_minmax(0,1fr)] lg:items-center lg:gap-14 lg:p-12 xl:gap-20 xl:px-20">
        {/* Teléfono */}
        <div className="hidden lg:block" aria-live="polite">
          <div className="rounded-[46px] bg-plum-950 p-2.5 shadow-lift">
            <div key={selected.id} className="relative flex aspect-[9/18] flex-col justify-between overflow-hidden rounded-[36px] bg-plum-700 p-5">
              <Photo src={selected.coverUrl} />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-950/95 via-plum-950/20 via-50% to-plum-950/40" />
              <div className="relative">
                <div className="h-1 overflow-hidden rounded-full bg-white/30" aria-hidden="true">
                  <div className="story-bar h-full rounded-full bg-white" />
                </div>
                <div className="mt-4 flex"><BaseTag format={selected} /></div>
              </div>
              <div className="relative pb-2"><Caption text={selected.hook0to3s.hookText} /></div>
            </div>
          </div>
        </div>

        <div className="min-w-0">
          <h2 id="ideas" className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] max-lg:px-4 sm:max-lg:px-6 lg:text-[48px]">
            Elegí una idea y hacela tuya
          </h2>
          <p className="mt-3 max-w-[52ch] text-plum-700 max-lg:px-4 sm:max-lg:px-6 lg:text-lg">
            Son ejemplos con fotos ilustrativas. La que elijas se convierte en un guion para tu producto.
          </p>

          <ul className="mt-7 hidden grid-cols-4 gap-3 lg:grid">
            {FORMATS.map((format) => (
              <li key={format.id}>
                <button
                  type="button"
                  aria-pressed={selected.id === format.id}
                  aria-label={`${PILLAR_BY_ID[format.pillar].label}: ${format.hook0to3s.hookText}`}
                  onClick={() => setSelected(format)}
                  className="btn-press group relative block aspect-[4/5] w-full overflow-hidden rounded-[20px] bg-plum-700 ring-plum-900 ring-offset-[3px] ring-offset-cream-100 aria-pressed:ring-[3px]"
                >
                  <Photo src={format.coverUrl} className="transition-transform duration-500 ease-out group-hover:scale-105" />
                  <span className={`absolute left-3 top-3 h-1.5 w-8 rounded-full ring-1 ring-plum-950/20 ${PILLAR_BY_ID[format.pillar].dot}`} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => onUse(toTarget(selected))} className="btn-primary mt-8 hidden min-h-[54px] px-7 text-[17px] lg:inline-flex">
            Adaptar a mi producto <ArrowRight className="h-5 w-5" />
          </button>

          {/* Celular: las ideas se pasan con el dedo */}
          <ul className="no-scrollbar mt-6 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 sm:scroll-px-6 sm:px-6 lg:hidden">
            {FORMATS.map((format) => (
              <li key={format.id} className="relative flex aspect-[9/15] w-[76vw] max-w-[300px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] bg-plum-700 p-4">
                <Photo src={format.coverUrl} />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-950/95 via-plum-950/20 via-60% to-transparent" />
                <div className="relative flex"><BaseTag format={format} /></div>
                <div className="relative">
                  <p className="font-display text-[22px] font-bold leading-[1.16] text-white">{format.hook0to3s.hookText}</p>
                  <button type="button" onClick={() => onUse(toTarget(format))} className="btn-cream mt-4 w-full">Adaptar a mi producto</button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
