'use client';

import React, { useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { useSessionState } from '@/lib/hooks/useSessionState';
import { ResolvedVideo, VideoCreativeAudit } from '@/types';
import { PLATFORM_NAME, PlatformIcon } from '@/components/ui/PlatformIcon';
import { VideoPlayer } from '@/components/ui/VideoPlayer';

const DEMO_PRESETS = [
  { label: 'TikTok', url: 'https://www.tiktok.com/@tiktok/video/7106594312292453675' },
  { label: 'Reel de Instagram', url: 'https://www.instagram.com/reel/C_q8XqXsq7c/' }
];

const compact = new Intl.NumberFormat('es-AR', { notation: 'compact', maximumFractionDigits: 1 });
const formatMetric = (value?: number) => (value ? compact.format(value) : 'Sin dato');

const unquote = (text: string) => text.trim().replace(/^["“”]+|["“”]+$/g, '');

export function VideoInspector() {
  const [videoUrl, setVideoUrl] = useState('');
  const [isResolving, setIsResolving] = useState(false);
  const [isAuditing, setIsAuditing] = useState(false);
  const [resolvedVideo, setResolvedVideo] = useSessionState<ResolvedVideo>('pegala_auditoria_video');
  const [audit, setAudit] = useSessionState<VideoCreativeAudit>('pegala_auditoria_resultado');
  const [error, setError] = useState<string | null>(null);
  const urlInputRef = useRef<HTMLInputElement>(null);

  // Handle URL Resolve
  const handleResolve = async (urlToResolve?: string) => {
    const targetUrl = (urlToResolve || videoUrl).trim();
    if (!targetUrl) {
      setError('Pegá el link de un TikTok o de un Reel de Instagram.');
      urlInputRef.current?.focus();
      return;
    }

    setError(null);
    setIsResolving(true);
    setAudit(null);

    try {
      const res = await fetch('/api/video/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo cargar el video.');

      setResolvedVideo(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al procesar el enlace.');
    } finally {
      setIsResolving(false);
    }
  };

  // Request AI Audit
  const handleAuditVideo = async () => {
    if (!resolvedVideo) return;
    setIsAuditing(true);
    setError(null);

    try {
      const res = await fetch('/api/video/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ video: resolvedVideo })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en la auditoría con IA.');

      setAudit(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al analizar el video.');
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleResolve();
          }}
          className="flex flex-col gap-2 rounded-2xl border border-plum-900/10 bg-cream-50 p-2 focus-within:border-fir-600 focus-within:ring-2 focus-within:ring-fir-600/25 sm:flex-row"
        >
          <input
            ref={urlInputRef}
            type="text"
            name="link"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="go"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'auditoria-video-error' : undefined}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Link del TikTok o Reel"
            aria-label="Link del video"
            className="h-12 w-full min-w-0 shrink-0 bg-transparent sm:w-auto sm:flex-1 sm:shrink px-4 text-[17px] placeholder:text-plum-500 focus:outline-none"
          />
          <button type="submit" disabled={isResolving} className="btn-primary btn-press h-12 shrink-0">
            {isResolving ? 'Cargando…' : 'Cargar video'}
          </button>
        </form>
        <div className="mt-2 flex flex-wrap items-center gap-x-5">
          <span className="text-plum-600">Probá con un ejemplo</span>
          {DEMO_PRESETS.map((p) => (
            <button
              key={p.url}
              type="button"
              onClick={() => {
                setVideoUrl(p.url);
                handleResolve(p.url);
              }}
              className="link min-h-[44px]"
            >
              {p.label}
            </button>
          ))}
        </div>
        {error && <p id="auditoria-video-error" role="alert" className="notice-error mt-3">{error}</p>}
      </div>

      {!resolvedVideo && (
        <section aria-labelledby="que-revisa">
          <h2 id="que-revisa" className="text-2xl font-bold">Qué miramos, segundo a segundo</h2>
          {/* Una línea de tiempo: cada tramo del video y lo que se revisa ahí */}
          <ol className="mt-5 grid gap-1 sm:grid-cols-[1fr_2fr_1fr]">
            {[
              ['0 a 3 segundos', 'El gancho', 'Qué se ve y qué se dice antes de que la persona siga de largo.', 'bg-fir-700 text-cream-50 rounded-t-2xl sm:rounded-tr-none sm:rounded-l-2xl'],
              ['El medio', 'Ritmo, audio y luz', 'Cada cuánto corta, si se entiende sin esfuerzo y cómo está iluminado. Cada punto lleva su puntaje.', 'bg-plum-900 text-cream-50'],
              ['El final', 'El llamado', 'Qué le pide a quien miró hasta ahí.', 'bg-plum-200 text-plum-900 rounded-b-2xl sm:rounded-bl-none sm:rounded-r-2xl']
            ].map(([when, title, text, tone]) => (
              <li key={title} className={`flex flex-col p-6 lg:min-h-[210px] lg:p-7 ${tone}`}>
                <span className="text-[15px] opacity-85">{when}</span>
                <h3 className="mt-1 text-[22px] font-bold leading-tight">{title}</h3>
                <p className="mt-2 max-w-[44ch] text-[15px] opacity-90">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 max-w-[62ch] text-lg">Después te armamos tu versión: un guion paso a paso para grabarlo con lo que vendés.</p>
        </section>
      )}

      {resolvedVideo && (
        <div className="grid items-start gap-10 border-t border-plum-900/15 pt-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-14">
          <aside className="mx-auto w-full max-w-[320px] space-y-4 lg:sticky lg:top-24">
            {resolvedVideo.platform === 'tiktok' && resolvedVideo.videoUrl ? (
              <VideoPlayer key={resolvedVideo.videoUrl} src={resolvedVideo.videoUrl} poster={resolvedVideo.coverUrl} />
            ) : (
              <iframe
                src={resolvedVideo.embedUrl}
                title={resolvedVideo.title || 'Video'}
                className="aspect-[9/16] w-full rounded-2xl border-0 bg-plum-950"
                allowFullScreen
              />
            )}
            <div>
              <p className="flex items-center gap-2 font-semibold">
                <PlatformIcon platform={resolvedVideo.platform} className="h-4 w-4 shrink-0" />
                <span className="min-w-0 truncate">@{resolvedVideo.author.username}</span>
              </p>
              <p className="mt-1 line-clamp-3 break-words text-[15px] text-plum-700">{resolvedVideo.title}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {[
                  ['Vistas', resolvedVideo.metrics.views],
                  ['Me gusta', resolvedVideo.metrics.likes],
                  ['Comentarios', resolvedVideo.metrics.comments],
                  ['Compartidos', resolvedVideo.metrics.shares]
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <dt className="text-sm text-plum-600">{label}</dt>
                    <dd className="text-lg font-bold tabular-nums">{formatMetric(value as number | undefined)}</dd>
                  </div>
                ))}
              </dl>
              <a href={resolvedVideo.originalUrl} target="_blank" rel="noopener noreferrer" className="link mt-3 inline-flex min-h-[44px] items-center gap-1.5">
                Abrir en {resolvedVideo.platform === 'tiktok' ? 'TikTok' : 'Instagram'} <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </aside>

          <div className="min-w-0">
            {!audit ? (
              <div className="rounded-2xl bg-plum-900 p-6 text-cream-100 sm:p-10">
                <h2 className="text-[30px] font-bold leading-tight tracking-[-0.02em]">El {PLATFORM_NAME[resolvedVideo.platform]} ya está cargado</h2>
                <p className="mt-2 max-w-[52ch] text-plum-200 lg:text-lg">
                  La auditoría revisa el gancho, el ritmo, el audio y la luz, y te arma una versión para tu negocio.
                </p>
                <button type="button" onClick={handleAuditVideo} disabled={isAuditing} className="btn-cream btn-press mt-6">
                  {isAuditing ? 'Auditando…' : 'Auditar este video'}
                </button>
              </div>
            ) : (
              <AuditResult audit={audit} isAuditing={isAuditing} onRepeat={handleAuditVideo} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AuditResult({ audit, isAuditing, onRepeat }: { audit: VideoCreativeAudit; isAuditing: boolean; onRepeat: () => void }) {
  const { cqsBreakdown, hookAudit, remixBlueprint } = audit;
  const verdict = audit.cqsScore >= 80 ? 'Retiene muy bien' : audit.cqsScore >= 65 ? 'Retiene a medias' : 'Se abandona rápido';

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl bg-plum-900 text-cream-100">
        <div className="grid gap-8 p-6 sm:p-8 md:grid-cols-[190px_minmax(0,1fr)]">
          <div>
            <h2 className="font-sans text-[15px] font-semibold text-plum-200">Calidad del video</h2>
            <p className="font-display text-[84px] font-bold leading-none tracking-[-0.04em] tabular-nums">{audit.cqsScore}</p>
            <p className="text-plum-200">de 100. {verdict}.</p>
          </div>
          <dl className="space-y-4 self-center">
            {([
              ['Ritmo de cortes', cqsBreakdown.visualPacing, 30],
              ['Audio', cqsBreakdown.audioClarity, 25],
              ['Luz y encuadre', cqsBreakdown.lightingFraming, 25],
              ['Llamado a la acción', cqsBreakdown.ctaStrength, 20]
            ] as const).map(([label, value, max]) => (
              <div key={label}>
                <div className="flex justify-between text-[15px]">
                  <dt>{label}</dt>
                  <dd className="tabular-nums text-plum-200">{value} de {max}</dd>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-plum-700" aria-hidden="true">
                  <div className="h-full rounded-full bg-cream-100" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 className="text-2xl font-bold">El gancho</h2>
          <span className="text-[15px] tabular-nums text-plum-600">{hookAudit.score} de 100, {hookAudit.verdict}</span>
        </div>
        <p className="mt-2 text-lg">{hookAudit.first3sObservation}</p>
        <p className="mt-1 text-[15px] text-plum-600">Tipo de gancho: {hookAudit.hookType}</p>
        <div className="mt-4 rounded-xl bg-fir-100 p-5 text-fir-900">
          <h3 className="font-semibold">Cómo superarlo</h3>
          <p className="mt-1">{hookAudit.actionableImprovement}</p>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Base: {audit.detectedPillar}</h2>
        <p className="mt-2 max-w-[68ch] text-plum-700">{audit.pillarAnalysis}</p>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Tu versión: {remixBlueprint.angleTitle}</h2>
        <p className="mt-2 max-w-[68ch] text-plum-700">{remixBlueprint.concept}</p>
        <p className="mt-1 text-[15px] text-plum-600">Formato sugerido: {remixBlueprint.suggestedFormat}</p>
        <div className="mt-5 rounded-2xl bg-fir-700 p-6 text-cream-50">
          <h3 className="text-[15px] font-semibold text-fir-100">Decí esto en los primeros 3 segundos</h3>
          <p className="mt-2 font-display text-[24px] font-semibold leading-[1.2] lg:text-[28px]">&ldquo;{unquote(remixBlueprint.hookVariation)}&rdquo;</p>
        </div>
        <ol className="mt-4 border-t border-plum-900/15">
          {remixBlueprint.stepByStepScript.map((step, i) => (
            <li key={i} className="flex gap-4 border-b border-plum-900/15 py-4">
              <span className="w-5 shrink-0 font-bold tabular-nums text-fir-700">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <button type="button" onClick={onRepeat} disabled={isAuditing} className="btn-outline btn-press">
        {isAuditing ? 'Auditando…' : 'Volver a auditar'}
      </button>
    </div>
  );
}
