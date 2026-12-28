import { ContentPillarType } from '@/types';

interface Pillar {
  id: ContentPillarType;
  label: string;
  purpose: string;
  /** Superficie grande, con su color de texto. */
  tone: string;
  /** Punto o barra del color de la base. */
  dot: string;
}

/** Las 4 bases de contenido, en el orden y con el color que usa toda la app. */
export const PILLARS: Pillar[] = [
  { id: 'education', label: 'Educación', purpose: 'Enseñá algo útil', tone: 'bg-fir-700 text-cream-50', dot: 'bg-fir-700' },
  { id: 'entertainment', label: 'Entretenimiento', purpose: 'Llegá a gente nueva', tone: 'bg-apricot-400 text-plum-900', dot: 'bg-apricot-400' },
  { id: 'storytelling', label: 'Narración', purpose: 'Generá confianza', tone: 'bg-lilac-300 text-plum-900', dot: 'bg-lilac-300' },
  { id: 'conversion', label: 'Ventas', purpose: 'Convertí en pedidos', tone: 'bg-yerba-300 text-plum-900', dot: 'bg-yerba-300' },
];

export const PILLAR_BY_ID = Object.fromEntries(PILLARS.map((p) => [p.id, p])) as Record<ContentPillarType, Pillar>;
