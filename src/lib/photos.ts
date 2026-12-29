import { ContentPillarType } from '@/types';

/** Fotos con licencia gratuita de Unsplash, servidas desde su propia red. */
export const unsplash = (id: string, width = 600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=75`;

/** Un mismo producto (velas) contado desde las 4 bases. */
export const CANDLE_PHOTOS: Record<ContentPillarType, string> = {
  education: '1603006905003-be475563bc59',
  entertainment: '1532592068623-db1978e40df5',
  storytelling: '1773146916231-e6aeae932080',
  conversion: '1603905179139-db12ab535ca9',
};

/** Un rubro distinto por base, para no atar el plan a un solo negocio. */
export const TRADE_PHOTOS: Record<ContentPillarType, string> = {
  education: '1564846824194-346b7871b855',
  entertainment: '1550547660-d9450f859349',
  storytelling: '1786026632846-6d411011130f',
  conversion: '1738486260590-23c954cf29b8',
};

export const IDEA_PHOTO = '1546493918-8bcb44f37c8e';
export const FILMING_PHOTO = '1674812709452-2f186c2e435b';
