'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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

export default function HomePage() {
  const [activeTab, setActiveTabRaw] = useState<AppTab>('radar');
  // Una pantalla oculta en el MVP nunca se abre, aunque algún botón intente ir ahí.
  const setActiveTab = (tab: AppTab) => setActiveTabRaw(isTabEnabled(tab) ? tab : 'radar');
  const trackerEnabled = isTabEnabled('tracker');
  const [currentPillarsPlan, setCurrentPillarsPlan] = useState<FourPillarsPlan | null>(null);
  const [currentKit, setCurrentKit] = useState<ShootingKit | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCmdKOpen, setIsCmdKOpen] = useState(false);

  // Cada pantalla nueva se abre desde arriba.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab, currentPillarsPlan]);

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
    setCurrentPillarsPlan(null);
    setActiveTab('studio');
  };

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} onOpenActions={() => setIsCmdKOpen(true)} />

      <main className="flex-1 pb-28 md:pb-20">
        {errorMessage && (
          <div role="alert" className="flex items-center justify-between gap-4 bg-brick-100 px-4 py-3 font-medium text-brick-700 sm:px-6 lg:px-10">
            <span>{errorMessage} Revisá tu conexión y probá de nuevo.</span>
            <button type="button" onClick={() => setErrorMessage(null)} className="min-h-[44px] shrink-0 px-2 font-semibold underline underline-offset-4">
              Cerrar
            </button>
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'radar' && (
              <ViralRadarFeed />
            )}

            {activeTab === 'studio' && (
              <>
                {currentPillarsPlan ? (
                  <FourPillarsView
                    plan={currentPillarsPlan}
                    onNewPlan={() => setCurrentPillarsPlan(null)}
                    onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                  />
                ) : currentKit ? (
                  <div className="wrap pt-8">
                    <ShootingKitView
                      kit={currentKit}
                      onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                      onNewProduct={() => setCurrentKit(null)}
                    />
                  </div>
                ) : (
                  <ProductForm 
                    onSubmitPillars={handleGeneratePillars} 
                    isLoading={isLoading} 
                    onNavigateToArchetypes={isTabEnabled('profile') ? () => setActiveTab('profile') : undefined}
                  />
                )}
              </>
            )}

            {activeTab === 'audit' && (
              <AuditScreen />
            )}

            {activeTab === 'profile' && (
              <div className="wrap pt-8">
                <ArchetypeScreen onSelectArchetype={() => {}} />
              </div>
            )}

            {activeTab === 'tracker' && (
              <div className="wrap pt-8">
                <TrackerScreen
                  onGoToStudio={() => {
                    setCurrentKit(null);
                    setCurrentPillarsPlan(null);
                    setActiveTab('studio');
                  }}
                  onSelectKit={handleSelectKitFromTracker}
                />
              </div>
            )}

            {activeTab === 'doc' && (
              <div className="wrap pt-8">
                <BlueprintDocView />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <MobileBottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <CommandPalette 
        isOpen={isCmdKOpen} 
        setIsOpen={setIsCmdKOpen} 
        onNavigate={setActiveTab} 
        onNewGuide={() => {
          setCurrentKit(null);
          setCurrentPillarsPlan(null);
          setActiveTab('studio');
        }}
      />
    </div>
  );
}

