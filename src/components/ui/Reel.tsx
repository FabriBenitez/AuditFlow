import React from 'react';
import { PILLAR_BY_ID } from '@/lib/pillars';
import { ExampleReel, unsplash } from '@/lib/photos';
import { Photo } from './Photo';

/** Miniatura vertical de un video de ejemplo: foto, base y cómo empieza. */
export function Reel({ reel, eager, className = '' }: { reel: ExampleReel; eager?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-[9/14] overflow-hidden rounded-[20px] bg-plum-700 text-left ${className}`}>
      <Photo src={unsplash(reel.photo, 400)} eager={eager} />
      <span className="absolute inset-0 bg-gradient-to-t from-plum-950/90 via-plum-950/10 via-55% to-transparent" />
      <span className={`absolute left-3 top-3 h-1 w-7 rounded-full ring-1 ring-plum-950/20 ${PILLAR_BY_ID[reel.pillar].dot}`} />
      <p className="absolute inset-x-0 bottom-0 p-3 text-[15px] font-semibold leading-[1.22] text-white">{reel.hook}</p>
    </div>
  );
}
