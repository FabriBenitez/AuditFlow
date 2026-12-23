import { GoogleGenAI } from '@google/genai';
import { 
  ProductInput, 
  ShootingKit, 
  FourPillarsPlan,
  ContentPillarType,
  RawIdeaInput,
  RefinedIdeaKit,
  MicroClipTemplate,
  CreatorArchetypeId,
  EmotionalVibe,
  MicroFormatCategory,
  ResolvedVideo,
  VideoCreativeAudit
} from '@/types';
import { fetchRealInstagramProfile, fetchRealTikTokProfile, RealSocialProfile } from './socialScraper';
import { getBenchmarkVideoForPillar as getNicheBenchmark, detectNicheFromText, NICHE_DATABASE } from './nicheBenchmarks';
import { resolveTikTokVideo, resolveInstagramReel, detectVideoPlatform } from './videoResolver';
import { searchLiveVideosByPillar, LiveTrendingVideo, PillarAdaptation, PILLAR_ORDER } from './liveViralSearch';

// Inicializar cliente Gemini con la API Key configurada
const apiKey = process.env.GEMINI_API_KEY || '';
const client = new GoogleGenAI({ apiKey });

// Un solo modelo para toda la app, configurable sin tocar código.
// Lista oficial: https://ai.google.dev/gemini-api/docs/models
export const GEMINI_MODEL = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';

/**
 * Error que se muestra al usuario cuando la IA no pudo generar un resultado.
 * Reemplaza a los antiguos "respaldos silenciosos" que devolvían contenido genérico
 * como si fuera personalizado.
 */
export class AiUnavailableError extends Error {
  constructor(message = 'La IA no pudo generar el resultado en este momento. Probá de nuevo en unos minutos.') {
    super(message);
    this.name = 'AiUnavailableError';
  }
}

function assertGeminiConfigured(): void {
  if (!apiKey) {
    throw new AiUnavailableError('Falta configurar GEMINI_API_KEY en las variables de entorno.');
  }
}

