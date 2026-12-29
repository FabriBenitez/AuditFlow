'use client';

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Photo } from '@/components/ui/Photo';
import { TRADE_PHOTOS, unsplash } from '@/lib/photos';
import { PILLAR_BY_ID } from '@/lib/pillars';
import { KEY_PILLAR, weekFor } from '@/lib/weekPlan';
import { VideoGoal } from '@/types';

/** La semana que se va a recibir: 4 videos con su día y propósito. Se reordena con el objetivo. */
export function WeekBoard({ goal, productPhoto }: { goal: VideoGoal; productPhoto?: string | null }) {
  const reduceMotion = useReducedMotion();
  return (
    <ol className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:px-0">
      {weekFor(goal).map(({ day, pillar: id }) => {
        const pillar = PILLAR_BY_ID[id];
        const isKey = KEY_PILLAR[goal] === id;
        return (
          <motion.li
            key={id}
            layout={reduceMotion ? false : 'position'}
            transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
            className="w-[62vw] max-w-[250px] shrink-0 snap-start lg:w-auto lg:max-w-none"
          >
            <p className="mb-2.5 pl-1 font-semibold">{day}</p>
            <div className={`relative aspect-[4/5] overflow-hidden rounded-[28px] bg-plum-700 ${isKey ? 'ring-[3px] ring-inset ring-apricot-400' : ''}`}>
              <Photo src={id === 'conversion' && productPhoto ? productPhoto : unsplash(TRADE_PHOTOS[id], 600)} key={id === 'conversion' ? productPhoto ?? id : id} />
              <span aria-hidden="true" className={`absolute inset-0 rounded-[28px] bg-gradient-to-t from-plum-950/95 via-plum-950/10 via-60% to-transparent ${isKey ? 'ring-[3px] ring-inset ring-apricot-400' : ''}`} />
              {isKey && <span className="tag absolute left-4 top-4 bg-apricot-400 text-plum-900">Clave para tu objetivo</span>}
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <span className={`mb-3 block h-1.5 w-9 rounded-full ${pillar.dot} ${id === 'education' ? 'ring-1 ring-fir-300' : ''}`} aria-hidden="true" />
                <h3 className="text-[22px] font-bold leading-tight">{pillar.label}</h3>
                <p className="mt-0.5 text-[15px] text-cream-100">{pillar.purpose}</p>
              </div>
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
