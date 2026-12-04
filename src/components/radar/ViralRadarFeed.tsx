'use client';

import React, { useState } from 'react';
import {
  Play,
  Sparkles,
  Eye,
  Heart,
  X,
  Zap,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Smartphone,
  Award,
  Search,
  Loader2,
  ExternalLink,
  RotateCcw
} from 'lucide-react';
import { CURATED_VIRAL_BENCHMARKS } from '@/lib/viralRecommendationsData';
import { ViralRecommendedVideo, ContentPillarType, BusinessArchetype, ViralTrendCategory } from '@/types';
import type { LiveTrendingVideo, LiveViralSearchResponse } from '@/lib/liveViralSearch';

function TikTokIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.24 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const QUICK_PRODUCT_IDEAS = [
  'Mate térmico Stanley',
  'Velas de soja artesanales',
  'Auriculares bluetooth',
  'Skincare coreano',
  'Café de especialidad',
  'Zapatillas urbanas'
];

const PILLAR_FILTERS: { id: ContentPillarType | 'all'; label: string; icon: string }[] = [
  { id: 'all', label: 'Todos los Pilares', icon: '🌟' },
  { id: 'entertainment', label: 'Entretenimiento', icon: '🚀' },
  { id: 'education', label: 'Educación', icon: '💡' },
  { id: 'storytelling', label: 'Narración', icon: '🤝' },
  { id: 'conversion', label: 'Ventas', icon: '💰' }
];

const NICHE_FILTERS: { id: BusinessArchetype | 'all'; label: string }[] = [
  { id: 'all', label: 'Todos los Rubros' },
  { id: 'ecommerce_physical', label: '🛍️ E-Commerce' },
  { id: 'saas_tech_digital', label: '💻 Digital / SaaS' },
  { id: 'personal_brand_creator', label: '👤 Creator Founder' },
  { id: 'local_gastro_retail', label: '📍 Gastro / Local' },
  { id: 'b2b_services_high_ticket', label: '💼 B2B High-Ticket' }
];

const TREND_CATEGORY_FILTERS: { id: ViralTrendCategory; label: string; badge: string; desc: string }[] = [
  { id: 'all', label: 'Ver Todo', badge: 'Radar Completo', desc: 'Virales masivos y oportunidades emergentes.' },
  { id: 'breakout_gem', label: '💎 Gemas Breakout', badge: 'Para Novatos', desc: 'Cuentas chicas con alto potencial replicable.' },
  { id: 'massive_viral', label: '🔥 Virales Masivos', badge: 'Tendencia Consolidada', desc: 'Videos con decenas o cientos de miles de vistas.' }
];

