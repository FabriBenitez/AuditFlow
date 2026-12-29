'use client';

import React from 'react';
import { ChevronDown, ExternalLink, Eye, Heart, Play, X } from 'lucide-react';
import type { LiveTrendingVideo } from '@/lib/liveViralSearch';
import { PLATFORM_NAME, PlatformIcon } from '@/components/ui/PlatformIcon';
import { VideoCover } from './VideoCover';

interface LiveVideoCardProps {
  video: LiveTrendingVideo;
  /** El primero de cada base: el mejor ubicado para esta cuenta. */
  isRecommended: boolean;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReplicate: () => void;
}

export function LiveVideoCard({ video, isRecommended, isPlaying, onTogglePlay, onReplicate }: LiveVideoCardProps) {
  const isOutlier = Boolean(video.outlierRatio && video.outlierRatio >= 4);

  return (
    <article className="panel flex w-full flex-col overflow-hidden">
      {isPlaying ? (
        <div className="bg-plum-950">
          <div className="aspect-[9/16] w-full">
            {video.videoUrl ? (
              <video src={video.videoUrl} controls autoPlay loop playsInline className="h-full w-full object-contain" />
            ) : (
              <iframe
                src={video.embedUrl}
                title={video.title}
                className="h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </div>
          <button type="button" onClick={onTogglePlay} className="flex min-h-[44px] w-full items-center justify-center gap-2 text-sm font-semibold text-cream-100 hover:bg-plum-800">
            <X className="h-4 w-4" /> Cerrar video
          </button>
        </div>
      ) : (
        <button type="button" onClick={onTogglePlay} aria-label={`Reproducir: ${video.title}`} className="group relative block aspect-[4/5] w-full overflow-hidden bg-plum-800 text-left">
          <VideoCover src={video.coverUrl} platform={video.platform} />
          <span className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {isRecommended && <span className="tag bg-apricot-400 text-plum-900">Empezá por este</span>}
            {video.matchesClientSize ? (
              <span className="tag bg-white text-plum-900">Cuenta como la tuya</span>
            ) : (
              isOutlier && <span className="tag bg-white tabular-nums text-plum-900">{video.outlierRatio}x sus seguidores</span>
            )}
          </span>
          <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-plum-950/90 to-transparent" />
          <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-cream-50">
            <span className="min-w-0">
              <span className="flex items-center gap-3 text-[15px] font-semibold tabular-nums">
                <span className="flex items-center gap-1.5"><Eye className="h-4 w-4" aria-label="Vistas" role="img" /> {video.viewsCount}</span>
                {video.likesCount && (
                  <span className="flex items-center gap-1.5"><Heart className="h-4 w-4" aria-label="Me gusta" role="img" /> {video.likesCount}</span>
                )}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-sm text-cream-100/90">
                <PlatformIcon platform={video.platform} className="h-3.5 w-3.5 shrink-0" />
                <span className="sr-only">{PLATFORM_NAME[video.platform]}</span>
                <span className="truncate">{video.creator}</span>
              </span>
            </span>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-cream-100 text-plum-900 transition-transform group-hover:scale-105">
              <Play className="h-[18px] w-[18px] translate-x-px fill-current" />
            </span>
          </span>
        </button>
      )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="line-clamp-2 min-h-[2.75em] break-words text-[17px] font-semibold leading-snug">{video.title}</h3>
        <details className="group mt-auto text-[15px]">
          <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-2 font-semibold text-plum-700 hover:text-plum-900 [&::-webkit-details-marker]:hidden">
            Por qué funcionó
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="leading-normal text-plum-700">{video.whyItWorked}</p>
          <p className="mb-2 mt-3 flex justify-between gap-2 text-sm text-plum-600">
            Potencial para replicar <strong className="tabular-nums text-plum-900">{video.viralScore}/100</strong>
          </p>
        </details>
        <div className="flex gap-2">
          <button type="button" onClick={onReplicate} className={`${isRecommended ? 'btn-primary' : 'btn-outline'} btn-press flex-1 px-3`}>Adaptar</button>
          <a
            href={video.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir el video original"
            title="Abrir el video original"
            className="btn-outline btn-press w-11 shrink-0 px-0"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </article>
  );
}
