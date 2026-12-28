'use client';

import React, { useRef, useState } from 'react';
import { RawIdeaInput, RefinedIdeaKit, EmotionalVibe, EmotionalVibeOption } from '@/types';
import { CopyButton } from '@/components/ui/CopyButton';

const EMOTIONAL_VIBES: EmotionalVibeOption[] = [
  {
    id: 'energy_hype',
    label: 'Energía & Adrenalina',
    emoji: '⚡',
    description: 'Cortes rápidos cada 1.2s, beat ascendente, movimiento hacia la cámara.',
    visualStyle: 'Tomas directas, micro-zooms en palabras clave, iluminación contrastada.',
    audioPacing: 'Beat acelerado de alta frecuencia sin silencios muertos.'
  },
  {
    id: 'peace_minimal',
    label: 'Paz & Minimalismo',
    emoji: '🌿',
    description: 'Cortes lentos y serenos (3-4s), luz suave natural, música lofi.',
    visualStyle: 'Fondos ordenados y limpios, movimientos de cámara suaves y lentos.',
    audioPacing: 'Voz pausada y tranquila, música lofi acústica a volumen bajo.'
  },
  {
    id: 'vulnerability_raw',
    label: 'Vulnerabilidad & Confianza',
    emoji: '🤍',
    description: 'Plano cerrado a los ojos, iluminación tenue lateral, tono confesional.',
    visualStyle: 'Primer plano sincero, sentado relajado, mirando fijo al lente.',
    audioPacing: 'Tono íntimo y honesto, sin música o piano sutil de fondo.'
  },
  {
    id: 'urgency_alert',
    label: 'Urgencia & Advertencia',
    emoji: '⚠️',
    description: 'Rompe-patrón agresivo en 0.5s, textos neón en Safe Zone.',
    visualStyle: 'Movimiento rápido acercándote al lente, señalando con el dedo.',
    audioPacing: 'Tono imperativo y directo, música de tensión dramática.'
  },
  {
    id: 'humor_relatable',
    label: 'Humor & Sarcasmo',
    emoji: '🎭',
    description: 'Contraste entre expectativa y realidad, remate seco e ironía.',
    visualStyle: 'Cambio de ángulo cómico, silencios incómodos de 0.5s.',
    audioPacing: 'Sonido "pop" o "whoosh", música juguetona con cortes súbitos.'
  }
];

