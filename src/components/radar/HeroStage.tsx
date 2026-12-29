'use client';

import React, { useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { EXAMPLE_REELS } from '@/lib/photos';
import { PlumStage } from '@/components/ui/PageBand';
import { Reel } from '@/components/ui/Reel';

function ReelColumn({ from, reverse = false, className = '' }: { from: number; reverse?: boolean; className?: string }) {
  const reels = EXAMPLE_REELS.slice(from, from + 4);
  return (
    <div className={`w-[150px] shrink-0 xl:w-[164px] ${className}`}>
      <div className={`reel-track-y ${reverse ? 'reel-reverse' : ''}`}>
        {[...reels, ...reels].map((reel, i) => (
          <Reel key={i} reel={reel} eager className="mb-3" />
        ))}
      </div>
    </div>
  );
}

/** Portada: el buscador al centro y reels de ejemplo en movimiento alrededor. */
export function HeroStage({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  const side = 'reel-mask-y absolute inset-y-0 hidden gap-3 overflow-hidden lg:flex';

  return (
    <div data-paused={paused}>
      <PlumStage>
        <div aria-hidden="true" className={`${side} left-3`}>
          <ReelColumn from={0} className="hidden xl:block" />
          <ReelColumn from={4} reverse />
        </div>
        <div aria-hidden="true" className={`${side} right-3`}>
          <ReelColumn from={8} />
          <ReelColumn from={12} reverse className="hidden xl:block" />
        </div>

        <div className="mx-auto flex max-w-[720px] flex-col items-center px-4 pb-8 pt-24 text-center sm:px-6 lg:min-h-[700px] lg:max-w-[640px] lg:justify-center lg:px-0 lg:pb-16 lg:pt-32 xl:max-w-[700px]">
          {children}
        </div>

        <div aria-hidden="true" className="reel-mask-x overflow-hidden pb-6 lg:hidden">
          <div className="reel-track-x flex w-max">
            {[...EXAMPLE_REELS.slice(0, 8), ...EXAMPLE_REELS.slice(0, 8)].map((reel, i) => (
              <Reel key={i} reel={reel} eager={i < 4} className="mr-3 w-[136px]" />
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? 'Reanudar el movimiento' : 'Pausar el movimiento'}
          className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-cream-100/20 bg-plum-950/80 text-cream-100 backdrop-blur hover:bg-plum-800 motion-reduce:hidden lg:left-1/2 lg:right-auto lg:-translate-x-1/2"
        >
          {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
        </button>
      </PlumStage>
    </div>
  );
}
