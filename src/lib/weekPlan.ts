import { ContentPillarType, VideoGoal } from '@/types';

const DAYS = ['Lunes', 'Miércoles', 'Viernes', 'Domingo'] as const;

/** Orden sugerido para publicar los 4 videos según lo que se busca. */
const ORDER: Record<VideoGoal, ContentPillarType[]> = {
  sales: ['education', 'storytelling', 'conversion', 'entertainment'],
  viral: ['entertainment', 'education', 'storytelling', 'conversion'],
  authority: ['storytelling', 'education', 'entertainment', 'conversion'],
};

/** La base que más aporta a cada objetivo. */
export const KEY_PILLAR: Record<VideoGoal, ContentPillarType> = {
  sales: 'conversion',
  viral: 'entertainment',
  authority: 'storytelling',
};

export const weekFor = (goal: VideoGoal) => ORDER[goal].map((pillar, i) => ({ day: DAYS[i], pillar }));