export function IdeaLabView() {
  const [rawIdea, setRawIdea] = useState('');
  const [selectedVibe, setSelectedVibe] = useState<EmotionalVibe>('energy_hype');
  const [isLoading, setIsLoading] = useState(false);
  const [refinedKit, setRefinedKit] = useState<RefinedIdeaKit | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ideaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawIdea.trim()) {
      setError('Contanos tu idea primero, aunque sea en una frase.');
      ideaRef.current?.focus();
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/studio/idea-lab', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawThought: rawIdea,
          targetVibe: selectedVibe,
        } as RawIdeaInput)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Error al refinar la idea.');
      setRefinedKit(data as RefinedIdeaKit);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'Error al refinar la idea.');
    } finally {
      setIsLoading(false);
    }
  };

  const scriptText = refinedKit
    ? `TITULO: ${refinedKit.hookTitle}\n\nGANCHO:\n"${refinedKit.hook0to3s.spokenText}"\nVisual: ${refinedKit.hook0to3s.visualAction}\nTexto: ${refinedKit.hook0to3s.onScreenText}\n\n${refinedKit.development
        .map((step) => `${step.title} (${step.durationSeconds}):\n"${step.spokenText}"\nVisual: ${step.visualAction}`)
        .join('\n\n')}\n\nCTA: ${refinedKit.callToAction}`
    : '';

  return (
    <div className="space-y-10">
      <form onSubmit={handleSubmit} className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
        <div>
          <label htmlFor="idea" className="block font-display text-2xl font-bold">Contanos tu idea como te salga</label>
          <p className="mt-1 text-plum-600">Sin preocuparte por el orden. La convertimos en un guion con planos y luz.</p>
          <textarea
            ref={ideaRef}
            id="idea"
            name="idea"
            aria-invalid={Boolean(error) && !rawIdea.trim()}
            aria-describedby={error ? 'idea-error' : undefined}
            value={rawIdea}
            onChange={(e) => setRawIdea(e.target.value)}
            placeholder="Quiero contar que comprar zapatillas caras sin saber cómo pisás es tirar la plata, pero que sea divertido."
            rows={9}
            className="field mt-4"
          />
        </div>

        <div role="group" aria-labelledby="idea-clima">
          <h2 id="idea-clima" className="text-2xl font-bold">Qué tiene que transmitir</h2>
          <div className="mt-4 space-y-2">
            {EMOTIONAL_VIBES.map((vibe) => (
              <button
                key={vibe.id}
                type="button"
                aria-pressed={selectedVibe === vibe.id}
                onClick={() => setSelectedVibe(vibe.id)}
                className="choice btn-press block w-full px-4 py-3"
              >
                <span className="block font-semibold">{vibe.label}</span>
                <span className="block text-[15px] opacity-80">{vibe.description}</span>
              </button>
            ))}
          </div>
          {error && <p id="idea-error" role="alert" className="notice-error mt-4">{error}</p>}
          <button type="submit" disabled={isLoading} className="btn-primary btn-press mt-5 w-full sm:w-auto">
            {isLoading ? 'Armando el guion…' : 'Convertir en guion'}
          </button>
        </div>
      </form>

      {refinedKit && (
        <article className="border-t border-plum-900/15 pt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <h2 className="text-[30px] font-bold leading-tight tracking-[-0.02em]">{refinedKit.hookTitle}</h2>
            <CopyButton key={refinedKit.id} text={scriptText} label="Copiar guion" primary className="self-start" />
          </div>

          <section className="mt-6 rounded-2xl bg-plum-900 p-6 text-cream-50 lg:p-8">
            <h3 className="text-[15px] font-semibold text-plum-200">Decí esto en los primeros 3 segundos</h3>
            <p className="mt-2 font-display text-[24px] font-semibold leading-[1.2] lg:text-[32px]">&ldquo;{refinedKit.hook0to3s.spokenText}&rdquo;</p>
            <dl className="mt-6 grid gap-4 border-t border-cream-50/20 pt-5 text-[15px] sm:grid-cols-2">
              <div>
                <dt className="text-plum-300">Qué hacés</dt>
                <dd>{refinedKit.hook0to3s.visualAction}</dd>
              </div>
              <div>
                <dt className="text-plum-300">Texto en pantalla</dt>
                <dd className="font-semibold">{refinedKit.hook0to3s.onScreenText}</dd>
              </div>
            </dl>
          </section>

          <ol className="mt-6 border-t border-plum-900/15">
            {refinedKit.development.map((step) => (
              <li key={step.step} className="grid gap-x-6 gap-y-1 border-b border-plum-900/15 py-5 sm:grid-cols-[180px_minmax(0,1fr)]">
                <div>
                  <span className="font-semibold">{step.title}</span>
                  <span className="block text-[15px] text-plum-600">{step.durationSeconds}</span>
                </div>
                <div>
                  <p className="text-lg font-medium leading-snug">&ldquo;{step.spokenText}&rdquo;</p>
                  <p className="mt-1.5 text-[15px] text-plum-600">Mostrá: {step.visualAction}</p>
                </div>
              </li>
            ))}
            <li className="grid gap-x-6 border-b border-plum-900/15 py-5 sm:grid-cols-[180px_minmax(0,1fr)]">
              <span className="font-semibold text-fir-700">Cierre</span>
              <p className="text-lg font-medium leading-snug">&ldquo;{refinedKit.callToAction}&rdquo;</p>
            </li>
          </ol>

          <dl className="mt-7 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Luz y lugar', refinedKit.lightingAndSet],
              ['Planos', refinedKit.cameraAngles.join(', ')],
              ['Ritmo de edición', refinedKit.editingFormula.cutFrequency],
              ['Efectos y audio', refinedKit.editingFormula.sfxSuggestions.join(', ')]
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-0.5 text-[15px] text-plum-700">{value}</dd>
              </div>
            ))}
          </dl>
        </article>
      )}
    </div>
  );
}
