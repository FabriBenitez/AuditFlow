'use client';

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'motion/react';
import { Camera, ExternalLink, Search, X } from 'lucide-react';
import { PILLARS } from '@/lib/pillars';
import { useSessionState } from '@/lib/hooks/useSessionState';
import { ContentPillarType, ViralTrendCategory } from '@/types';
import type { LiveTrendingVideo, LiveViralSearchResponse } from '@/lib/liveViralSearch';
import { FeedbackPrompt } from '@/components/feedback/FeedbackPrompt';
import { CopyButton } from '@/components/ui/CopyButton';
import { FormatPicker } from './FormatPicker';
import { LiveVideoCard } from './LiveVideoCard';
import { PlanPreview } from './PlanPreview';
import { ReplicatePanel, ReplicateScript, ReplicateTarget } from './ReplicatePanel';

const QUICK_PRODUCT_IDEAS = [
  { label: 'Mate térmico', query: 'Mate térmico Stanley' },
  { label: 'Velas de soja', query: 'Velas de soja artesanales' },
  { label: 'Skincare', query: 'Skincare coreano' },
  { label: 'Café', query: 'Café de especialidad' },
  { label: 'Zapatillas', query: 'Zapatillas urbanas' }
];

const LOADING_STEPS = [
  'Buscando videos en TikTok…',
  'Buscando Reels en Instagram…',
  'Comparando vistas con seguidores…',
  'Ordenando los videos por base…'
];

const TREND_CATEGORY_FILTERS: { id: ViralTrendCategory; label: string }[] = [
  { id: 'all', label: 'Cualquier tamaño' },
  { id: 'breakout_gem', label: 'Cuentas chicas que explotaron' },
  { id: 'massive_viral', label: 'Virales masivos' }
];

function FilterButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className="choice btn-press min-h-[44px] shrink-0 px-4 text-[15px] font-semibold">
      {children}
    </button>
  );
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