export async function generateShootingKitWithGemini(input: ProductInput): Promise<ShootingKit> {
  assertGeminiConfigured();

  const goalTranslations: Record<string, string> = {
    sales: 'Ventas directas y conversión inmediata',
    viral: 'Máxima viralidad, retención y alcance orgánico',
    authority: 'Autoridad de marca, educación y confianza',
  };

  const productTypeTranslations: Record<string, string> = {
    physical: 'Producto Físico (packaging, textura, dimensiones, unboxing)',
    digital: 'Producto Digital (software, curso, ebook, app o descargable)',
    service: 'Servicio Profesional o Asesoría',
  };

  const promptText = `
Actúas como un Director Creativo Senior de Respuesta Directa y Contenido Orgánico (Viral Video Strategist para TikTok, Reels y Shorts con foco en retención de Alex Hormozi y MrBeast).

Analiza el siguiente producto/servicio:
- Nombre: "${input.name}"
- Descripción: "${input.description || 'Sin descripción adicional'}"
- Tipo: ${productTypeTranslations[input.type] || input.type}
- Objetivo de Campaña: ${goalTranslations[input.goal] || input.goal}

${input.imagePreviewUrl ? 'IMPORTANTE: Examina minuciosamente la imagen adjunta del producto (materiales, empaque, colores, textura, ergonomía y valor percibido) para personalizar los ángulos exactos, los reflejos en la luz y los ganchos visuales.' : ''}

Tu tarea es entregar la Guía Oficial de Rodaje con RECOMENDACIONES DIRECTIVAS Y OBLIGATORIAS (no sugerencias vagas ni opciones de búsqueda, sino instrucciones precisas de lo que el creador DEBE hacer frente a la cámara para no fracasar en retención).

PROTOCOLO ANTI-CLICHÉ Y DIRECCIÓN ESCÉNICA (OBLIGATORIO):
- PROHIBIDO usar fórmulas trilladas de plantilla: "Descubrí el secreto", "Potenciá tu...", "Transformá tu día", "Comentá FUEGO", "Te enseño a escalar", "No te pierdas esto".
- OBLIGATORIO:
  * Lenguaje visceral, crudo y específico de nicho.
  * Ganchos hablados con dolor real, beneficio tangible o polaridad.
  * Acciones visuales en 0-1.5s ultra-específicas (ej: "Golpea la mesa con el producto a 15cm del lente", "Cámara angular 0.5x en descenso rápido", "Macro a 5cm revelando la textura física").
  * Ritmo de edición sin silencios con cortes cada 1.2s - 1.8s.

Debes responder ÚNICAMENTE con un objeto JSON válido (sin formato Markdown adicional, sin backticks \`\`\`json, solo las llaves JSON puras) con la siguiente estructura exacta:

{
  "viralReferences": [
    {
      "id": "ref-1",
      "title": "Nombre de la Estrategia / Formato Viral Recomendado (ej: Formato 'La Prueba de Resistencia Extrema')",
      "formatType": "Categoría de formato (ej: Demostración de Choque, Curiosidad / Anti-Intuición)",
      "hookFormula": "Primera frase o estructura exacta que debe decir/mostrar para abrir el video",
      "whyItWorks": "Por qué esta estrategia psicológica es obligatoria para este producto",
      "targetEmotion": "Emoción primaria que debe detonar (ej: Asombro, Curiosidad Extrema, Alivio)",
      "soundSuggestion": "Tipo de música, BPM y vibra de audio trending mandatorio",
      "searchKeywords": "Palabras clave del arquetipo viral"
    }
  ],
  "hooks": [
    {
      "id": "hook-1",
      "title": "Nombre del gancho (ej: El Error Costoso)",
      "spokenHook": "Lo que debe decir en voz alta en los primeros 3 segundos (entre comillas)",
      "visualHook": "Acción física obligatoria en 0-1.5s frente al lente para detener el scroll",
      "onScreenText": "Texto obligatorio en pantalla en zona segura (Safe Zone)",
      "whyItWorks": "Por qué retiene audiencia"
    }
  ],
  "shotList": [
    {
      "number": 1,
      "timeRange": "0s - 3s",
      "shotType": "Tipo de plano obligatorio (ej: Plano Macro / Detalle)",
      "cameraAngle": "Ángulo exacto (ej: Picado 45°, POV primera persona, Cenital 90°)",
      "action": "Acción física exacta que debe ejecutar con el producto o cámara",
      "movement": "Movimiento obligatorio de la mano o cámara (ej: Zoom in rápido, paneo lateral)"
    }
  ],
  "lighting": {
    "naturalLight": "Instrucción obligatoria de luz natural (dónde pararse respecto a la ventana y cómo evitar contraluz)",
    "indoorSetup": "Instrucción obligatoria de iluminación casera/noche para evitar sombras duras o reflejos feos",
    "proTip": "Regla de oro obligatoria antes de presionar REC"
  },
  "editing": {
    "pacing": "Ritmo de cortes obligatorio (ej: Cortar cada 1.2s a 1.8s sin silencios)",
    "audioStyle": "Volumen y estilo sonoro obligatorio (ej: Música trending al 12%, voz clara)",
    "captionStyle": "Estilo obligatorio de subtítulos de alto impacto (palabra por palabra, color resaltado)",
    "exportSettings": "1080x1920 (Vertical 9:16) a 30fps o 60fps"
  }
}

Genera exactamente 2 a 3 viralReferences (la primera es la principal y recomendada), 3 hooks de alta retención, y entre 4 a 5 shotList items ordenados cronológicamente. Sé sumamente imperativo, práctico y directo.
`;

  // Preparar inputs para Interactions API
  const interactionInputs: Array<{ type: 'text'; text: string } | { type: 'image'; data: string; mime_type: string }> = [
    { type: 'text', text: promptText }
  ];

  // Si hay imagen en base64 o URL remota, adjuntarla
  if (input.imagePreviewUrl) {
    try {
      let mimeType = 'image/jpeg';
      let base64Data = '';

      if (input.imagePreviewUrl.startsWith('data:image/')) {
        const parts = input.imagePreviewUrl.split(';base64,');
        mimeType = parts[0].replace('data:', '') || 'image/jpeg';
        base64Data = parts[1];
      } else if (input.imagePreviewUrl.startsWith('http')) {
        const imgRes = await fetch(input.imagePreviewUrl);
        const arrayBuf = await imgRes.arrayBuffer();
        base64Data = Buffer.from(arrayBuf).toString('base64');
        mimeType = imgRes.headers.get('content-type') || 'image/jpeg';
      }

      if (base64Data) {
        interactionInputs.push({
          type: 'image',
          data: base64Data,
          mime_type: mimeType,
        });
      }
    } catch (e) {
      console.warn('No se pudo procesar la imagen adjunta, continuando solo con texto:', e);
    }
  }

  let rawText = '';
  try {
    const response = await client.interactions.create(
      {
        model: GEMINI_MODEL,
        input: interactionInputs,
      },
      {
        retries: { strategy: 'none' },
      }
    );
    rawText = response.output_text || '';
  } catch (err: unknown) {
    console.error(`Gemini (${GEMINI_MODEL}) falló al generar la guía de rodaje:`, err);
    throw new AiUnavailableError();
  }

  if (!rawText) {
    throw new AiUnavailableError();
  }
  
  // Limpiar posibles bloques ```json o texto circundante
  const cleanedText = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleanedText);

    return {
      id: `kit-${Date.now()}`,
      productName: input.name,
      productType: input.type,
      goal: input.goal,
      createdAt: new Date().toISOString(),
      status: 'to_film',
      viralReferences: parsed.viralReferences || [],
      hooks: parsed.hooks || [],
      shotList: parsed.shotList || [],
      lighting: parsed.lighting || {
        naturalLight: 'Obligatorio: Ubícate a 45° de una ventana lateral para luz suave.',
        indoorSetup: 'Obligatorio: Rebota la luz contra una pared blanca para eliminar sombras duras.',
        proTip: 'Regla de oro: Limpia la lente de tu teléfono con paño antes de presionar REC.',
      },
      editing: parsed.editing || {
        pacing: 'Obligatorio: Cortes rápidos cada 1.2s a 1.8s sin silencios.',
        audioStyle: 'Obligatorio: Audio trending al 12% con voz protagónica.',
        captionStyle: 'Obligatorio: Subtítulos dinámicos de alto CTR en zona segura.',
        exportSettings: 'Obligatorio: 1080x1920 (Vertical 9:16) a 30fps o 60fps.',
      },
    };
  } catch (parseError) {
    console.error('Error parseando JSON de Gemini:', parseError, 'Respuesta cruda:', rawText);
    throw new AiUnavailableError('La IA devolvió una respuesta que no se pudo leer. Probá de nuevo.');
  }
}


