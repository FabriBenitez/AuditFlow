'use client';

import React, { useState } from 'react';
import { useSessionState } from '@/lib/hooks/useSessionState';
import { FeedbackPrompt } from '@/components/feedback/FeedbackPrompt';
import { StrategyAuditInput, StrategyAuditReport } from '@/types/strategyAudit';
import { StrategyAuditForm } from './StrategyAuditForm';
import { StrategyAuditReportView } from './StrategyAuditReportView';
import { BandTabs, PageBand } from '@/components/ui/PageBand';
import { VideoInspector } from './VideoInspector';

export function AuditScreen() {
  const [activeAuditMode, setActiveAuditMode] = useState<'video' | 'profile'>('video');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useSessionState<StrategyAuditReport>('pegala_auditoria_perfil');

  const handleAudit = async (input: StrategyAuditInput) => {
    setError(null);
    setReport(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/audit/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      // Si el servidor corta por tiempo, la respuesta no es JSON.
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) throw new Error(data?.error || 'La auditoría tardó demasiado o falló. Probá de nuevo.');
      setReport(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No pudimos completar la auditoría. Probá de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <PageBand
        overlap={activeAuditMode === 'video'}
        title={activeAuditMode === 'video' ? 'Auditá un video' : 'Auditá tu perfil'}
        lead={
          activeAuditMode === 'video'
            ? 'Pegá el link de un TikTok o un Reel. Te decimos qué funciona del gancho y cómo hacer tu versión.'
            : 'Leemos tu cuenta, la comparamos con tu competencia y elegimos videos de tu mismo nicho.'
        }
      >
        <BandTabs
          label="Qué querés auditar"
          value={activeAuditMode}
          onChange={setActiveAuditMode}
          tabs={[
            { id: 'video', label: 'Un video' },
            { id: 'profile', label: 'Mi perfil' }
          ]}
        />
      </PageBand>

      <div className="wrap pt-8 lg:pt-10">
        {/* Los dos modos quedan montados: cambiar de uno a otro no borra lo cargado. */}
        <div hidden={activeAuditMode !== 'video'}>
          <VideoInspector />
        </div>
        {activeAuditMode === 'profile' && (
          <div className="space-y-10">
            <StrategyAuditForm isLoading={isLoading} error={error} onSubmit={handleAudit} />
            {report && (
              <>
                <StrategyAuditReportView report={report} />
                <FeedbackPrompt feature="auditoria" />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
