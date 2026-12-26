import { ContentPillarType } from '@/types';

/** Las 4 bases de contenido, en el orden y con el tono que usa toda la app. */
export const PILLARS: { id: ContentPillarType; label: string; purpose: string; tone: string }[] = [
  { id: 'education', label: 'Educación', purpose: 'Enseñá algo útil', tone: 'bg-fir-700 text-cream-50' },
  { id: 'entertainment', label: 'Entretenimiento', purpose: 'Llegá a gente nueva', tone: 'bg-plum-900 text-cream-50' },
  { id: 'storytelling', label: 'Narración', purpose: 'Generá confianza', tone: 'bg-plum-200 text-plum-900' },
  { id: 'conversion', label: 'Ventas', purpose: 'Convertí en pedidos', tone: 'bg-fir-200 text-fir-900' },
];

export const PILLAR_BY_ID = Object.fromEntries(PILLARS.map((p) => [p.id, p])) as Record<
  ContentPillarType,
  (typeof PILLARS)[number]
>;
