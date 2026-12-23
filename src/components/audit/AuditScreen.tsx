'use client';

import React, { useState } from 'react';
import { Film, UserCheck } from 'lucide-react';
import { FeedbackPrompt } from '@/components/feedback/FeedbackPrompt';
import { StrategyAuditInput, StrategyAuditReport } from '@/types/strategyAudit';
import { StrategyAuditForm } from './StrategyAuditForm';
import { StrategyAuditReportView } from './StrategyAuditReportView';
import { VideoInspector } from './VideoInspector';

export function AuditScreen() {
  const [activeAuditMode, setActiveAuditMode] = useState<'video' | 'profile'>('video');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<StrategyAuditReport | null>(null);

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
    <div className="space-y-6 max-w-5xl mx-auto pb-8 mt-2">
      {/* Selector de Modo: Video Inspector vs Auditoría de Cuenta */}
      <div className="flex items-center gap-2 p-1.5 bg-neutral-900 border border-neutral-800 rounded-2xl w-full sm:w-fit backdrop-blur-md shadow-lg">
        <button
          type="button"
          onClick={() => setActiveAuditMode('video')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all btn-press ${
            activeAuditMode === 'video'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-950/40'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Film className="w-3.5 h-3.5 text-cyan-300" />
          <span>Inspector de Video (Reels & TikTok)</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-emerald-400/20 text-emerald-300 font-bold tracking-wide">
            ZERO-UPLOAD
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveAuditMode('profile')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all btn-press ${
            activeAuditMode === 'profile'
              ? 'bg-neutral-800 text-white shadow-md'
              : 'text-neutral-400 hover:text-white'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5 text-neutral-300" />
          <span>Auditoría de Perfil / Cuenta</span>
        </button>
      </div>

      {activeAuditMode === 'video' ? (
        <VideoInspector />
      ) : (
        <>
          <StrategyAuditForm isLoading={isLoading} error={error} onSubmit={handleAudit} />
          {report && (
            <>
              <StrategyAuditReportView report={report} />
              <FeedbackPrompt feature="auditoria" />
            </>
          )}
        </>
      )}
    </div>
  );
}
