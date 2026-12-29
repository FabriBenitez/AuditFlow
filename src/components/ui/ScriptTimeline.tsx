'use client';

import React, { useEffect, useState } from 'react';
import { Play, Square } from 'lucide-react';

export interface ScriptBeat {
  label: string;
  /** "3-8s". El cierre puede no tener un momento fijo. */
  time?: string;
  body: React.ReactNode;
}

/** Lo que se reserva para un último paso sin tiempo escrito. */
const OPEN_ENDING_SECONDS = 4;

/** Los segundos de cada paso, o null si no forman una línea de tiempo continua. */
function toSegments(beats: ScriptBeat[]) {
  const segments: { start: number; end: number }[] = [];
  for (let i = 0; i < beats.length; i++) {
    const beat = beats[i];
    const previousEnd = segments[i - 1]?.end ?? 0;
    const match = beat.time?.match(/^(\d+)\s*s?\s*[-–]\s*(\d+)\s*s?/);
    if (match) {
      const [start, end] = [Number(match[1]), Number(match[2])];
      if (start !== previousEnd || end <= start) return null;
      segments.push({ start, end });
    } else if (!beat.time && i > 0 && i === beats.length - 1) {
      segments.push({ start: previousEnd, end: previousEnd + OPEN_ENDING_SECONDS });
    } else {
      return null;
    }
  }
  return segments.length > 1 ? segments : null;
}

/** El guion paso a paso, con una barra de segundos para ensayarlo en tiempo real. */
export function ScriptTimeline({ beats, className = '' }: { beats: ScriptBeat[]; className?: string }) {
  const segments = toSegments(beats);
  const total = segments ? segments[segments.length - 1].end : 0;
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const isRunning = startedAt !== null;

  useEffect(() => {
    if (startedAt === null) return;
    const timer = setInterval(() => {
      const seconds = (performance.now() - startedAt) / 1000;
      if (seconds >= total) setStartedAt(null);
      else setElapsed(seconds);
    }, 100);
    return () => clearInterval(timer);
  }, [startedAt, total]);

  const current = isRunning && segments ? segments.findIndex((s) => elapsed < s.end) : -1;

  return (
    <div className={className}>
      {segments && (
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              setStartedAt(isRunning ? null : performance.now());
            }}
            className="btn-primary shrink-0 px-4"
          >
            {isRunning ? <Square className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current" />}
            {isRunning ? 'Parar' : 'Ensayar'}
          </button>
          <div className="min-w-0 flex-1" aria-hidden="true">
            <div className="relative flex h-11 gap-0.5 overflow-hidden rounded-[10px]">
              {segments.map((s, i) => (
                <div
                  key={s.start}
                  style={{ flexGrow: s.end - s.start }}
                  className={`flex basis-0 items-center justify-center font-display font-bold transition-colors ${
                    i === current ? 'bg-plum-900 text-cream-50' : 'bg-plum-100 text-plum-700'
                  }`}
                >
                  {i + 1}
                </div>
              ))}
              {isRunning && <div className="absolute inset-y-0 w-[3px] bg-apricot-400" style={{ left: `${(elapsed / total) * 100}%` }} />}
            </div>
            <div className="relative mt-1 h-5 text-[13px] tabular-nums text-plum-600">
              {segments.map((s, i) => (
                <span key={s.start} className={`absolute ${i === segments.length - 1 ? 'max-sm:hidden' : ''}`} style={{ left: `${(s.start / total) * 100}%` }}>{s.start}</span>
              ))}
              <span className="absolute right-0">{total} s</span>
            </div>
          </div>
        </div>
      )}

      <ol className="mt-3">
        {beats.map((beat, i) => (
          <li
            key={i}
            aria-current={i === current ? 'step' : undefined}
            className={`relative flex gap-4 py-4 transition-colors ${i === current ? 'rounded-lg bg-cream-100 shadow-[0_0_0_8px_theme(colors.cream.100)]' : ''}`}
          >
            {/* Une cada paso con el que sigue */}
            {i < beats.length - 1 && <span aria-hidden="true" className="absolute -bottom-3 left-[13px] top-12 z-[1] w-0.5 rounded-full bg-plum-200" />}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-plum-100 text-sm font-semibold tabular-nums text-plum-800">
              {i + 1}
            </span>
            <div className="min-w-0 flex-1">
              {beat.label && (
                <p className="mb-1 flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold">{beat.label}</span>
                  <span className="text-[15px] tabular-nums text-plum-600">{beat.time ?? 'al final'}</span>
                </p>
              )}
              {beat.body}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
