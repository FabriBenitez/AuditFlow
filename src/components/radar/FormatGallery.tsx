import React from 'react';
import { ArrowRight } from 'lucide-react';
import { CURATED_VIRAL_BENCHMARKS } from '@/lib/viralRecommendationsData';
import { PILLARS, PILLAR_BY_ID } from '@/lib/pillars';
import { Photo } from '@/components/ui/Photo';
import type { ReplicateTarget } from './ReplicatePanel';

/** Una base distinta en cada tarjeta mientras se pueda, para que se vean todas de entrada. */
const FORMATS = [0, 1, 2].flatMap((round) =>
  PILLARS.flatMap((p) => CURATED_VIRAL_BENCHMARKS.filter((v) => v.pillar === p.id).slice(round, round + 1))
);

/** Ideas de ejemplo en fotos verticales. Al tocar una se abre el guion para adaptarla. */
export function FormatGallery({ onUse }: { onUse: (target: ReplicateTarget) => void }) {
  return (
    <section className="wrap pt-10 lg:pt-14" aria-labelledby="ideas">
      <h2 id="ideas" className="text-[28px] font-bold leading-tight tracking-[-0.02em] lg:text-[34px]">Elegí una idea y hacela tuya</h2>
      <p className="mt-1 max-w-[62ch] text-plum-600">Son ejemplos con fotos ilustrativas. Tocá uno y armamos el guion con tu producto.</p>

      <ul className="no-scrollbar -mx-4 mt-6 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:px-0">
        {FORMATS.map((format) => {
          const pillar = PILLAR_BY_ID[format.pillar];
          return (
            <li key={format.id} className="w-[68vw] max-w-[280px] shrink-0 snap-start lg:w-auto lg:max-w-none">
              <button
                type="button"
                onClick={() =>
                  onUse({
                    id: format.id,
                    title: format.title,
                    cover: format.coverUrl,
                    noviceTip: `${format.remixFormula} ${format.noviceProTip ?? ''}`.trim(),
                  })
                }
                className="btn-press group relative block aspect-[3/4] w-full overflow-hidden rounded-2xl bg-plum-700 text-left"
              >
                <Photo src={format.coverUrl} className="transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-950/95 via-plum-950/45 via-45% to-transparent to-75%" />
                <span className="tag absolute left-3 top-3 bg-white text-plum-900">
                  <span className={`h-2 w-2 rounded-full ${pillar.dot}`} aria-hidden="true" />
                  {pillar.label}
                </span>
                <span className="absolute inset-x-0 bottom-0 block p-4 text-white">
                  <span className="block font-display text-[19px] font-semibold leading-[1.22]">{format.hook0to3s.hookText}</span>
                  <span className="mt-3 flex items-center gap-1.5 text-[15px] font-semibold text-apricot-300">
                    Adaptar a lo mío
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