export function ViralRadarFeed() {
  // Estado del Buscador Real en Vivo por Producto Específico
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<LiveViralSearchResponse | null>(null);

  // Filtros
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'tiktok' | 'instagram' | 'youtube_shorts'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ViralTrendCategory>('all');
  const [selectedPillar, setSelectedPillar] = useState<ContentPillarType | 'all'>('all');
  const [selectedNiche, setSelectedNiche] = useState<BusinessArchetype | 'all'>('all');

  // Reproducción inline y Remix
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [activeRemixId, setActiveRemixId] = useState<string | null>(null);
  const [userProductName, setUserProductName] = useState('');
  const [generatedScript, setGeneratedScript] = useState<{
    hook: string;
    steps: string[];
    cta: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const runLiveProductSearch = async (customQuery?: string) => {
    const q = (customQuery ?? searchQuery).trim();
    if (q.length < 2) {
      setSearchError('Escribí al menos 2 letras de tu producto o servicio.');
      return;
    }

    if (customQuery !== undefined) {
      setSearchQuery(customQuery);
    }

    setIsSearching(true);
    setSearchError(null);
    setPlayingVideoId(null);
    setActiveRemixId(null);
    setGeneratedScript(null);

    try {
      const res = await fetch('/api/viral/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo completar la búsqueda en vivo.');
      }

      setLiveResult(data as LiveViralSearchResponse);
      setUserProductName(q);
      setSelectedPlatform('all');
      setSelectedPillar('all');
      setSelectedCategory('all');
    } catch (err: unknown) {
      setSearchError(err instanceof Error ? err.message : 'Error buscando tendencias en vivo.');
    } finally {
      setIsSearching(false);
    }
  };

  const clearLiveSearch = () => {
    setLiveResult(null);
    setSearchQuery('');
    setSearchError(null);
    setPlayingVideoId(null);
    setActiveRemixId(null);
    setGeneratedScript(null);
  };

  // Filtrar videos en vivo si hay búsqueda activa
  const filteredLiveVideos: LiveTrendingVideo[] = (liveResult?.videos || []).filter((v) => {
    if (selectedPlatform !== 'all' && v.platform !== selectedPlatform) return false;
    if (selectedCategory !== 'all' && v.trendCategory !== selectedCategory) return false;
    if (selectedPillar !== 'all' && v.pillar !== selectedPillar) return false;
    return true;
  });

  // Filtrar catálogo curado cuando no hay búsqueda activa
  const filteredCuratedVideos: ViralRecommendedVideo[] = CURATED_VIRAL_BENCHMARKS.filter((item) => {
    if (selectedCategory !== 'all' && item.trendCategory !== selectedCategory) return false;
    if (selectedPillar !== 'all' && item.pillar !== selectedPillar) return false;
    if (selectedNiche !== 'all' && item.niche !== selectedNiche) return false;
    return true;
  });

  const togglePlayInline = (videoId: string) => {
    setPlayingVideoId((prev) => (prev === videoId ? null : videoId));
  };

  const toggleRemix = (videoId: string, defaultProduct?: string) => {
    if (activeRemixId === videoId) {
      setActiveRemixId(null);
      setGeneratedScript(null);
    } else {
      setActiveRemixId(videoId);
      setGeneratedScript(null);
      if (defaultProduct) setUserProductName(defaultProduct);
    }
  };

  const handleGenerateCustomRemix = (hookText: string, title: string) => {
    const productName = userProductName.trim() || liveResult?.query || 'tu producto';
    const keyword = productName.split(' ')[0].toUpperCase().slice(0, 8) || 'INFO';

    setGeneratedScript({
      hook: `"Si buscás ${productName}, mirá esto antes de comprar: ${hookText.replace(/^"|"$/g, '').slice(0, 75)}"`,
      steps: [
        `0-3s: Plano bien cercano (15cm) mostrando ${productName} en acción mientras decís el gancho directo, sin saludar.`,
        `3-12s: Demostrá en vivo el punto clave que hizo viral a "${title.slice(0, 45)}..." con cortes cada 2 segundos.`,
        `12-24s: Mostrá el resultado final o beneficio real con buena luz natural de ventana.`,
        `24-30s: Cerrá con CTA de baja fricción: "Comentá '${keyword}' y te paso precio y detalles al privado".`
      ],
      cta: `Comentá "${keyword}" para recibir el link directo por mensaje.`
    });
  };

  const copyScriptToClipboard = () => {
    if (!generatedScript) return;
    const text = `HOOK VIRAL:\n${generatedScript.hook}\n\nPASOS DE FILMACIÓN:\n${generatedScript.steps.join('\n')}\n\nCTA: ${generatedScript.cta}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-28 px-2 sm:px-4 mt-1">

      {/* ===================================================================== */}
      {/* BUSCADOR EN VIVO DE VIDEOS TENDENCIA POR PRODUCTO ESPECÍFICO          */}
      {/* ===================================================================== */}
      <div className="rounded-2xl sm:rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-neutral-900 via-neutral-900 to-cyan-950/40 p-4 sm:p-6 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            BUSCADOR LIVE DE TENDENCIAS POR PRODUCTO
          </div>
          <span className="text-xs text-neutral-400 font-mono">
            {liveResult
              ? `${filteredLiveVideos.length} videos reales encontrados`
              : `${filteredCuratedVideos.length} ejemplos base`}
          </span>
        </div>

        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Encontrá Videos Tendencia para tu Producto Específico
          </h2>
          <p className="text-xs sm:text-sm text-neutral-300 mt-1 leading-relaxed">
            Escribí exactamente qué vendés (producto físico o servicio). Buscamos en vivo los videos verticales (9:16) con más vistas para ese producto y te mostramos cómo replicarlos.
          </p>
        </div>

        {/* Input de Búsqueda + Botón */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runLiveProductSearch();
          }}
          className="flex flex-col sm:flex-row gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ej: mate térmico, velas de soja, auriculares bluetooth, limpieza facial..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/70 border border-neutral-700 focus:border-cyan-400 text-sm text-white placeholder-neutral-500 focus:outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/50 active:scale-95 transition-all shrink-0"
          >
            {isSearching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Buscando en vivo...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Buscar Tendencias</span>
              </>
            )}
          </button>
        </form>

        {/* Chips rápidos para probar en 1 toque */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <span className="text-[11px] text-neutral-400 shrink-0 mr-1">Probá con:</span>
          {QUICK_PRODUCT_IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              disabled={isSearching}
              onClick={() => runLiveProductSearch(idea)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/5 hover:bg-cyan-500/20 text-neutral-300 hover:text-cyan-200 border border-neutral-800 hover:border-cyan-500/40 shrink-0 transition-all"
            >
              {idea}
            </button>
          ))}
        </div>

        {searchError && (
          <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-xs text-rose-200">
            ⚠️ {searchError}
          </div>
        )}

        {/* Banner de resultados LIVE + Enlaces directos a TikTok / Creative Center / Instagram */}
        {liveResult && (
          <div className="p-3.5 rounded-xl bg-black/50 border border-cyan-500/30 space-y-2.5 animate-in fade-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-cyan-200">
                <strong className="text-white">✅ Resultados en vivo para &ldquo;{liveResult.query}&rdquo;:</strong>{' '}
                {liveResult.totalFound} videos reales encontrados ({liveResult.sourcesUsed.join(' + ') || 'Live Search'})
              </div>
              <button
                type="button"
                onClick={clearLiveSearch}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-[11px] text-neutral-300 font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> Volver al Radar Base
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-neutral-800">
              <span className="text-[11px] text-neutral-400">Explorar también en vivo en:</span>
              <a
                href={liveResult.quickPlatformLinks.tiktokSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-semibold text-white"
              >
                <TikTokIcon className="w-3 h-3 text-cyan-400" />
                <span>TikTok (&ldquo;{liveResult.query}&rdquo;)</span>
                <ExternalLink className="w-3 h-3 text-neutral-400" />
              </a>
              <a
                href={liveResult.quickPlatformLinks.tiktokCreativeCenterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-semibold text-amber-300"
              >
                <span>🔥 TikTok Creative Center</span>
                <ExternalLink className="w-3 h-3 text-neutral-400" />
              </a>
              <a
                href={liveResult.quickPlatformLinks.instagramTagUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[11px] font-semibold text-pink-300"
              >
                <InstagramIcon className="w-3 h-3 text-pink-400" />
                <span>Instagram Reels</span>
                <ExternalLink className="w-3 h-3 text-neutral-400" />
              </a>
            </div>
          </div>
        )}

        {/* SELECTOR: Virales Masivos vs Gemas Breakout */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-neutral-800/80">
          {TREND_CATEGORY_FILTERS.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-3 rounded-xl text-left transition-all btn-press border ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-950/60 to-purple-950/60 border-cyan-500 text-white shadow-md'
                    : 'bg-black/40 border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-neutral-300'}`}>
                    {cat.label}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-neutral-800 text-neutral-400'
                    }`}
                  >
                    {cat.badge}
                  </span>
                </div>
                <p className="text-[10px] text-neutral-400 leading-tight">{cat.desc}</p>
              </button>
            );
          })}
        </div>

        {/* Banner Educativo Gemas Breakout */}
        {selectedCategory === 'breakout_gem' && (
          <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-800/50 flex items-start gap-2.5 animate-in fade-in">
            <Award className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div className="text-xs text-cyan-200 leading-snug">
              <strong className="text-white block mb-0.5">💡 ¿Por qué las Gemas Breakout son oro para novatos?</strong>
              Muestran formatos que están traccionando sin depender de millones de seguidores: triunfan por el gancho visual y la estructura.
            </div>
          </div>
        )}

        {/* Filtros de Plataforma (solo en búsqueda en vivo) */}
        {liveResult && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
            {[
              { id: 'all' as const, label: `Todas (${liveResult.videos.length})` },
              { id: 'tiktok' as const, label: `TikTok (${liveResult.videos.filter((v) => v.platform === 'tiktok').length})` },
              { id: 'instagram' as const, label: `Instagram Reels (${liveResult.videos.filter((v) => v.platform === 'instagram').length})` },
              { id: 'youtube_shorts' as const, label: `Shorts (${liveResult.videos.filter((v) => v.platform === 'youtube_shorts').length})` }
            ].map((pl) => {
              const active = selectedPlatform === pl.id;
              return (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => setSelectedPlatform(pl.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all btn-press ${
                    active
                      ? 'bg-cyan-500 text-black shadow-md'
                      : 'bg-black/50 text-neutral-300 border border-neutral-800 hover:border-neutral-600'
                  }`}
                >
                  {pl.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Filtros de Pilares */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {PILLAR_FILTERS.map((p) => {
            const isSelected = selectedPillar === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPillar(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-all btn-press ${
                  isSelected
                    ? 'bg-white text-black shadow-md font-bold'
                    : 'bg-neutral-800/80 text-neutral-300 border border-neutral-700/60'
                }`}
              >
                <span>{p.icon}</span>
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filtros de Rubro (solo en vista curada) */}
        {!liveResult && (
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {NICHE_FILTERS.map((n) => {
              const isSelected = selectedNiche === n.id;
              return (
                <button
                  key={n.id}
                  onClick={() => setSelectedNiche(n.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] shrink-0 transition-all ${
                    isSelected
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-medium'
                      : 'bg-black/30 text-neutral-400 border border-neutral-800'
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
      {/* FEED DE RESULTADOS REALES EN VIVO (CUANDO EL USUARIO BUSCÓ PRODUCTO)  */}
      {/* ===================================================================== */}
      {liveResult ? (
        filteredLiveVideos.length === 0 ? (
          <div className="p-8 rounded-2xl border border-neutral-800 bg-neutral-900/80 text-center space-y-2">
            <p className="text-sm font-bold text-white">No hay videos en este filtro para &ldquo;{liveResult.query}&rdquo;.</p>
            <p className="text-xs text-neutral-400">Probá seleccionando &ldquo;Ver Todo&rdquo; y &ldquo;Todos los Pilares&rdquo;, o buscá con palabras más generales.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredLiveVideos.map((video) => {
              const isPlaying = playingVideoId === video.id;
              const isRemixOpen = activeRemixId === video.id;

              return (
                <div
                  key={video.id}
                  className="rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-neutral-900/95 overflow-hidden flex flex-col justify-between shadow-xl hover:border-cyan-500/50 transition-colors"
                >
                  {/* Visor 9:16 Vertical Real */}
                  <div className="relative aspect-[9/14] bg-black overflow-hidden flex items-center justify-center">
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
                            (e.currentTarget as HTMLImageElement).src = 'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80';
                          }}
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-2xl active:scale-90 transition-transform">
                            <Play className="w-6 h-6 fill-white translate-x-0.5" />
                          </div>
                        </div>

                        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-1">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/80 backdrop-blur-md text-white border border-neutral-700">
                            {video.platform === 'tiktok' ? (
                              <>
                                <TikTokIcon className="w-3 h-3 text-cyan-400" /> TikTok Live
                              </>
                            ) : video.platform === 'instagram' ? (
                              <>
                                <InstagramIcon className="w-3 h-3 text-pink-400" /> Reel Live
                              </>
                            ) : (
                              <>
                                <Play className="w-3 h-3 text-rose-500 fill-rose-500" /> Short 9:16
                              </>
                            )}
                          </span>

                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/20 backdrop-blur-md text-emerald-300 border border-emerald-500/40">
                            Score {video.viralScore}/100
                          </span>
                        </div>

                        <div className="absolute top-11 inset-x-3">
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/80 backdrop-blur-md border border-neutral-700 text-amber-300">
                            {video.trendBadge}
                          </span>
                        </div>

                        <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white font-mono">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1 font-bold">
                              <Eye className="w-3.5 h-3.5 text-cyan-400" /> {video.viewsCount}
                            </span>
                            {video.likesCount && (
                              <span className="flex items-center gap-1 font-bold">
                                <Heart className="w-3.5 h-3.5 text-pink-400" /> {video.likesCount}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-neutral-300 font-sans truncate max-w-[130px]">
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
                      className="w-full py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-neutral-700"
                    >
                      <X className="w-3.5 h-3.5" /> Cerrar reproductor
                    </button>
                  )}

                  {/* Análisis Viral + Replicar */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        {video.pillarLabel}
                      </span>
                      <a
                        href={video.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-neutral-400 hover:text-white"
                      >
                        <span>Original</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                      {video.title}
                    </h3>

                    <div className="p-3 rounded-xl bg-black/50 border border-neutral-800 text-xs space-y-2">
                      <p className="text-[11px] text-neutral-300 leading-relaxed">
                        💡 <strong className="text-amber-300">Por qué funcionó:</strong> {video.whyItWorked}
                      </p>

                      <div className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-800/40 text-[11px] text-indigo-300 flex items-start gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Cómo grabarlo hoy:</strong> {video.noviceTip}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleRemix(video.id, liveResult.query)}
                      className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all ${
                        isRemixOpen
                          ? 'bg-purple-600 text-white'
                          : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-950/40'
                      }`}
                    >
                      <Zap className="w-3.5 h-3.5 fill-white" />
                      <span>{isRemixOpen ? 'Ocultar Guión' : '🚀 Replicar este Video para mi Producto'}</span>
                      {isRemixOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {isRemixOpen && (
                      <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-800/50 space-y-3 animate-in fade-in duration-200">
                        <div className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                          Guión adaptado para tu producto:
                        </div>

                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            value={userProductName}
                            onChange={(e) => setUserProductName(e.target.value)}
                            placeholder="Tu producto o marca..."
                            className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-purple-700/60 text-xs text-white placeholder-neutral-500 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => handleGenerateCustomRemix(video.hookFormula, video.title)}
                            className="px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shrink-0"
                          >
                            Generar
                          </button>
                        </div>

                        {generatedScript && (
                          <div className="pt-2 space-y-2 border-t border-purple-800/40 text-xs">
                            <div className="p-2.5 rounded-lg bg-black/40 border border-purple-900/50">
                              <span className="text-[10px] uppercase font-bold text-amber-300 block mb-0.5">
                                Frase de Gancho (0-3s):
                              </span>
                              <p className="font-bold text-white italic text-xs">{generatedScript.hook}</p>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                                Tomas paso a paso:
                              </span>
                              {generatedScript.steps.map((st, i) => (
                                <p key={i} className="text-neutral-300 text-[11px] bg-neutral-900/60 p-1.5 rounded border border-neutral-800">
                                  {st}
                                </p>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={copyScriptToClipboard}
                              className="w-full py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                            >
                              {copied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" /> ¡Guión Copiado!
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" /> Copiar Guión y Tomas
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* =================================================================== */
        /* CATÁLOGO CURADO INICIAL (ANTES DE BUSCAR UN PRODUCTO ESPECÍFICO)    */
        /* =================================================================== */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCuratedVideos.map((video) => {
            const isPlaying = playingVideoId === video.id;
            const isRemixOpen = activeRemixId === video.id;

            return (
              <div
                key={video.id}
                className="rounded-2xl sm:rounded-3xl border border-neutral-800 bg-neutral-900/90 overflow-hidden flex flex-col justify-between shadow-lg hover:border-neutral-700 transition-colors"
              >
                <div className="relative aspect-[9/13] bg-black overflow-hidden flex items-center justify-center">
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
                        className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-14 h-14 rounded-full bg-white/30 backdrop-blur-md border border-white/40 flex items-center justify-center text-white shadow-2xl active:scale-90 transition-transform">
                          <Play className="w-6 h-6 fill-white translate-x-0.5" />
                        </div>
                      </div>

                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/80 backdrop-blur-md text-white border border-neutral-700">
                          {video.platform === 'tiktok' ? (
                            <>
                              <TikTokIcon className="w-3 h-3 text-cyan-400" /> TikTok
                            </>
                          ) : (
                            <>
                              <InstagramIcon className="w-3 h-3 text-pink-400" /> Reel
                            </>
                          )}
                        </span>

                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 backdrop-blur-md text-white border border-white/20">
                          {video.nicheLabel}
                        </span>
                      </div>

                      {video.breakoutRatioBadge && (
                        <div className="absolute top-11 inset-x-3">
                          <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/80 backdrop-blur-md border border-neutral-700 text-amber-300">
                            {video.breakoutRatioBadge}
                          </span>
                        </div>
                      )}

                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white font-mono">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1 font-bold">
                            <Eye className="w-3.5 h-3.5 text-cyan-400" /> {video.viewsCount}
                          </span>
                          <span className="flex items-center gap-1 font-bold">
                            <Heart className="w-3.5 h-3.5 text-pink-400" /> {video.likesCount}
                          </span>
                        </div>
                        <span className="text-[11px] text-neutral-300 font-sans truncate max-w-[120px]">
                          @{video.creator} {video.creatorFollowers ? `(${video.creatorFollowers})` : ''}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {isPlaying && (
                  <button
                    type="button"
                    onClick={() => togglePlayInline(video.id)}
                    className="w-full py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold flex items-center justify-center gap-1.5 border-t border-neutral-700"
                  >
                    <X className="w-3.5 h-3.5" /> Pausar y cerrar reproductor
                  </button>
                )}

                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                      {video.pillarLabel}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400 bg-neutral-800 px-1.5 py-0.5 rounded">
                      {video.trendCategory === 'breakout_gem' ? 'Gema Breakout' : 'Tendencia Viral'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug">
                    {video.title}
                  </h3>

                  <div className="p-3 rounded-xl bg-black/50 border border-neutral-800 text-xs space-y-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400 block mb-0.5">
                        ⚡ Gancho 0 a 3s ({video.hook0to3s.hookType}):
                      </span>
                      <p className="font-semibold text-white italic text-xs leading-snug">
                        &ldquo;{video.hook0to3s.hookText}&rdquo;
                      </p>
                    </div>

                    <p className="text-[11px] text-neutral-400 leading-relaxed border-t border-neutral-800 pt-1.5">
                      💡 <strong>Por qué el algoritmo lo premia:</strong> {video.hook0to3s.whyItHooked}
                    </p>

                    {video.noviceProTip && (
                      <div className="p-2 rounded-lg bg-indigo-950/40 border border-indigo-800/40 text-[11px] text-indigo-300 flex items-start gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                        <span>
                          <strong>Consejo para celular:</strong> {video.noviceProTip}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleRemix(video.id)}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition-all ${
                      isRemixOpen
                        ? 'bg-purple-600 text-white'
                        : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-md shadow-cyan-950/40'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 fill-white" />
                    <span>{isRemixOpen ? 'Ocultar Adaptador' : '🚀 Replicar Formato con mi Producto'}</span>
                    {isRemixOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {isRemixOpen && (
                    <div className="p-3.5 rounded-xl bg-purple-950/30 border border-purple-800/50 space-y-3 animate-in fade-in duration-200">
                      <div className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        Adaptador Inmediato para Novatos:
                      </div>

                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={userProductName}
                          onChange={(e) => setUserProductName(e.target.value)}
                          placeholder="Escribí tu producto o servicio..."
                          className="flex-1 px-3 py-2 rounded-lg bg-black/60 border border-purple-700/60 text-xs text-white placeholder-neutral-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleGenerateCustomRemix(video.hook0to3s.hookText, video.title)}
                          className="px-3 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shrink-0"
                        >
                          Generar
                        </button>
                      </div>

                      {generatedScript && (
                        <div className="pt-2 space-y-2 border-t border-purple-800/40 text-xs">
                          <div className="p-2.5 rounded-lg bg-black/40 border border-purple-900/50">
                            <span className="text-[10px] uppercase font-bold text-amber-300 block mb-0.5">
                              Tu Frase de Gancho Exacta (Decí esto a cámara):
                            </span>
                            <p className="font-bold text-white italic text-xs">{generatedScript.hook}</p>
                          </div>

                          <div className="space-y-1">
                            <span className="text-[10px] uppercase font-bold text-neutral-400 block">
                              Tomas a grabar con tu celular:
                            </span>
                            {generatedScript.steps.map((st, i) => (
                              <p key={i} className="text-neutral-300 text-[11px] bg-neutral-900/60 p-1.5 rounded border border-neutral-800">
                                {st}
                              </p>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={copyScriptToClipboard}
                            className="w-full py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                          >
                            {copied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" /> ¡Guión Copiado al Portapapeles!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copiar Guión y Tomas
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