/** Pide a Gemini un JSON y lo devuelve ya parseado. */
export async function generateJsonWithGemini(prompt: string, timeoutMs: number): Promise<Record<string, unknown>> {
  assertGeminiConfigured();
  let text = '';
  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [prompt],
      config: { responseMimeType: 'application/json', abortSignal: AbortSignal.timeout(timeoutMs) }
    });
    text = response.text || '';
  } catch (err) {
    console.error(`Gemini (${GEMINI_MODEL}) falló:`, err);
    throw new AiUnavailableError();
  }
  try {
    const parsed: unknown = JSON.parse(text);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
  } catch (err) {
    console.error('Gemini devolvió un JSON inválido:', err);
  }
  throw new AiUnavailableError('La IA devolvió una respuesta que no se pudo leer. Probá de nuevo.');
}

// =========================================================================
// GENERADOR DE LOS 4 PILARES: ENTRE RETENCIÓN, VALOR, CONFIANZA Y MONETIZACIÓN
// =========================================================================
export async function generateFourPillarsPlanWithGemini(input: ProductInput): Promise<FourPillarsPlan> {
  const archetype = input.selectedArchetype || 'creator_founder';
  const isDigital = input.type === 'digital' || input.type === 'service';
  const digitalInfo = input.digitalDetails;

  // 1. Detectar nicho comercial del producto o servicio
  const detectedNicheId = detectNicheFromText(`${input.name} ${input.description || ''} ${input.detectedNiche || ''}`);
  const nicheDef = NICHE_DATABASE[detectedNicheId] || NICHE_DATABASE.general_ecommerce;

  // 2. Si el usuario ingresó un video específico de TikTok o Reel
  let customResolvedVideo: ResolvedVideo | null = null;
  if (input.referenceVideoUrl && input.referenceVideoUrl.trim()) {
    try {
      const platform = detectVideoPlatform(input.referenceVideoUrl);
      if (platform === 'tiktok') {
        customResolvedVideo = await resolveTikTokVideo(input.referenceVideoUrl);
      } else if (platform === 'instagram') {
        customResolvedVideo = await resolveInstagramReel(input.referenceVideoUrl);
      }
    } catch (e) {
      console.warn('Error resolviendo video personalizado:', e);
    }
  }

  // 2b. Búsqueda REAL EN VIVO de videos tendencia para este producto específico
  let liveTrendingVideos: LiveTrendingVideo[] = [];
  if (!customResolvedVideo && input.name && input.name.trim().length >= 2) {
    try {
      const liveSearch = await searchLiveVideosByPillar(input.name.trim());
      liveTrendingVideos = liveSearch.videos || [];
    } catch (e) {
      console.warn('Búsqueda live de videos tendencia falló, usando curados:', e);
    }
  }

  // Helper para elegir el mejor video real por pilar (o fallback curado)
  const pickReferenceForPillar = (pillar: ContentPillarType, fallbackIdx: number) => {
    if (customResolvedVideo) {
      return getNicheBenchmark(pillar, detectedNicheId, customResolvedVideo);
    }
    if (liveTrendingVideos.length > 0) {
      const exactMatch = liveTrendingVideos.find((v) => v.pillar === pillar);
      const picked = exactMatch || liveTrendingVideos[fallbackIdx % liveTrendingVideos.length];
      if (picked) {
        return {
          platform: picked.platform,
          title: picked.title,
          creator: picked.creator,
          views: picked.viewsCount,
          likes: picked.likesCount || 'Viral',
          videoUrl: picked.videoUrl,
          embedUrl: picked.embedUrl,
          originalUrl: picked.originalUrl,
          coverUrl: picked.coverUrl,
          whyItWorked: picked.whyItWorked,
          hookExplanation: picked.hookFormula
        };
      }
    }
    return getNicheBenchmark(pillar, detectedNicheId, null);
  };

  // 3. Si el usuario ingresó un perfil de competidor específico
  let competitorContext = '';
  if (input.competitorProfile && input.competitorProfile.trim()) {
    try {
      const cleanProfile = input.competitorProfile.trim();
      if (cleanProfile.includes('tiktok.com') || cleanProfile.startsWith('@')) {
        const profile = await fetchRealTikTokProfile(cleanProfile);
        if (profile) competitorContext = `PERFIL COMPETIDOR MODELADO: @${profile.username} (${profile.bio}).`;
      } else {
        const profile = await fetchRealInstagramProfile(cleanProfile);
        if (profile) competitorContext = `PERFIL COMPETIDOR MODELADO: @${profile.username} (${profile.bio}).`;
      }
    } catch (e) {
      console.warn('Error resolviendo perfil competidor:', e);
    }
  }

  const archetypesDict: Record<CreatorArchetypeId, string> = {
    creator_founder: 'Creator Founder (Construye en público, muestra el negocio detrás de escena, decisiones difíciles y visión)',
    industry_specialist: 'Especialista de Nicho (Autoridad implacable, datos duros, desgloses paso a paso y tutoriales de alta densidad)',
    relatable_entertainer: 'Espejo Cómico / Relatable (Sketches de situaciones cotidianas del cliente, ironía sana y contrastes)',
    curator_experimenter: 'Curador y Experimentador (Pruebas de estrés, comparativas A vs B, auditorías de terceros)',
    storyteller_visionary: 'Narrador Visionario (Historias de transformación humana, antes y después emocional, épica del cliente)'
  };

  const entityDescription = isDigital && digitalInfo
    ? `SERVICIO O PRODUCTO DIGITAL:
- Categoría: ${digitalInfo.category}
- Promesa de transformación: "${digitalInfo.transformationPromise || input.description}"
- Dolor crítico que resuelve: "${digitalInfo.painPointSolved || 'Pérdida de tiempo y fricción'}"
- Público objetivo: "${digitalInfo.targetAudience || 'Profesionales o negocios'}"
- Formato de entrega: "${digitalInfo.deliveryFormat || 'Online / Asesoría'}"
- URL de referencia: "${digitalInfo.websiteUrl || 'No especificada'}"`
    : `PRODUCTO FÍSICO:
- Nombre: "${input.name}"
- Descripción: "${input.description}"`;

  const promptText = `
Actúas como el Director Creativo de mayor nivel para creadores de video vertical en TikTok, Instagram Reels y YouTube Shorts (con las mecánicas de retención de Alex Hormozi y MrBeast).

Tu misión es crear el PLAN ESTRATÉGICO DE LOS 4 PILARES DE REDES SOCIALES para esta oferta:
Nombre: "${input.name}"
Nicho Comercial Detectado: ${nicheDef.label}
Tipo: ${input.type.toUpperCase()}
Arquetipo de Voz: ${archetypesDict[archetype]}
${competitorContext}

DETALLE DE LA OFERTA:
${entityDescription}

REGLAS DE ORO DE LOS 4 PILARES:
1. PILAR 1 - ENTRETENIMIENTO (ALCANCE / TOFU):
   - Misión: Atrapar a extraños que nunca te vieron. Cero autobombo.
   - Formato: Mito roto, POV relatable, ironía o demostración de choque.
2. PILAR 2 - EDUCACIÓN (VALOR / MOFU):
   - Misión: Que el usuario guarde el video. Utilidad quirúrgica en 20 segundos.
   - Formato: 3 errores silenciosos, regla contra-intuitiva o paso a paso sin relleno.
3. PILAR 3 - NARRACIÓN (CONFIANZA / MOFU):
   - Misión: Conectar con la persona detrás de la marca (clave para ${archetypesDict[archetype]}).
   - Formato: Por qué creamos esto, la decisión que casi me arruina, o el detrás de escena sin filtro.
4. PILAR 4 - CONVERSIÓN (MONETIZACIÓN / BOFU):
   - Misión: Facturación directa con fricción mínima.
   - Formato: Desarme de objeción + prueba irrefutable + llamada a la acción irresistible (ej: "Comenta PALABRA").

INSTRUCCIÓN DE RODAJE CON CELULAR:
- Si es FÍSICO: planos macro a 10cm, plano cenital 90°, luz natural a 45°.
- Si es DIGITAL / SERVICIO: plano medio mirando al lente con gestos firmes, captura de pantalla de laptop o tablet, B-roll escribiendo o mostrando el resultado en pantalla dividida.

Genera ÚNICAMENTE un objeto JSON válido con esta estructura:
{
  "entertainment": {
    "title": "Título corto y magnético",
    "hook0to3s": {
      "spokenText": "Frase exacta para decir en 0-3s",
      "visualAction": "Acción física en 0-1.5s frente a la cámara",
      "onScreenText": "Texto en zona segura de TikTok/IG",
      "psychologicalTrigger": "Curiosidad extrema / Romper expectativa"
    },
    "scriptOutline": [
      { "section": "Gancho", "time": "0s - 3s", "whatToSay": "...", "whatToShow": "..." },
      { "section": "Quiebre", "time": "3s - 12s", "whatToSay": "...", "whatToShow": "..." },
      { "section": "Remate", "time": "12s - 20s", "whatToSay": "...", "whatToShow": "..." }
    ],
    "directorNotes": {
      "shotAngle": "Ángulo exacto de celular",
      "domesticLighting": "Instrucción de luz casera",
      "pacingAndCuts": "Frecuencia de corte (ej: cada 1.2s)",
      "recommendedSoundtrack": "Estilo de audio viral o BPM"
    },
    "callToAction": {
      "spokenCta": "Frase final de cierre",
      "onScreenText": "Texto final en pantalla",
      "frictionLevel": "ultra_low"
    }
  },
  "education": { /* misma estructura */ },
  "storytelling": { /* misma estructura */ },
  "conversion": { /* misma estructura */ }
}
`;

  try {
    assertGeminiConfigured();
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [promptText],
      config: {
        responseMimeType: 'application/json',
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    if (!parsed.entertainment || !parsed.conversion) {
      throw new Error('Respuesta incompleta de Gemini');
    }

    return {
      id: `plan-${Date.now()}`,
      entityName: input.name,
      entityType: input.type,
      creatorArchetype: archetype,
      createdAt: new Date().toISOString(),
      detectedNiche: detectedNicheId,
      nicheLabel: nicheDef.label,
      nicheEmoji: nicheDef.emoji,
      competitorProfile: input.competitorProfile,
      referenceVideoSource: customResolvedVideo ? 'custom_video' : liveTrendingVideos.length > 0 ? 'live_search' : input.competitorProfile ? 'competitor_profile' : 'niche_curated',
      entertainment: {
        id: 'pill-ent',
        pillar: 'entertainment',
        pillarLabel: '1. Entretenimiento (Alcance Masivo)',
        referenceVideo: pickReferenceForPillar('entertainment', 0),
        ...parsed.entertainment
      },
      education: {
        id: 'pill-edu',
        pillar: 'education',
        pillarLabel: '2. Educación (Autoridad y Valor)',
        referenceVideo: pickReferenceForPillar('education', 1),
        ...parsed.education
      },
      storytelling: {
        id: 'pill-sto',
        pillar: 'storytelling',
        pillarLabel: '3. Narración (Confianza y Conexión)',
        referenceVideo: pickReferenceForPillar('storytelling', 2),
        ...parsed.storytelling
      },
      conversion: {
        id: 'pill-con',
        pillar: 'conversion',
        pillarLabel: '4. Conversión (Venta y Monetización)',
        referenceVideo: pickReferenceForPillar('conversion', 3),
        ...parsed.conversion
      }
    };
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    console.error(`Gemini (${GEMINI_MODEL}) falló al generar el plan de 4 pilares:`, err);
    throw new AiUnavailableError();
  }
}

export function getBenchmarkVideoForPillar(pillar: ContentPillarType, nicheOrText?: string) {
  return getNicheBenchmark(pillar, nicheOrText);
}


// =========================================================================
// REFINADOR DE IDEAS CRUDAS & CLIMA EMOCIONAL (LABORATORIO)
// =========================================================================
export async function refineIdeaWithGemini(input: RawIdeaInput): Promise<RefinedIdeaKit> {
  const vibesDict: Record<EmotionalVibe, { name: string; style: string }> = {
    peace_minimal: { name: 'Paz / Calma / Minimalismo', style: 'Cortes lentos (3-4s), luz suave natural, música lofi, voz serena y sin estridencias.' },
    energy_hype: { name: 'Energía / Adrenalina', style: 'Cortes cada 1.2s, micro-zooms, gancho disruptivo en el segundo 0.5, beat acelerado.' },
    vulnerability_raw: { name: 'Vulnerabilidad / Intimidad', style: 'Plano cerrado a los ojos, iluminación tenue lateral, confesión sincera, sin música estridente.' },
    urgency_alert: { name: 'Urgencia / Advertencia', style: 'Movimiento rápido hacia la cámara, textos en amarillo/rojo en Safe Zone, tono imperativo.' },
    humor_relatable: { name: 'Humor / Sarcasmo / Relatable', style: 'Contraste entre expectativa y realidad, remate seco, silencios cómicos de 0.5s.' }
  };

  const selectedVibe = vibesDict[input.targetVibe] || vibesDict.energy_hype;

  const promptText = `
Actúas como un Director de Rodaje de Élite para videos verticales (TikTok, Reels, Shorts).
El creador tiene esta IDEA CRUDA en mente:
"${input.rawThought}"

OBJETIVO EMOCIONAL Y CLIMA SELECCIONADO:
${selectedVibe.name}
Guía de estilo del clima: ${selectedVibe.style}

Tu trabajo es transformar esa idea suelta en un KIT DE RODAJE PASO A PASO LISTO PARA FILMAR CON EL CELULAR.
Devuelve ÚNICAMENTE un JSON con esta estructura:
{
  "hookTitle": "Título gancho del video",
  "hook0to3s": {
    "spokenText": "Frase exacta para detener el scroll",
    "visualAction": "Acción física frente al lente",
    "onScreenText": "Texto en Safe Zone"
  },
  "development": [
    { "step": 1, "title": "Paso 1", "spokenText": "...", "visualAction": "...", "durationSeconds": "3s - 7s" },
    { "step": 2, "title": "Paso 2", "spokenText": "...", "visualAction": "...", "durationSeconds": "7s - 14s" },
    { "step": 3, "title": "Paso 3", "spokenText": "...", "visualAction": "...", "durationSeconds": "14s - 22s" }
  ],
  "lightingAndSet": "Instrucción de luz y fondo casero adaptada al clima",
  "cameraAngles": ["Plano 1", "Plano 2", "Plano 3"],
  "editingFormula": {
    "cutFrequency": "Cada cuánto cortar",
    "sfxSuggestions": ["Sonido 1 (ej: Whoosh)", "Sonido 2 (ej: Pop)"],
    "bgMusicStyle": "Vibra y género musical recomendado",
    "captionStyling": "Estilo y color de subtítulos"
  },
  "callToAction": "Frase de cierre accionable"
}
`;

  try {
    assertGeminiConfigured();
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [promptText],
      config: { responseMimeType: 'application/json' }
    });

    const parsed = JSON.parse(response.text || '{}');
    return {
      id: `idea-${Date.now()}`,
      originalIdea: input.rawThought,
      targetVibe: input.targetVibe,
      ...parsed
    };
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    console.error(`Gemini (${GEMINI_MODEL}) falló al refinar la idea:`, err);
    throw new AiUnavailableError();
  }
}

