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


export interface ExampleReel {
  photo: string;
  hook: string;
  pillar: ContentPillarType;
}

/** Ejemplos de la portada, con fotos ilustrativas. No son videos reales. */
export const EXAMPLE_REELS: ExampleReel[] = [
  { photo: CANDLE_PHOTOS.education, hook: 'Si tu vela hace un pozo, la prendés mal', pillar: 'education' },
  { photo: '1550547660-d9450f859349', hook: 'Subí el volumen y escuchá esto', pillar: 'entertainment' },
  { photo: '1773146916231-e6aeae932080', hook: 'Arranqué con una mesa prestada', pillar: 'storytelling' },
  { photo: '1738486260590-23c954cf29b8', hook: 'Así queda en talle M', pillar: 'conversion' },
  { photo: '1495474472287-4d71bcdd2085', hook: 'Adiviná cuál es descafeinado', pillar: 'entertainment' },
  { photo: '1564846824194-346b7871b855', hook: 'Antes de firmar, mirá el renglón 14', pillar: 'education' },
  { photo: '1603905179139-db12ab535ca9', hook: 'Quedan 9 de lavanda', pillar: 'conversion' },
  { photo: '1674812709452-2f186c2e435b', hook: 'Detrás de cámara, sin trípode', pillar: 'storytelling' },
  { photo: '1511556820780-d912e42b4980', hook: 'Un look con tres piezas', pillar: 'conversion' },
  { photo: '1786026632846-6d411011130f', hook: 'Hoy salió el pedido 500', pillar: 'storytelling' },
  { photo: '1532592068623-db1978e40df5', hook: 'Adivinó el aroma a la primera', pillar: 'entertainment' },
  { photo: '1460925895917-afdab827c52f', hook: 'Dejá de hacer esto a mano', pillar: 'education' },
  { photo: '1656178798416-47fcbbac4278', hook: '¿Cuántos detalles encontrás?', pillar: 'entertainment' },
  { photo: '1714228499605-367154d9bdb2', hook: 'Volvió la más pedida', pillar: 'conversion' },
  { photo: '1604249180535-583716d9ec33', hook: 'Cómo elegir el pabilo', pillar: 'education' },
  { photo: '1542291026-7eec264c27ff', hook: 'Las usé 30 días seguidos', pillar: 'storytelling' },
];
