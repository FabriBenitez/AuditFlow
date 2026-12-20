'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Sparkles,
  Eye,
  Heart,
  X,
  Zap,
  Check,
  Copy,
  Smartphone,
  Award,
  Search,
  ExternalLink,
  RotateCcw,
  Flame,
  TrendingUp,
  Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CURATED_VIRAL_BENCHMARKS } from '@/lib/viralRecommendationsData';
import { ViralRecommendedVideo, ContentPillarType, BusinessArchetype, ViralTrendCategory } from '@/types';
import type { LiveTrendingVideo, LiveViralSearchResponse } from '@/lib/liveViralSearch';
import { FeedbackPrompt } from '@/components/feedback/FeedbackPrompt';

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const QUICK_PRODUCT_IDEAS = [
  { label: '🧉 Mate térmico', query: 'Mate térmico Stanley' },
  { label: '🕯️ Velas de soja', query: 'Velas de soja artesanales' },
  { label: '🎧 Auriculares', query: 'Auriculares bluetooth' },
  { label: '✨ Skincare', query: 'Skincare coreano' },
  { label: '☕ Café', query: 'Café de especialidad' },
  { label: '👟 Zapatillas', query: 'Zapatillas urbanas' }
];

const LOADING_STEPS = [
  { emoji: '🔍', text: 'Carpi está escaneando TikTok en vivo...' },
  { emoji: '📸', text: 'Buscando Reels que hoy la están rompiendo...' },
  { emoji: '💎', text: 'Calculando ratio vistas ÷ seguidores...' },
  { emoji: '🎬', text: 'Ordenando los mejores ganchos para tu producto...' }
];

const PILLAR_FILTERS: { id: ContentPillarType | 'all'; label: string; emoji: string; pillBg: string; pillText: string }[] = [
  { id: 'all', label: 'Todos', emoji: '✨', pillBg: 'bg-[#F2EDFF]', pillText: 'text-[#6C47FF]' },
  { id: 'entertainment', label: 'Entretenimiento', emoji: '🚀', pillBg: 'bg-[#FFF0E6]', pillText: 'text-[#D9531E]' },
  { id: 'education', label: 'Educación', emoji: '💡', pillBg: 'bg-[#E8F6FF]', pillText: 'text-[#1D77AD]' },
  { id: 'storytelling', label: 'Narración', emoji: '🤝', pillBg: 'bg-[#F5E8FF]', pillText: 'text-[#8B3DFF]' },
  { id: 'conversion', label: 'Ventas', emoji: '💰', pillBg: 'bg-[#E6FAF3]', pillText: 'text-[#008C63]' }
];

const PILLAR_BADGE_STYLES: Record<ContentPillarType, string> = {
  entertainment: 'bg-[#FFF0E6] text-[#D9531E] border-[#FFD5B8]',
  education: 'bg-[#E8F6FF] text-[#1D77AD] border-[#BDE4FF]',
  storytelling: 'bg-[#F2EDFF] text-[#6C47FF] border-[#DFD4FF]',
  conversion: 'bg-[#E6FAF3] text-[#008C63] border-[#B3F0DC]'
};

const NICHE_FILTERS: { id: BusinessArchetype | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos los rubros' },
  { id: 'ecommerce_physical', label: '🛍️ Tienda / Físico' },
  { id: 'saas_tech_digital', label: '💻 Digital' },
  { id: 'personal_brand_creator', label: '👤 Marca Personal' },
  { id: 'local_gastro_retail', label: '☕ Gastro / Local' },
  { id: 'b2b_services_high_ticket', label: '💼 Servicios' }
];

const TREND_CATEGORY_FILTERS: { id: ViralTrendCategory; label: string; shortDesc: string }[] = [
  { id: 'all', label: '✨ Todo', shortDesc: 'Todos los videos' },
  { id: 'breakout_gem', label: '💎 Gemas Breakout', shortDesc: 'Cuentas chicas con alto ratio' },
  { id: 'massive_viral', label: '🔥 Virales Masivos', shortDesc: 'Cientos de miles de vistas' }
];

interface BottomSheetTarget {
  id: string;
  title: string;
  creator: string;
  viewsCount: string;
  hookFormula: string;
  whyItWorked: string;
  noviceTip: string;
}

/**
 * Achica la foto en el navegador (máx. 1024 px, JPEG) para que viaje liviana a la API.
 */
function resizeImageToDataUrl(file: File, maxSide = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('No pudimos procesar la foto.'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No pudimos abrir esa foto. Probá con una JPG o PNG.'));
    };
    img.src = url;
  });
}