// =========================================================================
// BÓVEDA DE MICRO-CLIPS & DINÁMICAS DE CAMEO
// =========================================================================
export async function generateMicroClipsWithGemini(context: { productName?: string; category?: MicroFormatCategory }): Promise<MicroClipTemplate[]> {
  const name = context.productName || 'tu producto o servicio';

  return [
    {
      id: 'clip-1',
      title: 'El Loop Infinito de 7 Segundos con Texto Largo',
      category: 'loop_7s_text',
      categoryLabel: 'Micro-Short de Retención 200%',
      durationSeconds: '7 segundos',
      algorithmicReason: 'El video dura 7s pero el texto toma 9s en leerse. El usuario lo lee en bucle dos veces, logrando un 200% de retención algorítmica y forzando a TikTok/Reels a viralizarlo.',
      filmingSteps: [
        'Grabá 7 segundos de un B-roll estético de tu producto o de vos trabajando concentrado (sin hablar).',
        'Caminá despacio o mostrá una textura en movimiento continuo que no tenga un inicio y fin obvio para que el loop sea invisible.',
        'Colocá un texto en pantalla de 4 líneas con una reflexión profunda, lección dura o secreto del rubro.'
      ],
      soundAndEditingRecipe: {
        sfxCue: 'Audio en tendencia sutil sin voz humana',
        musicVibe: 'Audio etéreo / Lofi looping track',
        zoomEffect: 'Lento zoom in digital del 3% a lo largo de los 7s'
      }
    },
    {
      id: 'clip-2',
      title: 'El Cameo Doble: "Yo vs Mi Yo del Pasado"',
      category: 'cameo_dual_role',
      categoryLabel: 'Cameo de Dos Personajes',
      durationSeconds: '20 segundos',
      algorithmicReason: 'La comedia de identificación personal genera picos de comentarios y compartidos en WhatsApp entre colegas.',
      filmingSteps: [
        'Personaje 1 (Tu yo del pasado): Te ponés una gorra o campera y mirás hacia la izquierda. Hacés la pregunta ingenua o te quejás del dolor típico.',
        'Personaje 2 (Tu yo actual): Te sacás la gorra y mirás hacia la derecha respondiéndole con la solución obvia.',
        'Cambiá de lado con un corte limpio sin mover la cámara del trípode o taza.'
      ],
      scriptDialogue: [
        { character: 'Yo del Pasado (Gorra)', dialogue: `"Che, ¿cómo hacés para conseguir resultados con ${name} sin volverte loco?"`, cameraAngle: 'Plano Medio mirando a la izquierda' },
        { character: 'Yo Actual (Normal)', dialogue: `"Fácil: dejé de hacer lo que hace todo el mundo y apliqué esta sola regla..."`, cameraAngle: 'Plano Medio mirando a la derecha' },
        { character: 'Yo del Pasado (Gorra)', dialogue: `"¿En serio era tan simple? No te puedo creer."`, cameraAngle: 'Primer Plano sorprendido' }
      ],
      soundAndEditingRecipe: {
        sfxCue: 'Sonido "Whoosh" cada vez que cambiás de personaje',
        musicVibe: 'Beat cómico / Bassline juguetón',
        zoomEffect: 'Corte seco con ligero cambio de encuadre'
      }
    },
    {
      id: 'clip-3',
      title: 'El Cliente Escéptico que se Sorprende en Vivo',
      category: 'cameo_skeptic',
      categoryLabel: 'Cameo con Interacción Real',
      durationSeconds: '18 segundos',
      algorithmicReason: 'Desarma la objeción más difícil de tu negocio mostrando la reacción genuina de otra persona.',
      filmingSteps: [
        'Pedile a un cliente, socio o amigo que te haga la crítica más dura de tu producto o servicio en voz alta.',
        'Mostrale la solución en 3 segundos en vivo (el producto funcionando o la pantalla).',
        'Capturá el primerísimo primer plano de su reacción honesta de sorpresa.'
      ],
      scriptDialogue: [
        { character: 'Amigo / Cliente', dialogue: `"Todo muy lindo, pero esto seguro tarda un montón o sale carísimo."`, cameraAngle: 'Plano medio de lado' },
        { character: 'Vos', dialogue: `"Mirá esto. Hacé clic acá... fijate cuánto tardó."`, cameraAngle: 'Plano subjetivo (POV) mostrando la prueba' },
        { character: 'Amigo / Cliente', dialogue: `"Ah no... pará, ¿en serio? ¿Así de rápido?"`, cameraAngle: 'Primer plano al rostro de asombro' }
      ],
      soundAndEditingRecipe: {
        sfxCue: 'Click o efecto de sonido táctil en la demostración',
        musicVibe: 'Silencio en la objeción, beat ascendente en la sorpresa',
        zoomEffect: 'Snap zoom rápido en la reacción de sorpresa'
      }
    },
    {
      id: 'clip-4',
      title: 'Match Cut Sensorial: Del Embalaje al Resultado',
      category: 'match_cut_sensory',
      categoryLabel: 'Transición Cinemática Viral',
      durationSeconds: '12 segundos',
      algorithmicReason: 'Las transiciones táctiles impecables disparan la tasa de repetición (rewatch rate) en TikTok.',
      filmingSteps: [
        'Toma 1: Tirás el producto o abres la laptop hacia abajo en un movimiento rápido.',
        'Toma 2: Cortás exactamente en el momento de mayor velocidad y empatás con el producto abierto o el software listo.',
        'El sonido del golpe debe coincidir con el golpe de batería de la música.'
      ],
      soundAndEditingRecipe: {
        sfxCue: 'Efecto de sonido "Boom" o "Impact" sincronizado con el corte',
        musicVibe: 'Beat electrónico o Trap rítmico con caída pesada (drop)',
        zoomEffect: 'Flash blanco de 2 fotogramas en el punto de corte'
      }
    }
  ];
}

