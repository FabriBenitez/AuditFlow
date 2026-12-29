'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { ProductForm } from '@/components/studio/ProductForm';
import { FourPillarsView } from '@/components/studio/FourPillarsView';
import { ShootingKitView } from '@/components/studio/ShootingKitView';
import { ArchetypeScreen } from '@/components/profile/ArchetypeScreen';
import { AuditScreen } from '@/components/audit/AuditScreen';
import { TrackerScreen } from '@/components/tracker/TrackerScreen';
import { BlueprintDocView } from '@/components/doc/BlueprintDocView';
import { ViralRadarFeed } from '@/components/radar/ViralRadarFeed';
import { CommandPalette } from '@/components/CommandPalette';
import { ProductInput, ShootingKit, FourPillarsPlan } from '@/types';
import { AppTab, isTabEnabled } from '@/lib/features';
import { useSessionState } from '@/lib/hooks/useSessionState';
import { tabFromSearch, tabHref, tabTitle } from '@/lib/tabRoute';

/** Las que guardan trabajo sin terminar; el resto se vuelve a cargar al abrirla. */
const KEPT_TABS: AppTab[] = ['radar', 'studio', 'audit'];

export default function HomePage() {
  const [activeTab, setActiveTabRaw] = useState<AppTab>('radar');
  // Las secciones ya abiertas quedan montadas: volver a una no borra lo que había cargado.
  const [openedTabs, setOpenedTabs] = useState<AppTab[]>(['radar']);
  const activeTabRef = useRef<AppTab>('radar');
  const scrollByTab = useRef<Partial<Record<AppTab, number>>>({});
  const panelsRef = useRef<HTMLDivElement>(null);

  const showTab = useCallback((tab: AppTab) => {
    const previous = activeTabRef.current;
    if (tab !== previous) {
      scrollByTab.current[previous] = window.scrollY;
      // Un video no sigue sonando en una sección que ya no se ve.
      const panel = panelsRef.current?.querySelector(`[data-tab="${previous}"]`);
      panel?.querySelectorAll('video').forEach((video) => video.pause());
      panel?.querySelectorAll('iframe').forEach((frame) => frame.setAttribute('src', frame.src));
    }
    activeTabRef.current = tab;
    setOpenedTabs((opened) => (opened.includes(tab) ? opened : [...opened, tab]));
    setActiveTabRaw(tab);
  }, []);

  // Una pantalla oculta en el MVP nunca se abre, aunque algún botón intente ir ahí.
  const setActiveTab = useCallback(
    (requested: AppTab) => {
      const tab = isTabEnabled(requested) ? requested : 'radar';
      if (tab === activeTabRef.current) {
        window.scrollTo({ top: 0 });
        return;
      }
      window.history.pushState(null, '', tabHref(tab));
      showTab(tab);
    },
    [showTab]
  );

  // La dirección manda: links directos y botones atrás y adelante.
  useEffect(() => {
    // El navegador guarda una sola posición por página; acá cada sección tiene la suya.
    window.history.scrollRestoration = 'manual';
    const syncFromUrl = () => showTab(tabFromSearch(window.location.search));
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.history.scrollRestoration = 'auto';
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [showTab]);

  // Cada sección se abre donde se la dejó.
  useEffect(() => {
    document.title = tabTitle(activeTab);
    window.scrollTo({ top: scrollByTab.current[activeTab] ?? 0, behavior: 'instant' });
  }, [activeTab]);

  const trackerEnabled = isTabEnabled('tracker');
  const [currentPillarsPlan, setCurrentPillarsPlan] = useSessionState<FourPillarsPlan>('pegala_plan');
  const [isPlanOpen, setIsPlanOpen] = useState(false);
  const [currentKit, setCurrentKit] = useState<ShootingKit | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);

  // Un plan nuevo, o el recuperado al recargar, se muestra solo.
  useEffect(() => {
    if (currentPillarsPlan) setIsPlanOpen(true);
  }, [currentPillarsPlan]);

  // Se abre desde arriba, no a la altura del botón que lo creó.
  useEffect(() => {
    if (activeTabRef.current === 'studio') window.scrollTo({ top: 0, behavior: 'instant' });
    else delete scrollByTab.current.studio;
  }, [isPlanOpen]);

  const handleGeneratePillars = async (input: ProductInput) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/studio/pillars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error ${res.status} al conectar con Gemini`);
      }

      const plan: FourPillarsPlan = await res.json();
      setCurrentPillarsPlan(plan);
      setIsPlanOpen(true);
    } catch (err: unknown) {
      console.error('Error al generar Plan 4 Pilares con Gemini:', err);
      const msg = err instanceof Error ? err.message : 'Error de conexión con la IA';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectKitFromTracker = (kit: ShootingKit) => {
    setCurrentKit(kit);
    setIsPlanOpen(false);
    setActiveTab('studio');
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a href="#contenido" className="btn-cream fixed left-4 top-2 z-50 -translate-y-20 focus:translate-y-0">Ir al contenido</a>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} onOpenActions={() => setIsCmdKOpen(true)} />

      <main id="contenido" tabIndex={-1} className="flex-1 pb-28 outline-none md:pb-20">
        <div ref={panelsRef}>
          {openedTabs.filter((tab) => tab === activeTab || KEPT_TABS.includes(tab)).map((tab) => (
            <div key={tab} data-tab={tab} hidden={tab !== activeTab}>
              {tab === 'radar' && (
                <ViralRadarFeed isActive={activeTab === 'radar'} onNavigate={setActiveTab} />
              )}

              {tab === 'studio' && (
                <>
                  {isPlanOpen && currentPillarsPlan && (
                    <FourPillarsView
                      plan={currentPillarsPlan}
                      onNewPlan={() => setIsPlanOpen(false)}
                      onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                    />
                  )}
                  {!isPlanOpen && currentKit && (
                    <div className="wrap pt-24 md:pt-32">
                      <ShootingKitView
                        kit={currentKit}
                        onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                        onNewProduct={() => setCurrentKit(null)}
                      />
                    </div>
                  )}
                  {/* Queda montado para no perder lo que se escribió */}
                  <div hidden={isPlanOpen || Boolean(currentKit)}>
                    <ProductForm
                      onSubmitPillars={handleGeneratePillars}
                      isLoading={isLoading}
                      errorMessage={errorMessage}
                      isActive={activeTab === 'studio'}
                      onOpenLastPlan={currentPillarsPlan ? () => setIsPlanOpen(true) : undefined}
                      onNavigateToArchetypes={isTabEnabled('profile') ? () => setActiveTab('profile') : undefined}
                    />
                  </div>
                </>
              )}

              {tab === 'audit' && (
                <AuditScreen />
              )}

              {tab === 'profile' && (
                <div className="wrap pt-24 md:pt-32">
                  <ArchetypeScreen onSelectArchetype={() => {}} />
                </div>
              )}

              {tab === 'tracker' && (
                <div className="wrap pt-24 md:pt-32">
                  <TrackerScreen
                    onGoToStudio={() => {
                      setCurrentKit(null);
                      setIsPlanOpen(false);
                      setActiveTab('studio');
                    }}
                    onSelectKit={handleSelectKitFromTracker}
                  />
                </div>
              )}

              {tab === 'doc' && (
                <div className="wrap pt-24 md:pt-32">
                  <BlueprintDocView />
                </div>
              )}
            </div>
          ))}
        </div>
      </main>

      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <CommandPalette 
        isOpen={isCmdKOpen} 
        setIsOpen={setIsCmdKOpen} 
        onNavigate={setActiveTab} 
        onNewGuide={() => {
          setCurrentKit(null);
          setIsPlanOpen(false);
          setActiveTab('studio');
        }}
      />
    </div>
  );
}

