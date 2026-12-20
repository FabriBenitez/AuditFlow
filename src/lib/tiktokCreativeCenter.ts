/**
 * Biblioteca curada de referencias por nicho (Método 1).
 * IMPORTANTE: estos datos están escritos a mano e inspirados en el TikTok Creative Center;
 * NO se consultan en vivo. La UI no debe presentarlos como métricas oficiales ni actuales.
 */

export interface CreativeCenterTrendItem {
  id: string;
  industry: string;
  industryLabel: string;
  industryEmoji: string;
  title: string;
  creator: string;
  videoUrl?: string;
  embedUrl: string;
  coverUrl: string;
  metrics: {
    views: string;
    completionRate6s: string; // Tasa de retención en los primeros 6 segundos (métrica oficial de TikTok)
    ctr: string;              // Click-Through Rate estimado
    likes: string;
    shares: string;
  };
  hookAnalysis: {
    hookType: string;
    patternInterrupt: string;
    spokenHook: string;
    visualAction: string;
  };
  audioTrend: {
    soundName: string;
    soundType: 'original_voice' | 'trending_beat' | 'asmr_tactile';
  };
  keyTakeawayForNovice: string;
}

export const TIKTOK_CREATIVE_CENTER_DATABASE: Record<string, CreativeCenterTrendItem[]> = {
  artesanias_deco: [
    {
      id: 'cc-art-1',
      industry: 'Home & Living / Crafts',
      industryLabel: 'Velas & Decoración Artesanal',
      industryEmoji: '🕯️',
      title: 'ASMR Desmolde Táctil en Primer Plano Macro (Retención 68.4%)',
      creator: 'luna.candles.art',
      embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
      coverUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '3.4M',
        completionRate6s: '68.4%',
        ctr: '4.8%',
        likes: '520k',
        shares: '48k'
      },
      hookAnalysis: {
        hookType: 'Audio Táctil ASMR Sin Música',
        patternInterrupt: 'Cera desprendiéndose del molde de silicona a 3cm de la lente en el segundo 0.4',
        spokenHook: 'Escuchá este sonido antes de seguir bajando...',
        visualAction: 'Manos enguantadas retirando suavemente el molde de silicona con audio puro amplificado.'
      },
      audioTrend: {
        soundName: 'Audio Original ASMR Clean Crunch',
        soundType: 'asmr_tactile'
      },
      keyTakeawayForNovice: 'En productos físicos estéticos, no hables: el sonido real del producto genera 2.5x más tiempo de reproducción que una locución.'
    },
    {
      id: 'cc-art-2',
      industry: 'Home & Living / Crafts',
      industryLabel: 'Velas & Artesanías',
      industryEmoji: '🕯️',
      title: 'El Error Fatal del Primer Encendido que Destruye tu Vela (Ratio Guardados 28%)',
      creator: 'candlemaker_pro',
      embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
      coverUrl: 'https://images.unsplash.com/photo-1572726729207-a78d6feb18d7?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '1.8M',
        completionRate6s: '59.2%',
        ctr: '6.1%',
        likes: '290k',
        shares: '35k'
      },
      hookAnalysis: {
        hookType: 'Miedo a Perder Dinero / Error Común',
        patternInterrupt: 'Vela con túnel profundo y mecha ahogada con cruz roja en pantalla en 0.8s',
        spokenHook: 'Si apagás tu vela antes de las 2 horas, acabás de tirar la mitad de la cera.',
        visualAction: 'Tijeras de mecha cortando el exceso y mostrando la piscina de cera líquida pareja.'
      },
      audioTrend: {
        soundName: 'Instrumental Lo-Fi Chill Beat',
        soundType: 'trending_beat'
      },
      keyTakeawayForNovice: 'Enseñar a cuidar el producto posiciona tu marca como experta y hace que la gente guarde el video para consultarlo después.'
    }
  ],

  servicios_profesionales: [
    {
      id: 'cc-leg-1',
      industry: 'Professional & Legal Services',
      industryLabel: 'Abogados, Contadores & B2B',
      industryEmoji: '⚖️',
      title: 'La Cláusula Secreta en Contratos que Nadie te Explica (Retención 64.1%)',
      creator: 'derecho.facil.ar',
      embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
      coverUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '3.8M',
        completionRate6s: '64.1%',
        ctr: '7.3%',
        likes: '510k',
        shares: '82k'
      },
      hookAnalysis: {
        hookType: 'Alerta Roja con Documento Físico',
        patternInterrupt: 'Documento impreso con resaltador flúor en el segundo 0.3 sin saludo previo',
        spokenHook: 'Frená todo antes de firmar cualquier contrato este mes: mirá esta cláusula.',
        visualAction: 'Plano detalle del renglón con resaltador amarillo y dedo señalando el riesgo.'
      },
      audioTrend: {
        soundName: 'Voz Original Clara + Micrófono Solapero',
        soundType: 'original_voice'
      },
      keyTakeawayForNovice: 'Los servicios no se venden con traje ni corbata; se venden mostrando un papel real y previniendo un dolor de cabeza.'
    }
  ],

  moda_calzado: [
    {
      id: 'cc-mod-1',
      industry: 'Apparel & Accessories',
      industryLabel: 'Moda, Streetwear & Calzado',
      industryEmoji: '👟',
      title: 'Prueba de Agua y Café en Vivo: ¿Es Impermeable? (Retención 72.0%)',
      creator: 'streetdrop.lab',
      embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
      coverUrl: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '4.1M',
        completionRate6s: '72.0%',
        ctr: '8.4%',
        likes: '630k',
        shares: '71k'
      },
      hookAnalysis: {
        hookType: 'Prueba de Choque con Riesgo en Primer Plano',
        patternInterrupt: 'Vaso de café inclinándose a 10cm sobre buzo blanco en segundo 0.6',
        spokenHook: 'Nos dijeron que un buzo blanco no puede repeler café... vamos a comprobarlo.',
        visualAction: 'Líquido negro cayendo en cámara lenta y resbalando como gotas de mercurio sin manchar.'
      },
      audioTrend: {
        soundName: 'Phonk / Bass Boosted Trending Sound',
        soundType: 'trending_beat'
      },
      keyTakeawayForNovice: 'La demostración visual extrema supera a 10 fotos de modelos profesionales en estudio.'
    }
  ],

  gastronomia_locales: [
    {
      id: 'cc-gas-1',
      industry: 'Food & Beverage',
      industryLabel: 'Café, Gastronomía & Locales',
      industryEmoji: '☕',
      title: 'El Crujido a 2cm del Micrófono (Retención 76.5%)',
      creator: 'bakery.crunch',
      embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
      coverUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '4.7M',
        completionRate6s: '76.5%',
        ctr: '6.9%',
        likes: '690k',
        shares: '94k'
      },
      hookAnalysis: {
        hookType: 'Apetito Biológico Inmediato (Food Porn)',
        patternInterrupt: 'Corte transversal de croissant crujiente mostrando el alveolado en 0.5s',
        spokenHook: 'Subí el volumen y escuchá esto...',
        visualAction: 'Presionar el pan con los dedos cerca del micrófono para que cruja en estéreo.'
      },
      audioTrend: {
        soundName: 'Audio Binaural ASMR Gastronómico',
        soundType: 'asmr_tactile'
      },
      keyTakeawayForNovice: 'Para comida no necesitas discursos: el sonido crujiente y el humo caliente despiertan hambre instantánea.'
    }
  ],

  saas_software: [
    {
      id: 'cc-tech-1',
      industry: 'Technology & Digital Services',
      industryLabel: 'Software, SaaS & Digital',
      industryEmoji: '💻',
      title: 'El Atajo de 2 Clics que te Ahorra 15 Horas Semanales (Retención 61.8%)',
      creator: 'scale.automation',
      embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
      coverUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
      metrics: {
        views: '2.5M',
        completionRate6s: '61.8%',
        ctr: '9.2%',
        likes: '340k',
        shares: '56k'
      },
      hookAnalysis: {
        hookType: 'Dolor Agudo + Demostración Rápida',
        patternInterrupt: 'Cursor haciendo clic en botón y resolviendo una planilla en 1 segundo',
        spokenHook: 'Si seguís haciendo esto manual en 2026, mirá este botón.',
        visualAction: 'Grabación de pantalla vertical con zoom dinámico al botón clave.'
      },
      audioTrend: {
        soundName: 'Voz Explicativa Rápida sin Pausas',
        soundType: 'original_voice'
      },
      keyTakeawayForNovice: 'Nunca expliques conceptos teóricos: mostrá el cursor moviéndose y resolviendo un problema en 15 segundos.'
    }
  ]
};

/**
 * Consulta las tendencias del TikTok Creative Center por nicho detectado
 */
export function getTikTokCreativeCenterTrends(nicheId: string): CreativeCenterTrendItem[] {
  if (nicheId in TIKTOK_CREATIVE_CENTER_DATABASE) {
    return TIKTOK_CREATIVE_CENTER_DATABASE[nicheId];
  }
  return TIKTOK_CREATIVE_CENTER_DATABASE.artesanias_deco;
}