// ==========================================
// 8. AUDITORÍA CREATIVA DE VIDEO (TIKTOK / REELS) CON GEMINI 3.8 FLASH
// ==========================================
export async function auditVideoCreativelyWithGemini(
  video: ResolvedVideo,
  businessContext?: string
): Promise<VideoCreativeAudit> {
  const promptText = `
Actúas como un Director Creativo de Alto Rendimiento para TikTok y Reels (especialista en Creative Quality Score - CQS, hooks de 0-3 segundos y retención algorítmica).

Analiza el siguiente video extraído directamente de ${video.platform.toUpperCase()}:
- Título / Pie de video: "${video.title}"
- Creador: @${video.author.username} (${video.author.nickname || ''})
- Métricas: ${video.metrics.views ? `${video.metrics.views.toLocaleString()} vistas, ${video.metrics.likes?.toLocaleString()} likes` : 'Sin métricas públicas'}
- Audio / Canción: ${video.music?.title ? `"${video.music.title}" por ${video.music.author}` : 'Sonido original'}
- Contexto de negocio opcional: "${businessContext || 'Negocio general / Marca creadora'}"

Genera una auditoría quirúrgica y profesional en formato JSON estricto:
{
  "cqsScore": 82, // Número entero entre 40 y 98
  "cqsBreakdown": {
    "visualPacing": 26, // max 30 (frecuencia de cortes cada 1.2s-2.0s)
    "audioClarity": 22, // max 25 (balance voz vs música de fondo)
    "lightingFraming": 21, // max 25 (iluminación smartphone, encuadre 9:16 y regla de tercios)
    "ctaStrength": 13 // max 20 (fricción del llamado a la acción)
  },
  "detectedPillar": "Entretenimiento (Alcance)", // Debe ser uno de: "Entretenimiento (Alcance)", "Educación (Valor)", "Narración (Confianza)", "Conversión (Venta)"
  "pillarAnalysis": "Explicación concreta de 1 o 2 oraciones del por qué clasifica en este pilar y cuál fue su intención algorítmica.",
  "hookAudit": {
    "score": 85, // 0-100
    "verdict": "excelente", // "excelente" | "promedio" | "debil"
    "hookType": "Pregunta de dolor agudo con interrupción visual",
    "first3sObservation": "Diagnóstico de qué ocurre en los primeros 3 segundos (texto en pantalla, movimiento de cámara, gancho verbal).",
    "actionableImprovement": "Sugerencia directa y aplicable para hacer el gancho aún más magnético."
  },
  "remixBlueprint": {
    "angleTitle": "Título del concepto adaptado",
    "concept": "Explicación de cómo replicar la fórmula de este video para tu propio producto o servicio.",
    "hookVariation": "Frase exacta para decir en los primeros 3 segundos al grabar tu versión.",
    "stepByStepScript": [
      "0-3s: Gancho visual y verbal...",
      "3-15s: Demostración rápida del dolor o conflicto...",
      "15-30s: Revelación de la solución con corte rápido...",
      "30-40s: Llamada a la acción de baja fricción."
    ],
    "suggestedFormat": "Cameo Doble Rol" // "Bóveda de Micro-Clips" | "Cameo Doble Rol" | "Cliente Escéptico" | "Tutorial 30s"
  }
}
`;

  try {
    assertGeminiConfigured();

    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [promptText],
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    if (!parsed.cqsScore || !parsed.hookAudit) {
      throw new Error('Respuesta incompleta de Gemini para la auditoría de video');
    }

    return {
      id: `audit-${Date.now()}`,
      videoId: video.id,
      platform: video.platform,
      ...parsed
    };
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    console.error(`Gemini (${GEMINI_MODEL}) falló al auditar el video:`, err);
    throw new AiUnavailableError();
  }
}