export function ViralRadarFeed() {
  // Buscador en vivo
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<LiveViralSearchResponse | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);
  // Cuenta del cliente, para ordenar y adaptar los videos a su perfil
  const [clientHandle, setClientHandle] = useState('');
  const [clientPlatform, setClientPlatform] = useState<'instagram' | 'tiktok'>('instagram');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('auditflow_client_account');
      if (saved) {
        const parsed = JSON.parse(saved) as { handle?: string; platform?: 'instagram' | 'tiktok' };
        if (parsed.handle) setClientHandle(parsed.handle);
        if (parsed.platform === 'tiktok' || parsed.platform === 'instagram') setClientPlatform(parsed.platform);
      }
    } catch {
      // localStorage no disponible: se sigue sin cuenta guardada
    }
  }, []);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Filtros
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'tiktok' | 'instagram' | 'youtube_shorts'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ViralTrendCategory>('all');
  const [selectedPillar, setSelectedPillar] = useState<ContentPillarType | 'all'>('all');
  const [selectedNiche, setSelectedNiche] = useState<BusinessArchetype | 'all'>('all');

  // Reproductor inline
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  // Bottom Sheet nativo móvil (Mobbin / Pageflows style) para Replicar Video
  const [sheetVideo, setSheetVideo] = useState<BottomSheetTarget | null>(null);
  const [userProductName, setUserProductName] = useState('');
  const [generatedScript, setGeneratedScript] = useState<{
    hook: string;
    steps: string[];
    cta: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Ciclar pasos de animación mientras busca en vivo
  useEffect(() => {
    if (!isSearching) {
      setLoadingStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStepIdx((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1400);
    return () => clearInterval(timer);
  }, [isSearching]);

  const runLiveProductSearch = async (customQuery?: string, photoOverride?: string | null) => {
    const q = (customQuery ?? searchQuery).trim();
    const photo = photoOverride !== undefined ? photoOverride : (customQuery !== undefined ? null : photoDataUrl);
    if (q.length < 2 && !photo) {
      setSearchError('Escribí al menos 2 letras de tu producto o servicio, o subí una foto.');
      return;
    }

    if (customQuery !== undefined) {
      setSearchQuery(customQuery);
    }

    setIsSearching(true);
    setSearchError(null);
    setPlayingVideoId(null);
    setSheetVideo(null);

    try {
      const res = await fetch('/api/viral/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          ...(photo ? { imageBase64: photo } : {}),
          ...(clientHandle.trim() ? { clientHandle: clientHandle.trim(), clientPlatform } : {})
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No pudimos completar la búsqueda en vivo.');
      }

      const result = data as LiveViralSearchResponse;
      setLiveResult(result);
      try {
        localStorage.setItem(
          'auditflow_client_account',
          JSON.stringify({ handle: clientHandle.trim(), platform: clientPlatform })
        );
      } catch {
        // sin localStorage: no se recuerda la cuenta
      }
      setUserProductName(q || result.identifiedFromPhoto?.productName || result.query);
      if (!q && result.query) setSearchQuery(result.query);
      setSelectedPlatform('all');
      setSelectedPillar('all');
      setSelectedCategory('all');
    } catch (err: unknown) {
      setSearchError(err instanceof Error ? err.message : 'Error buscando tendencias en vivo.');
    } finally {
      setIsSearching(false);
    }
  };

  const handlePhotoSelected = async (file?: File | null) => {
    if (!file) return;
    setSearchError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setPhotoDataUrl(dataUrl);
      await runLiveProductSearch(searchQuery, dataUrl);
    } catch (err: unknown) {
      setSearchError(err instanceof Error ? err.message : 'No pudimos procesar la foto.');
    } finally {
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const clearLiveSearch = () => {
    setLiveResult(null);
    setPhotoDataUrl(null);
    setSearchQuery('');
    setSearchError(null);
    setPlayingVideoId(null);
  };

  const filteredLiveVideos: LiveTrendingVideo[] = (liveResult?.videos || []).filter((v) => {
    if (selectedPlatform !== 'all' && v.platform !== selectedPlatform) return false;
    if (selectedCategory !== 'all' && v.trendCategory !== selectedCategory) return false;
    if (selectedPillar !== 'all' && v.pillar !== selectedPillar) return false;
    return true;
  });

  const filteredCuratedVideos: ViralRecommendedVideo[] = CURATED_VIRAL_BENCHMARKS.filter((item) => {
    if (selectedCategory !== 'all' && item.trendCategory !== selectedCategory) return false;
    if (selectedPillar !== 'all' && item.pillar !== selectedPillar) return false;
    if (selectedNiche !== 'all' && item.niche !== selectedNiche) return false;
    return true;
  });

  const togglePlayInline = (videoId: string) => {
    setPlayingVideoId((prev) => (prev === videoId ? null : videoId));
  };

  const buildScriptFor = (target: BottomSheetTarget, productOverride?: string) => {
    const productName = (productOverride ?? userProductName).trim() || liveResult?.query || 'tu producto';
    const keyword = productName.split(' ')[0].toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'INFO';

    setGeneratedScript({
      hook: `"Si estás buscando ${productName}, frená y mirá esto antes de comprar..."`,
      steps: [
        `0-3s (Gancho visual): Celular a 15cm mostrando ${productName} en movimiento. Decí la frase directo, sin saludar.`,
        `3-12s (Prueba real): Replicá el ritmo de "${target.title.slice(0, 48)}..." haciendo cortes cada 2 segundos.`,
        `12-24s (Resultado): Mostrá el beneficio principal con luz natural de ventana.`,
        `24-30s (Cierre): "Comentá '${keyword}' y te paso precio y detalles por mensaje privado".`
      ],
      cta: `Comentá "${keyword}" para recibir toda la info al privado.`
    });
  };

  const openRemixSheet = (target: BottomSheetTarget) => {
    const defaultName = userProductName || liveResult?.query || '';
    setSheetVideo(target);
    setUserProductName(defaultName);
    setCopied(false);
    buildScriptFor(target, defaultName);
  };

  const copyScriptToClipboard = () => {
    if (!generatedScript) return;
    const text = `GANCHO (0-3s):\n${generatedScript.hook}\n\nPASOS CON TU CELULAR:\n${generatedScript.steps.join('\n')}\n\nCIERRE (CTA): ${generatedScript.cta}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2400);
  };

  return (
    <div className="space-y-5 max-w-5xl mx-auto pb-28 px-1 sm:px-3">

      {/* ===================================================================== */}
      {/* HERO GAMIFICADO CON CARPI + BUSCADOR EN VIVO (Preezy + Talkie Style)  */}
      {/* ===================================================================== */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
        className="pegala-card p-5 sm:p-6 relative overflow-hidden"
      >
        {/* Decoraciones suaves de color */}
        <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-[#6C47FF]/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 w-36 h-36 rounded-full bg-[#FFB800]/15 blur-2xl" />

        <div className="relative z-10 space-y-4">
          {/* Fila superior: Mascota Carpi + Saludo amigable */}
          <div className="flex items-center gap-3.5 sm:gap-5">
            <motion.div
              whileTap={{ scale: 0.9, rotate: -6 }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-[26px] bg-[#FFF0E6] border-2 border-[#FFD5B8] shadow-[0_6px_0_#FFD5B8] overflow-hidden shrink-0 animate-float cursor-pointer relative"
            >
              <img
                src="/mascot/carpi-hero.jpg"
                alt="Carpi te ayuda a pegar tu video"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-4xl -z-10">🦫</span>
            </motion.div>

            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6FAF3] border border-[#B3F0DC] text-[#008C63] text-[11px] font-extrabold">
                <span className="w-2 h-2 rounded-full bg-[#00C48C] animate-pulse" />
                <span>TikTok + Reels + Shorts en vivo</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181826] leading-[1.12] tracking-tight">
                ¿Qué producto querés pegar hoy?
              </h1>
              <p className="text-xs sm:text-sm text-[#5B5B72] leading-snug">
                Soy <strong>Carpi</strong>. Escribí lo que vendés o subí una foto, y te muestro videos reales de Educación, Entretenimiento, Narración y Ventas para que copies el formato.
              </p>
            </div>
          </div>

          {/* Buscador Táctil Principal */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runLiveProductSearch();
            }}
            className="flex flex-col sm:flex-row gap-2.5"
          >
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#6C47FF] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ej: mate térmico, velas de soja, skincare..."
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#E5DACB] focus:border-[#6C47FF] focus:bg-white text-sm font-semibold text-[#181826] placeholder-[#9B96A8] focus:outline-none transition-all shadow-inner"
              />
            </div>

            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={isSearching}
              onClick={() => photoInputRef.current?.click()}
              className="px-4 py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 bg-white border-2 border-[#E5DACB] text-[#4B29D6] hover:border-[#6C47FF] disabled:opacity-60 shrink-0 btn-press"
              aria-label="Buscar con una foto del producto"
            >
              {photoDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoDataUrl} alt="" className="w-5 h-5 rounded object-cover" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <span>Foto</span>
            </button>

            <button
              type="submit"
              disabled={isSearching}
              className="btn-3d-violet btn-press px-6 py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSearching ? 'Buscando...' : 'Buscar Virales'}</span>
            </button>
          </form>

          {/* Cuenta del cliente (opcional) */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="inline-flex rounded-2xl border-2 border-[#E5DACB] bg-white p-1 shrink-0">
              {(['instagram', 'tiktok'] as const).map((pl) => (
                <button
                  key={pl}
                  type="button"
                  onClick={() => setClientPlatform(pl)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition-colors ${
                    clientPlatform === pl ? 'bg-[#181826] text-white' : 'text-[#5B5B72]'
                  }`}
                >
                  {pl === 'instagram' ? 'Instagram' : 'TikTok'}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={clientHandle}
              onChange={(e) => setClientHandle(e.target.value)}
              placeholder="Tu cuenta (opcional): @tunegocio"
              aria-label="Tu cuenta de Instagram o TikTok"
              className="flex-1 px-4 py-2.5 rounded-2xl bg-[#FFFBF5] border-2 border-[#E5DACB] focus:border-[#6C47FF] focus:bg-white text-xs font-semibold text-[#181826] placeholder-[#9B96A8] focus:outline-none"
            />
          </div>

          {/* Chips rápidos con rebote */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {QUICK_PRODUCT_IDEAS.map((idea) => (
              <motion.button
                key={idea.query}
                type="button"
                whileTap={{ scale: 0.92 }}
                disabled={isSearching}
                onClick={() => runLiveProductSearch(idea.query)}
                className="px-3.5 py-2 rounded-2xl text-xs font-bold bg-[#FFF5E8] hover:bg-[#FFEAD0] text-[#4A3B2C] border-2 border-[#EFE0CC] shrink-0 transition-colors"
              >
                {idea.label}
              </motion.button>
            ))}
          </div>

          {/* Loader Animado Estilo AI Marketing App */}
          <AnimatePresence>
            {isSearching && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 rounded-2xl bg-[#F2EDFF] border-2 border-[#DFD4FF] flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] }}
                    transition={{ repeat: Infinity, duration: 1.1 }}
                    className="w-10 h-10 rounded-xl bg-white border border-[#DFD4FF] flex items-center justify-center text-xl shadow-sm shrink-0"
                  >
                    {LOADING_STEPS[loadingStepIdx].emoji}
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={loadingStepIdx}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="text-xs sm:text-sm font-extrabold text-[#4B29D6]"
                      >
                        {LOADING_STEPS[loadingStepIdx].text}
                      </motion.p>
                    </AnimatePresence>
                    <div className="mt-2 h-2 w-full rounded-full bg-white overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-[#6C47FF] via-[#FF5A5F] to-[#FFB800]"
                        initial={{ width: '15%' }}
                        animate={{ width: `${((loadingStepIdx + 1) / LOADING_STEPS.length) * 100}%` }}
                        transition={{ duration: 0.45 }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {searchError && (
            <div className="p-3.5 rounded-2xl bg-[#FFF0F0] border-2 border-[#FFC9CA] text-xs font-bold text-[#C8282D]">
              ⚠️ {searchError}
            </div>
          )}

          {liveResult && !isSearching && liveResult.searchMode === 'generic' && (
            <div className="p-3.5 rounded-2xl bg-[#FFF4D6] border-2 border-[#FFE08A] text-xs font-bold text-[#6B4700]">
              ⚠️ Búsqueda simple: para buscar videos de cada una de las 4 bases hace falta configurar SCRAPECREATORS_API_KEY. Por ahora la base de cada video se deduce de su título.
            </div>
          )}

          {liveResult && !isSearching && liveResult.clientProfile && (
            liveResult.clientProfile.isLiveVerified ? (
              <div className="p-3.5 rounded-2xl bg-[#F2EDFF] border-2 border-[#DFD4FF] text-xs font-bold text-[#4B29D6]">
                👤 Adaptado a @{liveResult.clientProfile.handle}
                {liveResult.clientProfile.followersCount !== undefined &&
                  ` (${liveResult.clientProfile.followersCount.toLocaleString()} seguidores${liveResult.clientProfile.category ? `, ${liveResult.clientProfile.category}` : ''})`}
                . Primero ves videos de cuentas de tamaño parecido a la tuya.
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#FFF4D6] border-2 border-[#FFE08A] text-xs font-bold text-[#6B4700]">
                ⚠️ No pudimos leer la cuenta @{liveResult.clientProfile.handle}: los videos no están adaptados a tu perfil. Revisá el usuario o la plataforma.
              </div>
            )
          )}

          {liveResult && !isSearching && liveResult.adaptationError && (
            <div className="p-3.5 rounded-2xl bg-[#FFF0F0] border-2 border-[#FFC9CA] text-xs font-bold text-[#C8282D]">
              ⚠️ {liveResult.adaptationError}
            </div>
          )}

          {liveResult && !isSearching && liveResult.pillarAdaptations && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PILLAR_FILTERS.filter((p) => p.id !== 'all' && (selectedPillar === 'all' || selectedPillar === p.id)).map((p) => {
                const adaptation = liveResult.pillarAdaptations?.[p.id as ContentPillarType];
                if (!adaptation) return null;
                return (
                  <div key={p.id} className={`p-3.5 rounded-2xl border-2 border-current/10 ${p.pillBg}`}>
                    <div className={`text-[11px] font-extrabold uppercase tracking-wide ${p.pillText}`}>
                      {p.emoji} {p.label} para tu cuenta
                    </div>
                    <p className="mt-1 text-sm font-extrabold text-[#181826]">&ldquo;{adaptation.hook}&rdquo;</p>
                    <p className="mt-1 text-xs text-[#4B4B60] leading-snug">{adaptation.idea}</p>
                  </div>
                );
              })}
            </div>
          )}

          {liveResult && !isSearching && liveResult.totalFound > 0 && (
            <FeedbackPrompt key={liveResult.query} feature="radar" context={liveResult.query} />
          )}

          {/* Resumen de Resultados Live + Accesos Directos */}
          {liveResult && !isSearching && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-[#E6FAF3] border-2 border-[#B3F0DC] space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-bold text-[#0D5942] space-y-1">
                  <div>
                    🎉 Carpi encontró <span className="underline">{liveResult.totalFound} videos reales</span> para &ldquo;{liveResult.query}&rdquo;
                    {liveResult.searchMode === 'by_pillar' && ' en las 4 bases'}
                  </div>
                  {liveResult.identifiedFromPhoto && (
                    <div className="text-[11px] font-semibold text-[#0D5942]/80">
                      📷 En la foto reconocimos: {liveResult.identifiedFromPhoto.productName}
                      {liveResult.identifiedFromPhoto.niche ? ` (${liveResult.identifiedFromPhoto.niche})` : ''}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={clearLiveSearch}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-[#B3F0DC] text-[11px] font-extrabold text-[#0D5942] btn-press"
                >
                  <RotateCcw className="w-3 h-3" /> Nueva búsqueda
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <a
                  href={liveResult.quickPlatformLinks.tiktokSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D7EFE6] text-[11px] font-bold text-[#181826] hover:border-[#6C47FF] transition-colors"
                >
                  <TikTokIcon className="w-3 h-3 text-[#181826]" />
                  <span>Abrir en TikTok</span>
                  <ExternalLink className="w-3 h-3 text-[#8A8A9E]" />
                </a>
                <a
                  href={liveResult.quickPlatformLinks.tiktokCreativeCenterUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D7EFE6] text-[11px] font-bold text-[#D9531E] hover:border-[#FF5A5F] transition-colors"
                >
                  <span>🔥 Creative Center</span>
                  <ExternalLink className="w-3 h-3 text-[#8A8A9E]" />
                </a>
                <a
                  href={liveResult.quickPlatformLinks.instagramTagUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#D7EFE6] text-[11px] font-bold text-[#C13584] hover:border-[#E1306C] transition-colors"
                >
                  <InstagramIcon className="w-3 h-3 text-[#E1306C]" />
                  <span>Ver en Instagram</span>
                  <ExternalLink className="w-3 h-3 text-[#8A8A9E]" />
                </a>
              </div>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* ===================================================================== */}
      {/* BARRA DE FILTROS ANIMADOS (Plataforma + Categoría + Pilares)          */}
      {/* ===================================================================== */}
      <div className="space-y-2.5">
        {/* Filtros de Plataforma cuando hay resultados live */}
        {liveResult && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {[
              { id: 'all' as const, label: `Todas (${liveResult.videos.length})` },
              { id: 'tiktok' as const, label: `TikTok (${liveResult.videos.filter((v) => v.platform === 'tiktok').length})` },
              { id: 'instagram' as const, label: `Reels (${liveResult.videos.filter((v) => v.platform === 'instagram').length})` },
              { id: 'youtube_shorts' as const, label: `Shorts (${liveResult.videos.filter((v) => v.platform === 'youtube_shorts').length})` }
            ].map((pl) => {
              const active = selectedPlatform === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setSelectedPlatform(pl.id)}
                  className={`relative px-4 py-2 rounded-2xl text-xs font-extrabold shrink-0 btn-press border-2 transition-colors ${
                    active
                      ? 'bg-[#181826] text-white border-[#181826] shadow-[0_3px_0_#000000]'
                      : 'bg-white text-[#4B4B60] border-[#EFE6DA] hover:border-[#6C47FF]/40'
                  }`}
                >
                  {pl.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Selector Gamificado: Todo vs Gemas Breakout vs Virales Masivos */}
        <div className="grid grid-cols-3 gap-2">
          {TREND_CATEGORY_FILTERS.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-2.5 sm:p-3 rounded-2xl text-left border-2 transition-all btn-press ${
                  isSelected
                    ? 'bg-[#6C47FF] border-[#5230DB] text-white shadow-[0_4px_0_#5230DB]'
                    : 'bg-white border-[#EFE6DA] text-[#181826] hover:border-[#6C47FF]/40'
                }`}
              >
                <span className="block text-xs sm:text-sm font-extrabold leading-tight">
                  {cat.label}
                </span>
                <span
                  className={`block text-[10px] mt-0.5 leading-tight hidden sm:block ${
                    isSelected ? 'text-white/80' : 'text-[#6B6B80]'
                  }`}
                >
                  {cat.shortDesc}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tip educativo cuando filtra por Gemas Breakout */}
        <AnimatePresence>
          {selectedCategory === 'breakout_gem' && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="p-3.5 rounded-2xl bg-[#FFF4D6] border-2 border-[#FFE08A] flex items-start gap-2.5 text-xs text-[#6B4700]"
            >
              <Award className="w-4 h-4 text-[#D69800] shrink-0 mt-0.5" />
              <p className="leading-snug">
                <strong>Truco de oro para empezar:</strong> Una Gema Breakout tiene muchas más vistas que seguidores (ej. 18x). Eso prueba que funcionó por el formato y vos también podés replicarlo.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pills de Pilares */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {PILLAR_FILTERS.map((p) => {
            const isSelected = selectedPillar === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPillar(p.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-extrabold shrink-0 flex items-center gap-1.5 border-2 btn-press transition-all ${
                  isSelected
                    ? `${p.pillBg} ${p.pillText} border-current shadow-sm`
                    : 'bg-white text-[#5B5B72] border-[#EFE6DA]'
                }`}
              >
                <span>{p.emoji}</span>
                <span>{p.label}</span>
                {liveResult?.pillarCounts && p.id !== 'all' && (
                  <span className="opacity-70">({liveResult.pillarCounts[p.id]})</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Rubros (solo en vista inicial curada) */}
        {!liveResult && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {NICHE_FILTERS.map((n) => {
              const isSelected = selectedNiche === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedNiche(n.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold shrink-0 border transition-all ${
                    isSelected
                      ? 'bg-[#181826] text-white border-[#181826]'
                      : 'bg-white/80 text-[#6B6B80] border-[#EFE6DA]'
                  }`}
                >
                  {n.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* FEED DE TARJETAS BENTO MÓVILES (LIVE O CURADAS)                       */}
      {/* ===================================================================== */}
      {liveResult ? (
        filteredLiveVideos.length === 0 ? (
          <div className="pegala-card p-8 text-center space-y-2">
            <p className="font-display text-base font-extrabold text-[#181826]">
              No encontramos videos con ese filtro para &ldquo;{liveResult.query}&rdquo;
            </p>
            <p className="text-xs text-[#6B6B80]">
              Tocá &ldquo;✨ Todo&rdquo; o &ldquo;Todas&rdquo; para ver los {liveResult.totalFound} videos reales encontrados.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredLiveVideos.map((video, idx) => {
              const isPlaying = playingVideoId === video.id;
              return (
                <motion.article
                  key={video.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.3), duration: 0.32 }}
                  className="pegala-card overflow-hidden flex flex-col justify-between"
                >
                  {/* Visor 9:16 Vertical */}
                  <div className="p-2.5 pb-0">
                    <div className="relative aspect-[9/14] rounded-[22px] bg-[#181826] overflow-hidden flex items-center justify-center shadow-inner">
                      {isPlaying ? (
                        video.videoUrl ? (
                          <video
                            src={video.videoUrl}
                            controls
                            autoPlay
                            loop
                            playsInline
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <iframe
                            src={video.embedUrl}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            scrolling="no"
                          />
                        )
                      ) : (
                        <div
                          className="relative w-full h-full cursor-pointer group"
                          onClick={() => togglePlayInline(video.id)}
                        >
                          <img
                            src={video.coverUrl}
                            alt={video.title}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80';
                            }}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#181826]/90 via-transparent to-[#181826]/40" />

                          {/* Botón Play Táctil */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-16 h-16 rounded-full bg-white/95 text-[#6C47FF] flex items-center justify-center shadow-[0_6px_0_rgba(108,71,255,0.35)] group-active:scale-90 transition-transform">
                              <Play className="w-7 h-7 fill-[#6C47FF] translate-x-0.5" />
                            </div>
                          </div>

                          {/* Badges Superiores */}
                          <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-[#181826] shadow-sm">
                              {video.platform === 'tiktok' ? (
                                <>
                                  <TikTokIcon className="w-3 h-3 text-[#181826]" /> TikTok
                                </>
                              ) : video.platform === 'instagram' ? (
                                <>
                                  <InstagramIcon className="w-3 h-3 text-[#E1306C]" /> Reel
                                </>
                              ) : (
                                <>
                                  <Play className="w-3 h-3 text-[#FF5A5F] fill-[#FF5A5F]" /> Short
                                </>
                              )}
                            </span>

                            {video.outlierRatio && video.outlierRatio >= 4 ? (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#FFB800] text-[#181826] shadow-sm tabular-nums">
                                💎 {video.outlierRatio}x
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#6C47FF] text-white shadow-sm tabular-nums">
                                {video.viralScore}/100
                              </span>
                            )}
                          </div>

                          {/* Métricas Inferiores */}
                          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white font-bold tabular-nums">
                            <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full">
                              <span className="flex items-center gap-1">
                                <Eye className="w-3.5 h-3.5 text-[#5CE1E6]" /> {video.viewsCount}
                              </span>
                              {video.likesCount && (
                                <span className="flex items-center gap-1">
                                  <Heart className="w-3.5 h-3.5 text-[#FF5A5F] fill-[#FF5A5F]" /> {video.likesCount}
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-semibold bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full truncate max-w-[125px]">
                              {video.creator}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {isPlaying && (
                      <button
                        type="button"
                        onClick={() => togglePlayInline(video.id)}
                        className="mt-2 w-full py-2 rounded-xl bg-[#FFF5E8] border border-[#EFE6DA] text-xs font-extrabold text-[#4B4B60] flex items-center justify-center gap-1.5 btn-press"
                      >
                        <X className="w-3.5 h-3.5" /> Cerrar video
                      </button>
                    )}
                  </div>

                  {/* Cuerpo Bento de la Tarjeta */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${PILLAR_BADGE_STYLES[video.pillar]}`}
                        >
                          {video.pillarLabel}
                        </span>
                        {video.matchesClientSize && (
                          <span className="px-2 py-1 rounded-full text-[10px] font-extrabold border bg-[#F2EDFF] text-[#4B29D6] border-[#DFD4FF]">
                            👤 Tamaño parecido al tuyo
                          </span>
                        )}
                        <a
                          href={video.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B6B80] hover:text-[#6C47FF]"
                        >
                          <span>Original</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-extrabold text-[#181826] line-clamp-2 leading-snug">
                        {video.title}
                      </h3>

                      {/* Barra visual de Potencial Viral (CRM Concept style) */}
                      <div className="p-2.5 rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-[#5B5B72] flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 text-[#00C48C]" /> Potencial replicable
                          </span>
                          <span className="text-[#6C47FF] font-extrabold tabular-nums">{video.viralScore}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#EFE6DA] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#6C47FF] to-[#00C48C]"
                            style={{ width: `${video.viralScore}%` }}
                          />
                        </div>
                      </div>

                      <p className="text-xs text-[#5B5B72] leading-relaxed">
                        <strong className="text-[#181826]">Por qué funcionó:</strong> {video.whyItWorked}
                      </p>
                    </div>

                    {/* CTA Táctil que abre el Bottom Sheet nativo */}
                    <button
                      type="button"
                      onClick={() =>
                        openRemixSheet({
                          id: video.id,
                          title: video.title,
                          creator: video.creator,
                          viewsCount: video.viewsCount,
                          hookFormula: video.hookFormula,
                          whyItWorked: video.whyItWorked,
                          noviceTip: video.noviceTip
                        })
                      }
                      className="btn-3d-coral btn-press w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4 fill-white" />
                      <span>Replicar con mi producto</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )
      ) : (
        /* =================================================================== */
        /* CATÁLOGO INICIAL ALEGRE (ANTES DE BUSCAR)                           */
        /* =================================================================== */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCuratedVideos.map((video, idx) => {
            const isPlaying = playingVideoId === video.id;
            return (
              <motion.article
                key={video.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.05, 0.25), duration: 0.3 }}
                className="pegala-card overflow-hidden flex flex-col justify-between"
              >
                <div className="p-2.5 pb-0">
                  <div className="relative aspect-[9/13] rounded-[22px] bg-[#181826] overflow-hidden flex items-center justify-center">
                    {isPlaying ? (
                      video.videoUrl ? (
                        <video
                          src={video.videoUrl}
                          controls
                          autoPlay
                          loop
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <iframe
                          src={video.embedUrl}
                          className="w-full h-full border-0"
                          allowFullScreen
                          scrolling="no"
                        />
                      )
                    ) : (
                      <div
                        className="relative w-full h-full cursor-pointer group"
                        onClick={() => togglePlayInline(video.id)}
                      >
                        <img
                          src={video.coverUrl}
                          alt={video.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#181826]/90 via-transparent to-[#181826]/40" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-15 h-15 w-16 h-16 rounded-full bg-white/95 text-[#6C47FF] flex items-center justify-center shadow-[0_6px_0_rgba(108,71,255,0.35)] group-active:scale-90 transition-transform">
                            <Play className="w-7 h-7 fill-[#6C47FF] translate-x-0.5" />
                          </div>
                        </div>

                        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-[#181826] shadow-sm">
                            {video.platform === 'tiktok' ? (
                              <>
                                <TikTokIcon className="w-3 h-3" /> TikTok
                              </>
                            ) : (
                              <>
                                <InstagramIcon className="w-3 h-3 text-[#E1306C]" /> Reel
                              </>
                            )}
                          </span>

                          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#FFB800] text-[#181826] shadow-sm">
                            {video.trendCategory === 'breakout_gem' ? '💎 Breakout' : '🔥 Viral'}
                          </span>
                        </div>

                        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white font-bold tabular-nums">
                          <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full">
                            <span className="flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5 text-[#5CE1E6]" /> {video.viewsCount}
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="w-3.5 h-3.5 text-[#FF5A5F] fill-[#FF5A5F]" /> {video.likesCount}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full truncate max-w-[125px]">
                            @{video.creator}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {isPlaying && (
                    <button
                      type="button"
                      onClick={() => togglePlayInline(video.id)}
                      className="mt-2 w-full py-2 rounded-xl bg-[#FFF5E8] border border-[#EFE6DA] text-xs font-extrabold text-[#4B4B60] flex items-center justify-center gap-1.5 btn-press"
                    >
                      <X className="w-3.5 h-3.5" /> Cerrar video
                    </button>
                  )}
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${PILLAR_BADGE_STYLES[video.pillar]}`}
                      >
                        {video.pillarLabel}
                      </span>
                      <span className="text-[11px] font-bold text-[#6B6B80]">{video.nicheLabel}</span>
                    </div>

                    <h3 className="font-display text-sm sm:text-base font-extrabold text-[#181826] line-clamp-2 leading-snug">
                      {video.title}
                    </h3>

                    <div className="p-3 rounded-2xl bg-[#FFFBF5] border border-[#EFE6DA] space-y-1.5">
                      <span className="text-[10px] font-extrabold text-[#D9531E] flex items-center gap-1">
                        <Flame className="w-3 h-3" /> Gancho 0 a 3s
                      </span>
                      <p className="text-xs font-bold text-[#181826] italic leading-snug">
                        &ldquo;{video.hook0to3s.hookText}&rdquo;
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openRemixSheet({
                        id: video.id,
                        title: video.title,
                        creator: `@${video.creator}`,
                        viewsCount: video.viewsCount,
                        hookFormula: video.hook0to3s.hookText,
                        whyItWorked: video.hook0to3s.whyItHooked,
                        noviceTip: video.noviceProTip || video.remixFormula
                      })
                    }
                    className="btn-3d-violet btn-press w-full py-3 px-4 rounded-2xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>Replicar formato</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* ===================================================================== */}
      {/* NATIVE MOBILE BOTTOM SHEET (Mobbin + Pageflows Spring Drawer)         */}
      {/* ===================================================================== */}
      <AnimatePresence>
        {sheetVideo && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSheetVideo(null)}
              className="absolute inset-0 bg-[#181826]/55 backdrop-blur-sm"
            />

            {/* Drawer Sheet */}
            <motion.div
              initial={{ y: '100%', opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative z-10 w-full max-w-lg max-h-[88dvh] overflow-y-auto bg-[#FFFBF5] border-t-2 sm:border-2 border-[#EFE6DA] rounded-t-[32px] sm:rounded-[32px] p-5 sm:p-6 shadow-2xl space-y-4"
            >
              {/* Drag Handle */}
              <div className="w-12 h-1.5 rounded-full bg-[#DDD2C3] mx-auto sm:hidden" />

              {/* Header del Sheet con Carpi */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF0E6] border-2 border-[#FFD5B8] overflow-hidden shrink-0">
                    <img
                      src="/mascot/carpi-hero.jpg"
                      alt="Carpi"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold text-[#6C47FF]">
                      Guía rápida de Carpi · {sheetVideo.viewsCount} vistas
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-extrabold text-[#181826] leading-tight line-clamp-2">
                      Replicá este video para tu negocio
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSheetVideo(null)}
                  className="p-2 rounded-xl bg-white border border-[#EFE6DA] text-[#5B5B72] btn-press shrink-0"
                  aria-label="Cerrar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Input para personalizar al producto */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userProductName}
                  onChange={(e) => setUserProductName(e.target.value)}
                  placeholder="Escribí tu producto o servicio..."
                  className="flex-1 px-3.5 py-2.5 rounded-2xl bg-white border-2 border-[#E5DACB] focus:border-[#6C47FF] text-sm font-semibold text-[#181826] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => buildScriptFor(sheetVideo)}
                  className="btn-3d-violet btn-press px-4 py-2.5 rounded-2xl text-xs font-extrabold shrink-0"
                >
                  Adaptar
                </button>
              </div>

              {/* Consejo de Celular */}
              <div className="p-3.5 rounded-2xl bg-[#E8F6FF] border-2 border-[#BDE4FF] flex items-start gap-2.5 text-xs text-[#154C73]">
                <Smartphone className="w-4 h-4 text-[#2D9CDB] shrink-0 mt-0.5" />
                <div>
                  <strong className="block mb-0.5">Tip de grabación con celular:</strong>
                  <span>{sheetVideo.noviceTip}</span>
                </div>
              </div>

              {/* Guion Generado */}
              {generatedScript && (
                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#FFF4D6] border-2 border-[#FFE08A]">
                    <span className="text-[11px] font-extrabold text-[#9A6700] block mb-1">
                      ⚡ Decí esto en los primeros 3 segundos:
                    </span>
                    <p className="font-display text-sm sm:text-base font-extrabold text-[#181826] italic">
                      {generatedScript.hook}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-extrabold text-[#5B5B72] block">
                      🎬 Paso a paso para grabar:
                    </span>
                    {generatedScript.steps.map((step, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-2xl bg-white border-2 border-[#EFE6DA] text-xs font-medium text-[#2E2E42] flex items-start gap-2.5"
                      >
                        <span className="w-5 h-5 rounded-full bg-[#F2EDFF] text-[#6C47FF] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span className="leading-snug">{step}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={copyScriptToClipboard}
                    className={`w-full py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 btn-press transition-all ${
                      copied
                        ? 'bg-[#00C48C] text-white border-2 border-[#00996D] shadow-[0_4px_0_#00996D]'
                        : 'btn-3d-coral'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>¡Guion copiado! A grabar 🎬</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copiar guion completo</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
