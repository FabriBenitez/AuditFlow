'use client';

import React, { useState } from 'react';
import { CURATED_VIRAL_BENCHMARKS } from '@/lib/viralRecommendationsData';
import { PILLARS, PILLAR_BY_ID } from '@/lib/pillars';
import { BusinessArchetype, ViralRecommendedVideo } from '@/types';
import { PillarMark } from '@/components/ui/PillarMark';
import type { ReplicateTarget } from './ReplicatePanel';

const NICHE_FILTERS: { id: BusinessArchetype | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos los rubros' },
  { id: 'ecommerce_physical', label: 'Tienda o producto físico' },
  { id: 'saas_tech_digital', label: 'Producto digital' },
  { id: 'personal_brand_creator', label: 'Marca personal' },
  { id: 'local_gastro_retail', label: 'Gastronomía o local' },
  { id: 'b2b_services_high_ticket', label: 'Servicios profesionales' }
];

/** Los formatos, en el orden de las 4 bases. */
const FORMATS = PILLARS.flatMap((p) => CURATED_VIRAL_BENCHMARKS.filter((v) => v.pillar === p.id));

const toTarget = (format: ViralRecommendedVideo): ReplicateTarget => ({
  id: format.id,
  title: format.title,
  noviceTip: format.noviceProTip || format.remixFormula
});

/** El gancho escrito sobre un cuadro vertical, como se vería en el video. */
function FormatFrame({ format, className = '' }: { format: ViralRecommendedVideo; className?: string }) {
  const pillar = PILLAR_BY_ID[format.pillar];
  return (
    <div className={`flex flex-col justify-between gap-6 rounded-[20px] p-6 ${pillar.tone} ${className}`}>
      <span className="font-semibold">{pillar.label}</span>
      <PillarMark pillar={format.pillar} className="min-h-0 w-full flex-1" />
      <p className="font-display text-[23px] font-semibold leading-[1.25] xl:text-[27px]">{format.hook0to3s.hookText}</p>
    </div>
  );
}

export function FormatPicker({ onUse }: { onUse: (target: ReplicateTarget) => void }) {
  const [niche, setNiche] = useState<BusinessArchetype | 'all'>('all');
  const [selectedId, setSelectedId] = useState(FORMATS[0].id);

  const formats = FORMATS.filter((f) => niche === 'all' || f.niche === niche);
  const selected = formats.find((f) => f.id === selectedId) ?? formats[0];

  return (
    <section className="wrap pt-10 lg:pt-14" aria-labelledby="formatos">
      <h2 id="formatos" className="text-[28px] font-bold leading-tight tracking-[-0.02em] lg:text-[34px]">Formatos para empezar</h2>
      <p className="mt-1 max-w-[62ch] text-plum-600">
        Son ejemplos para inspirarte, no videos en vivo. Para ver videos reales, buscá tu producto arriba.
      </p>
      <select
        aria-label="Rubro"
        value={niche}
        onChange={(e) => setNiche(e.target.value as BusinessArchetype | 'all')}
        className="field mt-5 min-h-[44px] py-2 sm:w-auto"
      >
        {NICHE_FILTERS.map((n) => (
          <option key={n.id} value={n.id}>{n.label}</option>
        ))}
      </select>

      {!selected ? (
        <p className="panel mt-6 px-6 py-12 text-center text-plum-600">Todavía no hay un ejemplo para ese rubro.</p>
      ) : (
        <>
          {/* Computadora: lista de ganchos y el elegido al lado */}
          <div className="mt-6 hidden items-start gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_250px_240px] xl:grid-cols-[minmax(0,1fr)_280px_300px] xl:gap-10">
            <ul className="border-t border-plum-900/15">
              {formats.map((format) => (
                <li key={format.id} className="border-b border-plum-900/15">
                  <button
                    type="button"
                    aria-pressed={format.id === selected.id}
                    onClick={() => setSelectedId(format.id)}
                    className="group flex w-full items-baseline justify-between gap-6 px-4 py-4 text-left transition-colors hover:bg-cream-50/60 aria-pressed:bg-cream-50"
                  >
                    <span className="font-display text-[19px] font-semibold leading-snug">{format.hook0to3s.hookText}</span>
                    <span className="flex shrink-0 items-center gap-2 text-[15px] text-plum-600">
                      {PILLAR_BY_ID[format.pillar].label}
                      <span className={`h-3 w-3 rounded-full ${PILLAR_BY_ID[format.pillar].dot}`} aria-hidden="true" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <FormatFrame format={selected} className="aspect-[9/16] w-full lg:sticky lg:top-24" />
            <div className="lg:sticky lg:top-24" aria-live="polite">
              <h3 className="text-xl font-bold">Cómo se graba</h3>
              <p className="mt-2 text-plum-700">{selected.remixFormula}</p>
              <h3 className="mt-6 text-xl font-bold">Por qué engancha</h3>
              <p className="mt-2 text-plum-700">{selected.keyTakeaway}</p>
              <button type="button" onClick={() => onUse(toTarget(selected))} className="btn-primary mt-7 w-full">
                Usar este formato
              </button>
            </div>
          </div>

          {/* Celular: los cuadros se pasan con el dedo */}
          <ul className="no-scrollbar -mx-4 mt-5 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:hidden">
            {formats.map((format) => (
              <li key={format.id} className="flex w-[74vw] max-w-[290px] shrink-0 snap-start flex-col">
                <FormatFrame format={format} className="aspect-[4/5]" />
                <p className="mt-4 text-[15px] text-plum-700">{format.remixFormula}</p>
                <div className="mt-auto pt-4">
                  <button type="button" onClick={() => onUse(toTarget(format))} className="btn-outline w-full">Usar este formato</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