// =========================================================================
// IDENTIFICAR PRODUCTO DESDE UNA FOTO (búsqueda por foto del MVP)
// =========================================================================
export interface PhotoProductIdentification {
  /** Nombre corto del producto o servicio, en español. */
  productName: string;
  /** Término de búsqueda corto (2 a 4 palabras) para TikTok e Instagram. */
  searchTerm: string;
  /** Rubro detectado, por ejemplo "cosmética natural" o "gastronomía". */
  niche?: string;
}

const MAX_IMAGE_BASE64_CHARS = 6_000_000; // ~4.5 MB de imagen

export async function identifyProductFromImage(imageDataUrl: string): Promise<PhotoProductIdentification> {
  assertGeminiConfigured();

  const match = /^data:(image\/(?:jpeg|jpg|png|webp|heic|heif));base64,(.+)$/i.exec(imageDataUrl || '');
  if (!match) {
    throw new Error('La foto debe ser una imagen JPG, PNG, WEBP o HEIC.');
  }
  const [, mimeType, data] = match;
  if (data.length > MAX_IMAGE_BASE64_CHARS) {
    throw new Error('La foto es demasiado grande. Probá con una imagen de menos de 4 MB.');
  }

  const prompt = `Mirá esta foto de un producto o servicio de un emprendedor.
Respondé SOLO con un JSON con esta forma exacta:
{"productName": "nombre corto del producto en español", "searchTerm": "2 a 4 palabras en español para buscar videos de este producto en TikTok e Instagram", "niche": "rubro en pocas palabras"}
Usá términos genéricos que la gente realmente busca (por ejemplo "velas de soja", no la marca).
Si la foto no muestra un producto o servicio reconocible, respondé {"productName": "", "searchTerm": "", "niche": ""}.`;

  let parsed: Partial<PhotoProductIdentification> = {};
  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          role: 'user',
          parts: [{ inlineData: { mimeType: mimeType.toLowerCase(), data } }, { text: prompt }]
        }
      ],
      config: { responseMimeType: 'application/json' }
    });
    parsed = JSON.parse(response.text || '{}');
  } catch (err) {
    console.error(`Gemini (${GEMINI_MODEL}) falló al identificar el producto de la foto:`, err);
    throw new AiUnavailableError('No pudimos analizar la foto en este momento. Probá de nuevo o escribí el producto.');
  }

  const productName = (parsed.productName || '').trim();
  const searchTerm = (parsed.searchTerm || productName).trim();
  if (!searchTerm) {
    throw new Error('No reconocimos un producto en la foto. Probá con otra foto o escribí qué vendés.');
  }

  return {
    productName: productName || searchTerm,
    searchTerm,
    niche: parsed.niche?.trim() || undefined
  };
}

