'use client';

import React, { useState } from 'react';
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
    <div className="min-h-[100dvh] bg-[var(--background)] text-[var(--foreground)] flex flex-col font-sans">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-28">
        {errorMessage && (
          <div className="mb-4 p-3.5 bg-[#FFF0F0] border-2 border-[#FFC9CA] rounded-2xl text-[#C8282D] text-sm font-bold flex items-center justify-between shadow-sm">
            <span>Aviso: {errorMessage} (revisá tu conexión o clave de API)</span>
            <button onClick={() => setErrorMessage(null)} className="font-black ml-2 hover:opacity-70 px-1">×</button>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
          >
            {/* PESTAÑA 0: RADAR VIRAL EN VIVO & RECOMENDACIONES DIRECTAS */}
            {activeTab === 'radar' && (
              <ViralRadarFeed />
            )}

            {/* PESTAÑA 1: STUDIO ENGINE 2.0 */}
            {activeTab === 'studio' && (
              <div className="space-y-6">
                {currentPillarsPlan ? (
                  <FourPillarsView
                    plan={currentPillarsPlan}
                    onNewPlan={() => setCurrentPillarsPlan(null)}
                    onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                  />
                ) : currentKit ? (
                  <ShootingKitView
                    kit={currentKit}
                    onSaveToTracker={trackerEnabled ? () => setActiveTab('tracker') : undefined}
                    onNewProduct={() => setCurrentKit(null)}
                  />
                ) : (
                  <ProductForm 
                    onSubmitPillars={handleGeneratePillars} 
                    isLoading={isLoading} 
                    onNavigateToArchetypes={isTabEnabled('profile') ? () => setActiveTab('profile') : undefined}
                  />
                )}
              </div>
            )}

            {/* PESTAÑA 2: AUDIT ENGINE (CQS SCORE 0-100) */}
            {activeTab === 'audit' && (
              <AuditScreen />
            )}

            {/* PESTAÑA 3: ARQUETIPOS DE MARCA & BENCHMARKING */}
            {activeTab === 'profile' && (
              <ArchetypeScreen onSelectArchetype={() => {}} />
            )}

            {/* PESTAÑA 4: CONTENT TRACKER */}
            {activeTab === 'tracker' && (
              <TrackerScreen
                onGoToStudio={() => {
                  setCurrentKit(null);
                  setCurrentPillarsPlan(null);
                  setActiveTab('studio');
                }}
                onSelectKit={handleSelectKitFromTracker}
              />
            )}

            {/* PESTAÑA 5: BLUEPRINT TÉCNICO */}
            {activeTab === 'doc' && (
              <BlueprintDocView />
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

