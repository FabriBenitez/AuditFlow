import { ContentPillarType } from '@/types';

interface Pillar {
  id: ContentPillarType;
  label: string;
  purpose: string;
  /** Color de la base, para marcas chicas (punto o barra). */
  dot: string;
}

/** Las 4 bases de contenido, en el orden y con el color que usa toda la app. */
export const PILLARS: Pillar[] = [
  { id: 'education', label: 'Educación', purpose: 'Enseñá algo útil', dot: 'bg-fir-700' },
  { id: 'entertainment', label: 'Entretenimiento', purpose: 'Llegá a gente nueva', dot: 'bg-apricot-400' },
  { id: 'storytelling', label: 'Narración', purpose: 'Generá confianza', dot: 'bg-lilac-300' },
  { id: 'conversion', label: 'Ventas', purpose: 'Convertí en pedidos', dot: 'bg-yerba-300' },
];

export const PILLAR_BY_ID = Object.fromEntries(PILLARS.map((p) => [p.id, p])) as Record<ContentPillarType, Pillar>;