// =========================================================================
// ADAPTAR LAS 4 BASES A LA CUENTA DEL CLIENTE
// =========================================================================
const PILLAR_NAMES_ES: Record<ContentPillarType, string> = {
  education: 'Educación',
  entertainment: 'Entretenimiento',
  storytelling: 'Narración',
  conversion: 'Ventas'
};

/**
 * Escribe un gancho y una idea de video por base, adaptados al perfil real del cliente
 * y tomando como referencia los videos encontrados para cada base.
 */
export async function adaptPillarsToProfile(params: {
  productQuery: string;
  profile: RealSocialProfile;
  videos: LiveTrendingVideo[];
}): Promise<Record<ContentPillarType, PillarAdaptation>> {
  assertGeminiConfigured();
  const { productQuery, profile, videos } = params;

  const referencesByPillar = PILLAR_ORDER.map((pillar) => {
    const titles = videos
      .filter((v) => v.pillar === pillar)
      .slice(0, 3)
      .map((v) => `  - "${v.title.slice(0, 120).replace(/\s+/g, ' ')}" (${v.viewsCount} vistas)`)
      .join('\n');
    return `${PILLAR_NAMES_ES[pillar]} (${pillar}):\n${titles || '  - (sin videos de referencia)'}`;
  }).join('\n\n');

  const prompt = `Sos estratega de contenido para emprendedores en TikTok e Instagram. Escribí en español rioplatense.

CUENTA DEL CLIENTE (datos reales):
- Plataforma: ${profile.platform}
- Usuario: @${profile.username}
- Nombre: ${profile.fullName ?? 'sin dato'}
- Bio: ${(profile.bio ?? 'sin dato').replace(/\n/g, ' ')}
- Rubro declarado: ${profile.category ?? 'sin dato'}
- Seguidores: ${profile.followersCount ?? 'sin dato'}

PRODUCTO O SERVICIO QUE QUIERE PROMOCIONAR: "${productQuery}"

VIDEOS QUE HOY FUNCIONAN EN CADA BASE (referencia de formato):
${referencesByPillar}

Para cada una de las 4 bases, escribí:
- "hook": la primera frase del video (máximo 15 palabras), con el tono que sugiere la bio y el rubro de esta cuenta.
- "idea": una idea concreta de video en 1 o 2 frases, realista para una cuenta de este tamaño, inspirada en el formato de las referencias.
No inventes datos de la cuenta que no figuran arriba.

Respondé SOLO con este JSON:
{"education": {"hook": "...", "idea": "..."}, "entertainment": {"hook": "...", "idea": "..."}, "storytelling": {"hook": "...", "idea": "..."}, "conversion": {"hook": "...", "idea": "..."}}`;

  let parsed: Partial<Record<ContentPillarType, Partial<PillarAdaptation>>> = {};
  try {
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [prompt],
      config: { responseMimeType: 'application/json' }
    });
    parsed = JSON.parse(response.text || '{}');
  } catch (err) {
    console.error(`Gemini (${GEMINI_MODEL}) falló al adaptar las bases al perfil:`, err);
    throw new AiUnavailableError('No pudimos adaptar las ideas a tu cuenta en este momento. Los videos igual se muestran.');
  }

  const result = {} as Record<ContentPillarType, PillarAdaptation>;
  for (const pillar of PILLAR_ORDER) {
    const hook = parsed[pillar]?.hook?.trim();
    const idea = parsed[pillar]?.idea?.trim();
    if (!hook || !idea) {
      throw new AiUnavailableError('La IA devolvió una adaptación incompleta. Probá buscar de nuevo.');
    }
    result[pillar] = { hook, idea };
  }
  return result;
}
