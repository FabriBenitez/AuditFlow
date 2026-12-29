'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { MicroClipTemplate, MicroFormatCategory } from '@/types';
import { CopyButton } from '@/components/ui/CopyButton';

const CATEGORIES: { id: MicroFormatCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'loop_7s_text', label: 'Loops de 7 segundos' },
  { id: 'cameo_dual_role', label: 'Dos personajes' },
  { id: 'cameo_skeptic', label: 'Cliente escéptico' },
  { id: 'match_cut_sensory', label: 'Cortes encadenados' }
];

interface MicroClipsVaultViewProps {
  productName?: string;
}

export function MicroClipsVaultView({ productName = 'tu producto o servicio' }: MicroClipsVaultViewProps) {
  const [clips, setClips] = useState<MicroClipTemplate[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<MicroFormatCategory | 'all'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadClips() {
      try {
        const res = await fetch('/api/studio/micro-clips', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productName })
        });
        if (res.ok) {
          const data = await res.json();
          setClips(data);
        }
      } catch (err) {
        console.error('Error cargando clips:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadClips();
  }, [productName]);

  const filteredClips = selectedCategory === 'all' 
    ? clips 
    : clips.filter(c => c.category === selectedCategory);

  return (
    <div>
      <h2 className="text-2xl font-bold">Videos cortos que se graban rápido</h2>
      <p className="mt-1 max-w-[62ch] text-plum-600">Elegí una plantilla, seguí los pasos con tu celular y copiá las instrucciones.</p>

      <div role="group" aria-label="Tipo de plantilla" className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategory === cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className="choice btn-press min-h-[44px] shrink-0 px-4 text-[15px] font-semibold"
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="py-16 text-center text-plum-600" role="status">Cargando plantillas…</p>
      ) : filteredClips.length === 0 ? (
        <p className="panel mt-6 px-6 py-12 text-center text-plum-600">No pudimos mostrar plantillas de este tipo. Probá con otra opción.</p>
      ) : (
        <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
          {filteredClips.map((clip) => (
            <article key={clip.id} className="panel p-5 sm:p-7">
              <p className="text-[15px] text-plum-600">{clip.categoryLabel}, {clip.durationSeconds}</p>
              <h3 className="mt-1 text-[22px] font-bold leading-tight">{clip.title}</h3>
              <p className="mt-2 text-[15px] text-plum-700">{clip.algorithmicReason}</p>

              <details className="group mt-4 border-t border-plum-900/10">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">
                  Ver los {clip.filmingSteps.length} pasos
                  <ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
              <ol className="border-t border-plum-900/10">
                {clip.filmingSteps.map((step, i) => (
                  <li key={i} className="flex gap-4 border-b border-plum-900/10 py-3 text-[15px]">
                    <span className="w-4 shrink-0 font-bold tabular-nums text-fir-700">{i + 1}</span>
                    <span>{step.replace(/^\d+[.)]\s*/, '')}</span>
                  </li>
                ))}
              </ol>

              {clip.scriptDialogue && (
                <div className="panel-soft mt-5 space-y-3 p-4 text-[15px]">
                  {clip.scriptDialogue.map((line, i) => (
                    <div key={i}>
                      <p className="text-sm text-plum-600"><strong className="text-plum-900">{line.character}</strong>, {line.cameraAngle}</p>
                      <p className="font-medium">{line.dialogue}</p>
                    </div>
                  ))}
                </div>
              )}

              <dl className="mt-5 grid gap-4 text-[15px] sm:grid-cols-2">
                <div>
                  <dt className="font-semibold">Efecto de sonido</dt>
                  <dd className="text-plum-700">{clip.soundAndEditingRecipe.sfxCue}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Música</dt>
                  <dd className="text-plum-700">{clip.soundAndEditingRecipe.musicVibe}</dd>
                </div>
              </dl>
              </details>

              <CopyButton
                text={`PLANTILLA: ${clip.title}\n\nPASOS:\n${clip.filmingSteps.join('\n')}\n\nSFX: ${clip.soundAndEditingRecipe.sfxCue}`}
                label="Copiar instrucciones"
                className="mt-4"
              />
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
