'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Repeat, Volume2, VolumeX } from 'lucide-react';

const formatSec = (seconds: number) => {
  if (!Number.isFinite(seconds)) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
};

/** Reproductor vertical con repetición del gancho (primeros 3 segundos). */
export function VideoPlayer({ src, poster }: { src: string; poster?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isHookLoop, setIsHookLoop] = useState(false);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setIsHookLoop(false);
  }, [src]);

  const play = () => videoRef.current?.play().catch(() => {});
  const togglePlay = () => (isPlaying ? videoRef.current?.pause() : play());

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const toggleHookLoop = () => {
    const next = !isHookLoop;
    setIsHookLoop(next);
    if (next && videoRef.current) {
      videoRef.current.currentTime = 0;
      play();
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isHookLoop && video.currentTime >= 3) {
      video.currentTime = 0;
      play();
    }
    setCurrentTime(video.currentTime);
  };

  const openFullscreen = () => {
    const video = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (video?.requestFullscreen) video.requestFullscreen().catch(() => {});
    else video?.webkitEnterFullscreen?.();
  };

  const control = 'flex h-11 w-11 items-center justify-center rounded-lg hover:bg-plum-800';

  return (
    <div className="on-plum overflow-hidden rounded-2xl bg-plum-950 text-cream-100">
      <div className="relative aspect-[9/16] w-full">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          playsInline
          loop={!isHookLoop}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
          onClick={togglePlay}
          className="h-full w-full cursor-pointer object-cover"
        />
        {!isPlaying && (
          <button type="button" onClick={togglePlay} aria-label="Reproducir video" className="absolute inset-0 flex items-center justify-center bg-plum-950/30">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream-100 text-plum-900">
              <Play className="h-6 w-6 translate-x-px fill-current" />
            </span>
          </button>
        )}
      </div>
      <div className="h-1 bg-plum-800">
        <div className="h-full bg-cream-100" style={{ width: `${(currentTime / (duration || 1)) * 100}%` }} />
      </div>
      <div className="flex items-center px-1 py-1">
        <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pausar' : 'Reproducir'} className={control}>
          {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        </button>
        <button type="button" onClick={toggleMute} aria-label={isMuted ? 'Activar sonido' : 'Silenciar'} className={control}>
          {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>
        <span className="text-sm tabular-nums text-plum-200">{formatSec(currentTime)} / {formatSec(duration)}</span>
        <button type="button" onClick={openFullscreen} aria-label="Pantalla completa" className={`${control} ml-auto`}>
          <Maximize2 className="h-[18px] w-[18px]" />
        </button>
      </div>
      <button
        type="button"
        aria-pressed={isHookLoop}
        onClick={toggleHookLoop}
        className={`flex min-h-[48px] w-full items-center justify-center gap-2 text-[15px] font-semibold ${isHookLoop ? 'bg-cream-100 text-plum-900' : 'bg-plum-800 hover:bg-plum-700'}`}
      >
        <Repeat className="h-4 w-4" />
        {isHookLoop ? 'Repitiendo el gancho' : 'Repetir el gancho (0 a 3 s)'}
      </button>
    </div>
  );
}
