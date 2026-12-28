import React from 'react';
import { PILLARS } from '@/lib/pillars';
import { ContentPillarType } from '@/types';

const HOOKS: Record<ContentPillarType, string> = {
  education: 'Si tu vela hace un pozo en el medio, la estás prendiendo mal',
  entertainment: 'Le pedí a mi hermano que adivine el aroma',
  storytelling: 'Hice mi primera vela en una olla prestada',
  conversion: 'Quedan 9 de lavanda antes de la próxima tanda',
};

const SCRIPT = [
  { label: 'Gancho', seconds: 3 },
  { label: 'Problema', seconds: 5 },
  { label: 'Solución', seconds: 10 },
  { label: 'Prueba', seconds: 7 },
];

/** Lo que devuelve la app, con un producto de ejemplo. */
export function PlanPreview() {
  return (
    <figure className="w-full">
      <div className="overflow-hidden rounded-2xl bg-white text-plum-900 shadow-[0_16px_32px_-16px_rgb(0_0_0/0.5)]">
        <div className="flex items-center justify-between gap-4 border-b border-plum-900/10 px-5 py-4 lg:px-6">
          <p className="font-display text-lg font-bold leading-tight">Velas de soja</p>
          <span className="tag bg-cream-100 text-plum-700">Ejemplo</span>
        </div>
        <ul className="divide-y divide-plum-900/10 px-5 lg:px-6">
          {PILLARS.map((p) => (
            <li key={p.id} className="flex gap-3.5 py-3.5">
              <span className={`w-1 shrink-0 rounded-full ${p.dot}`} />
              <div className="min-w-0">
                <p className="text-sm text-plum-600">{p.label}</p>
                <p className="font-medium leading-snug">{HOOKS[p.id]}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="hidden border-t border-plum-900/10 bg-white px-6 py-4 sm:block">
          <p className="text-sm text-plum-600">Guion de Educación, 25 segundos</p>
          <div className="mt-2.5 flex gap-1">
            {SCRIPT.map((part, i) => (
              <div key={part.label} className="min-w-0 basis-0" style={{ flexGrow: part.seconds + 2 }}>
                <div className={`h-1.5 rounded-full ${i === 0 ? 'bg-plum-900' : 'bg-plum-200'}`} />
                <p className="mt-1.5 truncate text-[13px] text-plum-700">{part.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="sr-only">Ejemplo de resultado: un gancho para cada base de contenido y su guion por segundos.</figcaption>
    </figure>
  );
}