export function ViralRadarFeed({ isActive }: { isActive: boolean }) {
  // Buscador en vivo
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useSessionState<LiveViralSearchResponse>('pegala_busqueda');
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
  const queryInputRef = useRef<HTMLInputElement>(null);

  // Filtros
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'tiktok' | 'instagram' | 'youtube_shorts'>('all');
  const [selectedCategory, setSelectedCategory] = useState<ViralTrendCategory>('all');
  const [selectedPillar, setSelectedPillar] = useState<ContentPillarType | 'all'>('all');

  // Reproductor inline
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  // Al pasar a otra sección, el video que se estaba viendo se corta.
  useEffect(() => {
    if (!isActive) setPlayingVideoId(null);
  }, [isActive]);

  // Después de recargar, el buscador vuelve a mostrar lo que se había buscado.
  const restoredQuery = liveResult?.query;
  useEffect(() => {
    if (restoredQuery) setSearchQuery((current) => current || restoredQuery);
  }, [restoredQuery]);

  // Panel para replicar un video con el producto propio
  const [sheetVideo, setSheetVideo] = useState<ReplicateTarget | null>(null);
  const [userProductName, setUserProductName] = useState('');
  const [generatedScript, setGeneratedScript] = useState<ReplicateScript | null>(null);

  // Ciclar pasos de animación mientras busca en vivo
  useEffect(() => {
    if (!isSearching) {
      setLoadingStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStepIdx((prev) => Math.min(prev + 1, LOADING_STEPS.length - 1));
    }, 2500);
    return () => clearInterval(timer);
  }, [isSearching]);

  const runLiveProductSearch = async (customQuery?: string, photoOverride?: string | null) => {
    const q = (customQuery ?? searchQuery).trim();
    const photo = photoOverride !== undefined ? photoOverride : (customQuery !== undefined ? null : photoDataUrl);
    if (q.length < 2 && !photo) {
      setSearchError('Escribí al menos 2 letras de tu producto o servicio, o subí una foto.');
      queryInputRef.current?.focus();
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

  // El filtro por base se aplica al armar las columnas.
  const filteredLiveVideos: LiveTrendingVideo[] = (liveResult?.videos || []).filter((v) => {
    if (selectedPlatform !== 'all' && v.platform !== selectedPlatform) return false;
    if (selectedCategory !== 'all' && v.trendCategory !== selectedCategory) return false;
    return true;
  });

  const togglePlayInline = (videoId: string) => {
    setPlayingVideoId((prev) => (prev === videoId ? null : videoId));
  };

  const buildScriptFor = (target: ReplicateTarget, productOverride?: string) => {
    const productName = (productOverride ?? userProductName).trim() || liveResult?.query || 'tu producto';
    const keyword = productName.split(' ')[0].toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'INFO';

    setGeneratedScript({
      hook: `“Si estás buscando ${productName}, frená y mirá esto antes de comprar…”`,
      steps: [
        `0-3s (Gancho visual): Celular a 15 cm mostrando ${productName} en movimiento. Decí la frase directo, sin saludar.`,
        `3-12s (Prueba real): Replicá el ritmo de “${target.title.length > 48 ? `${target.title.slice(0, 48).trimEnd()}…` : target.title}” haciendo cortes cada 2 segundos.`,
        `12-24s (Resultado): Mostrá el beneficio principal con luz natural de ventana.`,
        `24-30s (Cierre): “Comentá ${keyword} y te paso precio y detalles por mensaje privado”.`
      ],
      cta: `Comentá “${keyword}” para recibir toda la info al privado.`
    });
  };

  const openRemixSheet = (target: ReplicateTarget) => {
    const defaultName = userProductName || liveResult?.query || '';
    setSheetVideo(target);
    setUserProductName(defaultName);
    buildScriptFor(target, defaultName);
  };

  const hasSearch = isSearching || Boolean(liveResult);
  const visiblePillars = PILLARS.filter((p) => selectedPillar === 'all' || p.id === selectedPillar);

  return (
    <div>
      {/* Buscador */}
      <section className="on-plum bg-plum-900 text-cream-100">
        <div className={`wrap grid items-center gap-10 ${hasSearch ? 'py-7 lg:py-9' : 'pb-12 pt-8 lg:grid-cols-2 lg:gap-14 lg:pb-10 lg:pt-12'}`}>
          <div className="min-w-0">
            {hasSearch ? (
              <h1 className="break-words text-[30px] font-bold leading-[1.1] tracking-[-0.02em] lg:text-[40px]">
                {isSearching ? 'Buscando videos' : `Videos para ${liveResult?.query}`}
              </h1>
            ) : (
              <>
                <h1 className="text-[38px] font-bold leading-[1.04] tracking-[-0.03em] lg:text-[46px] xl:text-[58px]">
                  Encontrá el video que va a vender lo tuyo
                </h1>
                <p className="mt-4 max-w-[52ch] text-plum-200 lg:text-lg">
                  Escribí qué vendés o subí una foto. Te mostramos videos reales que ya funcionaron, listos para adaptar.
                </p>
              </>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runLiveProductSearch();
              }}
              className={`mt-6 ${hasSearch ? 'grid gap-3 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]' : 'space-y-3'}`}
            >
              <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 text-plum-900 focus-within:ring-[3px] focus-within:ring-apricot-400 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-center">
                  <Search className="ml-3 h-5 w-5 shrink-0 text-plum-500" aria-hidden="true" />
                  <input
                    ref={queryInputRef}
                    type="text"
                    name="producto"
                    autoComplete="off"
                    enterKeyHint="search"
                    aria-invalid={Boolean(searchError)}
                    aria-describedby={searchError ? 'busqueda-error' : undefined}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Velas de soja, clases de yoga…"
                    aria-label="Tu producto o servicio"
                    className="h-12 w-full min-w-0 bg-transparent px-3 text-[17px] font-medium placeholder:font-normal placeholder:text-plum-500 focus:outline-none"
                  />
                </div>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={isSearching}
                    onClick={() => photoInputRef.current?.click()}
                    className="btn-outline btn-press h-12 flex-1 px-4 sm:flex-none"
                    aria-label="Buscar con una foto del producto"
                  >
                    {photoDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photoDataUrl} alt="" className="h-6 w-6 rounded object-cover" />
                    ) : (
                      <Camera className="h-5 w-5" />
                    )}
                    Foto
                  </button>
                  <button type="submit" disabled={isSearching} className="btn-accent h-12 flex-1 px-6 sm:flex-none">
                    {isSearching ? 'Buscando…' : 'Buscar'}
                  </button>
                </div>
              </div>

              <div className="flex items-stretch rounded-2xl bg-plum-800">
                <select
                  value={clientPlatform}
                  onChange={(e) => setClientPlatform(e.target.value as 'instagram' | 'tiktok')}
                  aria-label="Red de tu cuenta"
                  className="select-plain min-h-[52px] rounded-l-2xl bg-plum-700 pl-4 pr-9 font-semibold text-cream-100"
                >
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                </select>
                <input
                  type="text"
                  value={clientHandle}
                  onChange={(e) => setClientHandle(e.target.value)}
                  placeholder="@tunegocio (opcional)"
                  aria-label="Tu cuenta de Instagram o TikTok, opcional"
                  autoCapitalize="none"
                  autoCorrect="off"
                  className="w-full min-w-0 rounded-r-2xl bg-transparent px-4 text-cream-50 placeholder:text-plum-300"
                  name="cuenta"
                  autoComplete="off"
                  spellCheck={false}
                  enterKeyHint="search"
                />
              </div>
            </form>

            {!hasSearch && (
              <>
                <p className="mt-2 text-sm text-plum-300">Con tu cuenta, adaptamos los videos a tu perfil.</p>
                <div className="mt-6 flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-[15px] text-plum-300">Probá con</span>
                  {QUICK_PRODUCT_IDEAS.map((idea) => (
                    <button
                      key={idea.query}
                      type="button"
                      onClick={() => runLiveProductSearch(idea.query)}
                      className="btn-press min-h-[44px] rounded-[10px] border border-plum-600 px-3 text-[15px] font-medium text-cream-100 hover:border-plum-400 hover:bg-plum-800"
                    >
                      {idea.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {searchError && <p id="busqueda-error" role="alert" className="notice-error mt-4">{searchError}</p>}
          </div>

          {!hasSearch && (
            <div className="mx-auto w-full max-w-[560px] lg:mr-0">
              <PlanPreview />
            </div>
          )}
        </div>
      </section>

      {isSearching && (
        <section className="wrap pt-8" aria-live="polite">
          <div className="flex items-center gap-5">
            <div>
              <p className="font-display text-2xl font-bold">{LOADING_STEPS[loadingStepIdx]}</p>
              <p className="mt-1 text-plum-600">Consultamos varias redes a la vez. Puede tardar unos segundos.</p>
            </div>
          </div>
          <div className="mt-8 grid animate-pulse grid-cols-2 gap-4 lg:grid-cols-5" aria-hidden="true">
            <div className="col-span-2 h-40 rounded-2xl bg-cream-100 lg:col-span-1 lg:h-auto" />
            {PILLARS.map((p, i) => (
              <div key={p.id} className={i > 1 ? 'hidden lg:block' : ''}>
                <div className="aspect-[4/5] rounded-2xl bg-cream-100" />
                <div className="mt-4 h-4 rounded bg-cream-100" />
                <div className="mt-2 h-4 w-2/3 rounded bg-cream-100" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Resultados reales */}
      {liveResult && !isSearching && (
        <div className="wrap space-y-6 pt-7">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="text-[17px]">
              <p>
                <strong>{liveResult.totalFound} videos reales</strong>
                {liveResult.searchMode === 'by_pillar' && ' en las 4 bases'}
                {liveResult.clientProfile?.isLiveVerified && (
                  <>
                    , adaptados a <strong className="inline-block max-w-full break-words">@{liveResult.clientProfile.handle}</strong>
                    {liveResult.clientProfile.followersCount !== undefined &&
                      ` (${liveResult.clientProfile.followersCount.toLocaleString('es-AR')} seguidores)`}
                    . Primero, los de cuentas de tamaño parecido
                  </>
                )}
                .
              </p>
              {liveResult.identifiedFromPhoto && (
                <p className="mt-1 text-[15px] text-plum-600">
                  En la foto reconocimos: {liveResult.identifiedFromPhoto.productName}
                  {liveResult.identifiedFromPhoto.niche ? ` (${liveResult.identifiedFromPhoto.niche})` : ''}
                </p>
              )}
            </div>
            <button type="button" onClick={clearLiveSearch} className="btn-outline btn-press shrink-0 self-start">
              <X className="h-4 w-4" /> Limpiar búsqueda
            </button>
          </div>

          {liveResult.searchMode === 'generic' && (
            <p className="notice">
              Esta búsqueda fue más simple: la base de cada video se dedujo de su título, así que alguno puede no coincidir.
            </p>
          )}
          {liveResult.clientProfile && !liveResult.clientProfile.isLiveVerified && (
            <p className="notice">
              No pudimos leer la cuenta @{liveResult.clientProfile.handle}, así que los videos no están adaptados a tu perfil. Revisá el usuario o la red.
            </p>
          )}
          {liveResult.adaptationError && <p className="notice-error">{liveResult.adaptationError}</p>}

          <div className="flex flex-col gap-3 border-y border-plum-900/15 py-4 xl:flex-row xl:items-center xl:justify-between">
            <div role="group" aria-label="Base de contenido" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <FilterButton active={selectedPillar === 'all'} onClick={() => setSelectedPillar('all')}>Las 4 bases</FilterButton>
              {PILLARS.map((p) => (
                <FilterButton key={p.id} active={selectedPillar === p.id} onClick={() => setSelectedPillar(p.id)}>
                  <span className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${p.dot}`} aria-hidden="true" />
                    {p.label}
                  </span>
                </FilterButton>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:flex">
              <select
                aria-label="Red"
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value as typeof selectedPlatform)}
                className="field min-h-[44px] w-full py-2 max-sm:bg-[position:right_0.5rem_center] max-sm:pl-3 max-sm:pr-7 max-sm:tracking-tight sm:w-auto"
              >
                {([['all', 'Todas las redes'], ['tiktok', 'TikTok'], ['instagram', 'Reels'], ['youtube_shorts', 'Shorts']] as const).map(([id, label]) => (
                  <option key={id} value={id}>
                    {id === 'all' ? label : `${label} (${liveResult.videos.filter((v) => v.platform === id).length})`}
                  </option>
                ))}
              </select>
              <select
                aria-label="Tamaño del viral"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as ViralTrendCategory)}
                className="field min-h-[44px] w-full py-2 max-sm:bg-[position:right_0.5rem_center] max-sm:pl-3 max-sm:pr-7 max-sm:tracking-tight sm:w-auto"
              >
                {TREND_CATEGORY_FILTERS.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          {selectedCategory === 'breakout_gem' && (
            <p className="notice">
              Estos videos tienen muchas más vistas que seguidores. Funcionaron por el formato, no por la fama de la cuenta, así que podés replicarlos.
            </p>
          )}

          {filteredLiveVideos.length === 0 ? (
            <div className="panel px-6 py-12 text-center">
              <p className="font-display text-xl font-bold">Ningún video coincide con estos filtros</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPlatform('all');
                  setSelectedCategory('all');
                  setSelectedPillar('all');
                }}
                className="btn-outline btn-press mt-4"
              >
                Quitar filtros
              </button>
            </div>
          ) : (
            <div className="space-y-10 lg:space-y-6">
              {visiblePillars.map((pillar) => {
                const videos = filteredLiveVideos.filter((v) => v.pillar === pillar.id);
                const adaptation = liveResult.pillarAdaptations?.[pillar.id];
                // Si hay más videos de los que entran, el último asoma para que se note que la fila sigue.
                const cardWidth = videos.length > 4 ? 'xl:w-[calc((100%-4rem)/4.4)]' : 'xl:w-[calc((100%-3rem)/4)]';
                return (
                  <section key={pillar.id} aria-labelledby={`base-${pillar.id}`} className="gap-4 lg:grid lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[232px_minmax(0,1fr)]">
                    {/* Tu video de esta base, al lado de los que ya funcionaron */}
                    <div className="flex flex-col gap-6 rounded-2xl bg-cream-100 p-5">
                      <div>
                        <span className={`mb-3 block h-1 w-9 rounded-full ${pillar.dot}`} aria-hidden="true" />
                        <h2 id={`base-${pillar.id}`} className="text-[22px] font-bold leading-tight">{pillar.label}</h2>
                        <p className="mt-0.5 text-[15px] opacity-85">{pillar.purpose}</p>
                      </div>
                      {adaptation && (
                        <div>
                          <p className="text-sm opacity-85">El tuyo podría empezar así</p>
                          <p className="mt-1 font-display text-[21px] font-semibold leading-[1.3]">&ldquo;{adaptation.hook}&rdquo;</p>
                          <p className="mt-3 text-[15px] leading-normal opacity-90">{adaptation.idea}</p>
                        </div>
                      )}
                      {adaptation && <CopyButton text={adaptation.hook} label="Copiar gancho" className="mt-auto w-full" />}
                    </div>

                    {videos.length === 0 ? (
                      <p className="mt-4 flex items-center rounded-2xl border border-dashed border-plum-900/30 p-5 text-[15px] text-plum-600 lg:mt-0">
                        No hay videos de {pillar.label} con estos filtros.
                      </p>
                    ) : (
                      <div className="shelf -mx-4 mt-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:mt-0 lg:scroll-px-0 lg:px-0">
                        {videos.map((video) => (
                          <div key={video.id} className={`flex w-[72vw] max-w-[270px] shrink-0 snap-start lg:w-[204px] xl:max-w-none ${cardWidth}`}>
                            <LiveVideoCard
                              video={video}
                              isPlaying={playingVideoId === video.id}
                              onTogglePlay={() => togglePlayInline(video.id)}
                              onReplicate={() =>
                                openRemixSheet({
                                  id: video.id,
                                  title: video.title,
                                  source: `${video.creator}, ${video.viewsCount} vistas`,
                                  noviceTip: video.noviceTip
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-plum-900/15 pt-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                ['Seguir en TikTok', liveResult.quickPlatformLinks.tiktokSearchUrl],
                ['Seguir en Instagram', liveResult.quickPlatformLinks.instagramTagUrl],
                ['TikTok Creative Center', liveResult.quickPlatformLinks.tiktokCreativeCenterUrl]
              ].map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-[44px] items-center gap-1.5">
                  {label} <ExternalLink className="h-4 w-4" />
                </a>
              ))}
            </div>
            {liveResult.totalFound > 0 && <FeedbackPrompt key={liveResult.query} feature="radar" context={liveResult.query} />}
          </div>
        </div>
      )}

      {/* Formatos de ejemplo, antes de buscar */}
      {!hasSearch && <FormatPicker onUse={openRemixSheet} />}

      <AnimatePresence>
        {sheetVideo && (
          <ReplicatePanel
            key={sheetVideo.id}
            target={sheetVideo}
            productName={userProductName}
            script={generatedScript}
            onProductNameChange={setUserProductName}
            onAdapt={() => buildScriptFor(sheetVideo)}
            onClose={() => setSheetVideo(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
