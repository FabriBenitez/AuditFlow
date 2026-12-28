import { ShootingKit } from '@/types';

export const sampleShootingKit: ShootingKit = {
  id: 'kit-vela-lumiere',
  productName: 'Vela Aromática de Soja (Lavanda & Vainilla)',
  productType: 'physical',
  goal: 'sales',
  createdAt: new Date().toISOString(),
  status: 'to_film',
  viralReferences: [
    {
      id: 'ref-1',
      title: "Formato 'La Prueba de Fuego' (ASMR & Resistencia)",
      formatType: "Demostración Sensorial",
      hookFormula: '"Hice arder esta vela 48 horas seguidas para ver si realmente dura lo que promete..."',
      whyItWorks: "Activa la curiosidad extrema y el morbo de 'poner a prueba' la promesa de la marca.",
      targetEmotion: "Curiosidad y Asombro",
      soundSuggestion: "Audio ASMR crujiente con fuego + beat sutil Lo-Fi de fondo",
      searchKeywords: "candle test asmr, candle burning hack, velas artesanales prueba",
      platform: 'tiktok',
      videoId: '7255909282368949510'
    },
    {
      id: 'ref-2',
      title: "Formato 'POV: Lo que nadie te dice de las velas baratas'",
      formatType: "Educación de Choque / Polarización",
      hookFormula: '"Si te duele la cabeza cuando prendes una vela... mira los ingredientes ahora mismo."',
      whyItWorks: "Rompe una creencia cotidiana y posiciona el producto artesanal como la solución saludable.",
      targetEmotion: "Alerta y Descubrimiento",
      soundSuggestion: "Sonido de suspenso suave o trend de 'Did you know?'",
      searchKeywords: "toxic candles vs soy candles, velas de soja beneficios",
      platform: 'tiktok',
      videoId: '7308945622350712069'
    },
    {
      id: 'ref-3',
      title: "Formato 'Transforma tu cuarto en un Hotel 5 Estrellas'",
      formatType: "Aspiracional / Estilo de Vida",
      hookFormula: '"El truco de 10 segundos que usan los hoteles de lujo para oler increíble todo el día."',
      whyItWorks: "Vende el estatus y la sensación de confort, no las características técnicas del producto.",
      targetEmotion: "Deseo y Satisfacción",
      soundSuggestion: "Música elegante indie-pop o acústica estética",
      searchKeywords: "luxury home aesthetic, hotel room fragrance hack, room makeover",
      platform: 'tiktok',
      videoId: '7295712349887859973'
    }
  ],
  hooks: [
    {
      id: 'hook-1',
      title: 'El Error del "Hueco" (Problema Común)',
      spokenHook: '"Si tus velas siempre se queman solo por el medio y te dejan este pozo horrible... estás cometiendo este error."',
      visualHook: 'Empieza mostrando de cerca una vela mal quemada con un pozo hondo, y luego cortas en seco a tu vela perfecta encendiéndose.',
      onScreenText: 'NO QUEMES TUS VELAS ASÍ 🚫🕯️',
      whyItWorks: 'Activa la curiosidad inmediata mostrando un problema que le pasa al 90% de las personas que compran velas.',
      platform: 'tiktok',
      videoId: '7308945622350712069'
    },
    {
      id: 'hook-2',
      title: 'El Secreto para que tu Casa Huela a Hotel de Lujo',
      spokenHook: '"Un perfumista me enseñó este truco para que toda tu casa huela a hotel 5 estrellas sin gastar una fortuna."',
      visualHook: 'Tomas una cerilla de madera larga, la enciendes en cámara lenta (0.5x) y la acercas a la mecha humeante.',
      onScreenText: 'Tu casa con olor a hotel de lujo ✨🏠',
      whyItWorks: 'Vende un estatus y una emoción de bienestar en lugar de describir el objeto.'
    },
    {
      id: 'hook-3',
      title: 'Detrás de Escena (Artesanal vs Industrial)',
      spokenHook: '"¿Por qué las velas de supermercado te dan dolor de cabeza y esta no? Te muestro la cera real."',
      visualHook: 'Corta un trozo de cera de soja pura con una espátula mostrando la textura cremosa y natural.',
      onScreenText: '¿Por qué te duele la cabeza con velas baratas? ⚠️',
      whyItWorks: 'Educa al consumidor y justifica el precio superior de un producto artesanal.'
    }
  ],
  shotList: [
    {
      number: 1,
      timeRange: '0s - 3s',
      shotType: 'Plano Macro / Detalle Rápido',
      cameraAngle: 'Picado a 45° con movimiento de acercamiento',
      action: 'Enciende la mecha de la vela con fósforo largo; haz un zoom rápido o acerca el celular con la mano firme.',
      movement: 'Acercamiento rápido de 20cm a 5cm',
      platform: 'tiktok',
      videoId: '7295712349887859973'
    },
    {
      number: 2,
      timeRange: '3s - 9s',
      shotType: 'Plano Cenital (Desde Arriba)',
      cameraAngle: 'Cenital a 90° sobre una mesa limpia',
      action: 'Muestra la vela en su entorno: junto a un libro, una taza o un plato de madera, mostrando cómo decora el espacio.',
      movement: 'Cámara fija o rotación suave de 15 grados'
    },
    {
      number: 3,
      timeRange: '9s - 18s',
      shotType: 'Plano Medio / Explicación',
      cameraAngle: 'A la altura de los ojos con el celular en trípode o apoyado',
      action: 'Apareces tú sosteniendo la vela a la altura de tu pecho, explicando los aceites esenciales con sonrisa natural.',
      movement: 'Cámara fija a 1 metro de distancia',
      platform: 'tiktok',
      videoId: '7280456108153441542'
    },
    {
      number: 4,
      timeRange: '18s - 25s',
      shotType: 'Primer Plano + Llamado a la Acción',
      cameraAngle: 'Frontal suave',
      action: 'Muestras la etiqueta con el nombre del aroma y señalas con el dedo hacia abajo o hacia tu perfil.',
      movement: 'Acercas la vela hacia la lente suavemente'
    }
  ],
  lighting: {
    naturalLight: 'Graba de 10:00 a 14:00 cerca de una ventana grande. Pon la ventana al costado (a 45°), NUNCA detrás de ti ni detrás de la vela.',
    indoorSetup: 'Si grabas de noche, usa una lámpara de escritorio rebotada contra una pared blanca para que la luz sea suave y no cree brillos feos en el frasco.',
    proTip: '¡Limpia la lente de tu celular con una tela limpia antes de empezar! El 80% de los videos borrosos son solo grasa de los dedos en el lente.',
    platform: 'tiktok',
    videoId: '7322987550800645408'
  },
  editing: {
    pacing: 'Cortes rápidos cada 1.5 a 2.5 segundos. Elimina cualquier silencio o respiración larga entre frases.',
    audioStyle: 'Trending Upbeat Lofi o acústico acogedor. Volumen de la música de fondo al 12% para que tu voz se escuche clara.',
    captionStyle: 'Subtítulos grandes, tipo sans-serif (ej: The Bold Font o Montserrat), centrados en el medio de la pantalla con color amarillo o blanco con sombra negra.',
    exportSettings: 'Exportar en 1080 x 1920 (Vertical 9:16) a 30 o 60 cuadros por segundo.',
    platform: 'tiktok',
    videoId: '7330545934529858849'
  }
};
