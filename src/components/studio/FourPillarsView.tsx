'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { FourPillarsPlan, PillarVideoItem, ContentPillarType } from '@/types';
import { PILLAR_BY_ID } from '@/lib/pillars';
import { readRecorded, saveRecorded } from '@/lib/remembered';
import { weekFor } from '@/lib/weekPlan';
import { DayMark } from './WeekBoard';
import { TRADE_PHOTOS, unsplash } from '@/lib/photos';
import { Photo } from '@/components/ui/Photo';
import { CopyButton } from '@/components/ui/CopyButton';
import { PageBand } from '@/components/ui/PageBand';
import { PLATFORM_NAME, PlatformIcon } from '@/components/ui/PlatformIcon';
import { ScriptTimeline, type ScriptBeat } from '@/components/ui/ScriptTimeline';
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
  const [activePillar, setActivePillar] = useState<ContentPillarType>(() => weekFor(plan.goal ?? 'sales')[0].pillar);
  const week = weekFor(plan.goal ?? 'sales');
  const [recorded, setRecorded] = useState<string[]>([]);
  useEffect(() => {
    setRecorded(readRecorded(plan.id));
    setActivePillar(weekFor(plan.goal ?? 'sales')[0].pillar);
  }, [plan.id, plan.goal]);
  const isRecorded = recorded.includes(activePillar);
  const isWeekDone = week.every(({ pillar }) => recorded.includes(pillar));
  // El que sigue en la semana y todavía no se grabó.
  const activeIndex = week.findIndex(({ pillar }) => pillar === activePillar);
  const next = [...week.slice(activeIndex + 1), ...week.slice(0, activeIndex)].find(({ pillar }) => !recorded.includes(pillar));
  const weekRef = useRef<HTMLDivElement>(null);

  const toggleRecorded = () => {
    const updated = isRecorded ? recorded.filter((p) => p !== activePillar) : [...recorded, activePillar];
    setRecorded(updated);
    saveRecorded(plan.id, updated);
  };
  const openNext = (pillar: ContentPillarType) => {
    setActivePillar(pillar);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    weekRef.current?.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth', block: 'start' });
  };
  const item = plan[activePillar];
  const hook = item.hook0to3s;

  const script = [
    `VIDEO: ${item.title}`,
    `GANCHO (0-3s):\n"${unquote(hook.spokenText)}"\nAcción: ${hook.visualAction}\nTexto en pantalla: ${hook.onScreenText}`,
    ...item.scriptOutline.map((s) => `${s.section} (${s.time}):\n"${unquote(s.whatToSay)}"\nQué mostrar: ${s.whatToShow}`),
    `CIERRE:\n"${unquote(item.callToAction.spokenCta)}"\nTexto en pantalla: ${item.callToAction.onScreenText}`,
  ].join('\n\n');

  const line = (say: string, show: string) => (
    <>
      <p className="text-lg font-medium leading-snug">&ldquo;{unquote(say)}&rdquo;</p>
      <p className="mt-1.5 text-[15px] text-plum-600">{show}</p>
    </>
  );
  const beats: ScriptBeat[] = [
    { label: 'Gancho', time: '0-3s', body: line(hook.spokenText, hook.visualAction) },
    ...item.scriptOutline.map((sec) => ({ label: sec.section, time: sec.time, body: line(sec.whatToSay, `Mostrá: ${sec.whatToShow}`) })),
    { label: 'Cierre', body: line(item.callToAction.spokenCta, `Texto en pantalla: ${item.callToAction.onScreenText}`) },
  ];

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
        <p className="mb-5 text-lg text-plum-700" aria-live="polite">
          <strong className="text-plum-900">{recorded.length} de 4 grabados.</strong> {isWeekDone ? 'Semana completa.' : 'Los días son una sugerencia.'}
        </p>
        <div ref={weekRef} role="group" aria-label="Los 4 videos del plan" className="grid scroll-mt-32 grid-cols-2 gap-x-3 gap-y-5 lg:grid-cols-4 lg:gap-x-4">
          {week.map(({ day, pillar }, i) => {
            const p = PILLAR_BY_ID[pillar];
            const isActive = activePillar === p.id;
            return (
              <div key={p.id} className="min-w-0">
              <DayMark day={day} isLast={i === 3} done={recorded.includes(p.id)} className="mb-3" />
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActivePillar(p.id)}
                className={`btn-press group relative block aspect-[4/3] w-full min-w-0 overflow-hidden rounded-3xl bg-plum-700 text-left text-white ring-plum-900 ring-offset-[3px] ring-offset-cream-50 lg:aspect-[16/11] ${isActive ? 'ring-[3px]' : ''}`}
              >
                <Photo src={plan[p.id].referenceVideo?.coverUrl || unsplash(TRADE_PHOTOS[p.id], 500)} className="transition-transform duration-500 ease-out group-hover:scale-105" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-plum-950/95 via-plum-950/45 to-plum-950/10" />
                <span className="absolute inset-x-0 bottom-0 p-4 lg:p-5">
                  <span className={`mb-2.5 block h-1.5 w-8 rounded-full ${p.dot} ${p.id === 'education' ? 'ring-1 ring-fir-300' : ''}`} aria-hidden="true" />
                  <span className="block break-words font-display text-[17px] font-bold leading-tight lg:text-[22px]">{p.label}</span>
                  <span className="mt-1 line-clamp-2 hidden text-[15px] leading-snug text-cream-100 lg:block">{plan[p.id].title}</span>
                </span>
              </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14">
          <article className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <h2 className="text-[28px] font-bold leading-[1.12] tracking-[-0.02em] lg:text-[34px]">{item.title}</h2>
              <CopyButton key={item.id} text={script} label="Copiar guion" primary className="self-start" />
            </div>

            <section className="mt-6 rounded-[28px] bg-plum-900 p-6 text-cream-50 lg:p-8">
              <h3 className="text-[15px] font-semibold text-plum-200">Decí esto en los primeros 3 segundos</h3>
              <p className="mt-2 font-display text-[24px] font-semibold leading-[1.2] lg:text-[32px]">&ldquo;{unquote(hook.spokenText)}&rdquo;</p>
              <dl className="mt-6 grid gap-4 border-t border-cream-50/20 pt-5 text-[15px] sm:grid-cols-3">
                <div>
                  <dt className="text-plum-300">Qué hacés</dt>
                  <dd className="mt-0.5">{hook.visualAction}</dd>
                </div>
                <div>
                  <dt className="text-plum-300">Texto en pantalla</dt>
                  <dd className="mt-0.5 font-semibold">{hook.onScreenText}</dd>
                </div>
                <div>
                  <dt className="text-plum-300">Por qué engancha</dt>
                  <dd className="mt-0.5">{hook.psychologicalTrigger}</dd>
                </div>
              </dl>
            </section>

            <section className="mt-9">
              <h3 className="text-2xl font-bold">El guion</h3>
              <ScriptTimeline key={item.id} beats={beats} className="mt-4" />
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

            {/* Cierre de cada video: lo hecho y lo que sigue */}
            <section className="mt-10 rounded-[28px] bg-cream-100 p-6 sm:p-8">
              <h3 className="text-2xl font-bold">
                {isWeekDone ? 'Semana completa: grabaste los 4 videos' : isRecorded ? 'Uno menos' : '¿Ya lo grabaste?'}
              </h3>
              <p className="mt-1 text-plum-700">
                {isWeekDone
                  ? 'Publicalos en el orden que ves arriba.'
                  : isRecorded && next
                    ? `Sigue ${PILLAR_BY_ID[next.pillar].label}, para el ${next.day.toLowerCase()}.`
                    : 'Marcalo y seguí con el próximo de la semana.'}
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {!isRecorded && (
                  <button type="button" onClick={toggleRecorded} className="btn-accent">
                    <Check className="h-4 w-4" aria-hidden="true" /> Marcar como grabado
                  </button>
                )}
                {isRecorded && next && (
                  <button type="button" onClick={() => openNext(next.pillar)} className="btn-accent">
                    Ver el próximo <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {isWeekDone && onNewPlan && (
                  <button type="button" onClick={onNewPlan} className="btn-accent">Planificar otra semana</button>
                )}
                {isRecorded && <button type="button" onClick={toggleRecorded} className="link min-h-[44px] px-2">Todavía no lo grabé</button>}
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
