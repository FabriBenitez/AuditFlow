'use client';

import React, { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { FourPillarsPlan, PillarVideoItem, ContentPillarType } from '@/types';
import { PILLARS } from '@/lib/pillars';
import { CopyButton } from '@/components/ui/CopyButton';
import { PageBand } from '@/components/ui/PageBand';
import { PLATFORM_NAME, PlatformIcon } from '@/components/ui/PlatformIcon';
import { VideoPlayer } from '@/components/ui/VideoPlayer';

const REFERENCE_SOURCE: Record<string, string> = {
  live_search: 'Videos de referencia en vivo',
  custom_video: 'Tu video de referencia',
};

/** Los textos de la IA a veces ya vienen entre comillas. */
const unquote = (text: string) => text.trim().replace(/^["“”]+|["“”]+$/g, '');

function ReferenceVideo({ reference }: { reference: NonNullable<PillarVideoItem['referenceVideo']> }) {
  const originalUrl = reference.originalUrl || reference.embedUrl?.replace('/embed/', '/video/');
  return (
    <div className="space-y-4">
      {reference.videoUrl ? (
        <VideoPlayer key={reference.videoUrl} src={reference.videoUrl} poster={reference.coverUrl} />
      ) : reference.embedUrl ? (
        <iframe
          src={reference.embedUrl.replace('autoplay=1&', '')}
          title={reference.title}
          className="aspect-[9/16] w-full rounded-2xl border-0 bg-plum-950"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="flex aspect-[9/16] items-center justify-center rounded-2xl bg-cream-200 p-6 text-center text-plum-600">Vista previa no disponible</div>
      )}
      <div className="text-[15px]">
        <p className="flex items-center gap-2 font-semibold">
          <PlatformIcon platform={reference.platform} className="h-4 w-4 shrink-0" />
          <span className="min-w-0 truncate">{reference.creator}</span>
        </p>
        <p className="mt-0.5 text-plum-600">
          {PLATFORM_NAME[reference.platform]}, {reference.views} vistas, {reference.likes} me gusta
        </p>
        <h3 className="mt-4 text-lg font-bold">Por qué funcionó</h3>
        <p className="mt-1 text-plum-700">{reference.whyItWorked}</p>
        <h3 className="mt-4 text-lg font-bold">Su gancho</h3>
        <p className="mt-1 text-plum-700">{reference.hookExplanation}</p>
        {originalUrl && (
          <a href={originalUrl} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-flex min-h-[44px] items-center gap-1.5">
            Abrir el original <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}

interface FourPillarsViewProps {
  plan: FourPillarsPlan;
  onNewPlan?: () => void;
  onSaveToTracker?: () => void;
}

export function FourPillarsView({ plan, onNewPlan, onSaveToTracker }: FourPillarsViewProps) {
  const [activePillar, setActivePillar] = useState<ContentPillarType>('education');
  const item = plan[activePillar];
  const hook = item.hook0to3s;

  const script = [
    `VIDEO: ${item.title}`,
    `GANCHO (0-3s):\n"${unquote(hook.spokenText)}"\nAcción: ${hook.visualAction}\nTexto en pantalla: ${hook.onScreenText}`,
    ...item.scriptOutline.map((s) => `${s.section} (${s.time}):\n"${unquote(s.whatToSay)}"\nQué mostrar: ${s.whatToShow}`),
    `CIERRE:\n"${unquote(item.callToAction.spokenCta)}"\nTexto en pantalla: ${item.callToAction.onScreenText}`,
  ].join('\n\n');

  return (
    <div>
      <PageBand
        title={plan.entityName}
        lead={[
          plan.nicheLabel,
          REFERENCE_SOURCE[plan.referenceVideoSource || ''] || 'Videos de ejemplo, no en vivo',
          plan.competitorProfile && `Referencia: ${plan.competitorProfile}`,
        ].filter(Boolean).join('. ') + '.'}
      >
        <div className="flex shrink-0 flex-wrap gap-2">
          {onSaveToTracker && (
            <button type="button" onClick={onSaveToTracker} className="btn-cream btn-press">Guardar en Mi plan</button>
          )}
          {onNewPlan && (
            <button type="button" onClick={onNewPlan} className="btn btn-press bg-plum-700 text-cream-50 hover:bg-plum-600">Crear otro plan</button>
          )}
        </div>
      </PageBand>

      <div className="wrap pt-6 lg:pt-8">
        <div role="group" aria-label="Los 4 videos del plan" className="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4">
          {PILLARS.map((p) => {
            const isActive = activePillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActivePillar(p.id)}
                className={`btn-press flex min-w-0 flex-col rounded-2xl p-4 text-left lg:min-h-[128px] lg:p-5 ${
                  isActive ? p.tone : 'border border-plum-900/15 bg-cream-50 hover:border-plum-900/50'
                }`}
              >
                <span className="break-words text-[17px] font-bold leading-tight lg:text-xl">{p.label}</span>
                <span className="mt-1 text-sm opacity-80 lg:hidden">{p.purpose}</span>
                <span className="mt-2 line-clamp-2 hidden text-[15px] leading-snug opacity-85 lg:block">{plan[p.id].title}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <article className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <h2 className="text-[28px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[34px]">{item.title}</h2>
              <CopyButton key={item.id} text={script} label="Copiar guion" primary className="self-start" />
            </div>

            <section className="mt-6 rounded-2xl bg-fir-700 p-6 text-cream-50 lg:p-8">
              <h3 className="text-[15px] font-semibold text-fir-100">Decí esto en los primeros 3 segundos</h3>
              <p className="mt-2 font-display text-[24px] font-semibold leading-[1.2] lg:text-[32px]">&ldquo;{unquote(hook.spokenText)}&rdquo;</p>
              <dl className="mt-6 grid gap-4 border-t border-cream-50/20 pt-5 text-[15px] sm:grid-cols-3">
                <div>
                  <dt className="text-fir-200">Qué hacés</dt>
                  <dd className="mt-0.5">{hook.visualAction}</dd>
                </div>
                <div>
                  <dt className="text-fir-200">Texto en pantalla</dt>
                  <dd className="mt-0.5 font-semibold">{hook.onScreenText}</dd>
                </div>
                <div>
                  <dt className="text-fir-200">Por qué engancha</dt>
                  <dd className="mt-0.5">{hook.psychologicalTrigger}</dd>
                </div>
              </dl>
            </section>

            <section className="mt-9">
              <h3 className="text-2xl font-bold">El guion</h3>
              <ol className="mt-3 border-t border-plum-900/15">
                {item.scriptOutline.map((sec, i) => (
                  <li key={i} className="grid gap-x-6 gap-y-1 border-b border-plum-900/15 py-5 sm:grid-cols-[130px_minmax(0,1fr)]">
                    <div>
                      <span className="font-semibold">{sec.section}</span>
                      <span className="ml-2 text-[15px] tabular-nums text-plum-600 sm:ml-0 sm:block">{sec.time}</span>
                    </div>
                    <div>
                      <p className="text-lg font-medium leading-snug">&ldquo;{unquote(sec.whatToSay)}&rdquo;</p>
                      <p className="mt-1.5 text-[15px] text-plum-600">Mostrá: {sec.whatToShow}</p>
                    </div>
                  </li>
                ))}
                <li className="grid gap-x-6 gap-y-1 border-b border-plum-900/15 py-5 sm:grid-cols-[130px_minmax(0,1fr)]">
                  <span className="font-semibold text-fir-700">Cierre</span>
                  <div>
                    <p className="text-lg font-medium leading-snug">&ldquo;{unquote(item.callToAction.spokenCta)}&rdquo;</p>
                    <p className="mt-1.5 text-[15px] text-plum-600">Texto en pantalla: {item.callToAction.onScreenText}</p>
                  </div>
                </li>
              </ol>
            </section>

            <section className="mt-9">
              <h3 className="text-2xl font-bold">Para grabarlo con tu celular</h3>
              <dl className="mt-4 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {[
                  ['Ángulo', item.directorNotes.shotAngle],
                  ['Luz', item.directorNotes.domesticLighting],
                  ['Ritmo y cortes', item.directorNotes.pacingAndCuts],
                  ['Audio', item.directorNotes.recommendedSoundtrack],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="font-semibold">{label}</dt>
                    <dd className="mt-0.5 text-[15px] text-plum-700">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="notice mt-6">
                <strong>No empieces saludando.</strong> Evitá &ldquo;Hola a todos, hoy les vengo a hablar de…&rdquo; y las cortinas con logo. Arrancá directo con el gancho, con el celular ya en movimiento, y cortá cada 2 segundos.
              </div>
            </section>
          </article>

          <aside className="mx-auto w-full max-w-[320px] lg:sticky lg:top-24">
            <h2 className="mb-3 text-xl font-bold">Video de referencia</h2>
            {item.referenceVideo ? (
              <ReferenceVideo reference={item.referenceVideo} />
            ) : (
              <p className="panel p-5 text-[15px] text-plum-600">Este video no tiene una referencia.</p>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
