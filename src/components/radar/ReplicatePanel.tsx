'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { useModalFocus } from '@/lib/hooks/useModalFocus';
import { ScriptTimeline, type ScriptBeat } from '@/components/ui/ScriptTimeline';
import { Photo } from '@/components/ui/Photo';
import { CopyButton } from '@/components/ui/CopyButton';

export interface ReplicateTarget {
  id: string;
  title: string;
  /** Solo en videos reales: los formatos de ejemplo no tienen autor ni vistas. */
  source?: string;
  /** Foto ilustrativa de los formatos de ejemplo. */
  cover?: string;
  noviceTip: string;
}

export interface ReplicateScript {
  hook: string;
  steps: string[];
  cta: string;
}

interface ReplicatePanelProps {
  target: ReplicateTarget;
  productName: string;
  script: ReplicateScript | null;
  onProductNameChange: (value: string) => void;
  onAdapt: () => void;
  onClose: () => void;
}

/** "0-3s (Gancho visual): Celular a 15 cm…" separado en momento, nombre y acción. */
function toBeat(step: string): ScriptBeat {
  const match = step.match(/^(\S+) \((.+?)\): ([\s\S]+)$/);
  return match ? { time: match[1], label: match[2], body: match[3] } : { label: '', body: step };
}

/** Panel lateral en computadora, hoja inferior en celular. */
export function ReplicatePanel({ target, productName, script, onProductNameChange, onAdapt, onClose }: ReplicatePanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  useModalFocus(panelRef, onClose);
  // En computadora entra desde el costado; en celular sube desde abajo.
  const [hidden] = useState(() =>
    window.matchMedia('(min-width: 640px)').matches ? 'translate(100%, 0)' : 'translate(0, 100%)'
  );

  const fullText = script
    ? `GANCHO (0-3s):\n${script.hook}\n\nPASOS CON TU CELULAR:\n${script.steps.join('\n')}\n\nCIERRE (CTA): ${script.cta}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex overflow-hidden items-end sm:items-stretch sm:justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15 } }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
        className="absolute inset-0 bg-plum-950/60"
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="replicar-titulo"
        ref={panelRef}
        initial={{ transform: hidden }}
        animate={{ transform: 'translate(0, 0)' }}
        exit={{ transform: hidden, transition: { duration: 0.18, ease: [0.32, 0.72, 0, 1] } }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
        className="relative flex max-h-[90dvh] w-full flex-col rounded-t-2xl bg-white sm:max-h-none sm:w-[520px] sm:rounded-none"
      >
        <header className="flex items-start justify-between gap-4 border-b border-plum-900/10 px-5 py-4 sm:px-8 sm:py-6">
          {target.cover && (
            <span className="relative h-20 w-[60px] shrink-0 overflow-hidden rounded-lg bg-plum-700">
              <Photo src={target.cover} eager />
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 id="replicar-titulo" className="text-[26px] font-bold leading-tight tracking-[-0.02em]">Tu versión de este video</h2>
            <p className="mt-1 line-clamp-2 text-[15px] text-plum-600">
              {target.title}
              {target.source && ` (${target.source})`}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="btn-outline w-11 shrink-0 px-0">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAdapt();
            }}
          >
            <label htmlFor="replicar-producto" className="label">Tu producto o servicio</label>
            <div className="flex gap-2">
              <input id="replicar-producto" name="producto" autoComplete="off" type="text" value={productName} onChange={(e) => onProductNameChange(e.target.value)} className="field min-w-0 flex-1" />
              <button type="submit" className="btn-outline btn-press shrink-0">Actualizar</button>
            </div>
          </form>

          {script && (
            <>
              <section className="rounded-xl bg-plum-900 p-5 text-cream-50">
                <h3 className="text-[15px] font-semibold text-plum-200">Decí esto en los primeros 3 segundos</h3>
                <p className="mt-2 font-display text-[22px] font-semibold leading-snug">{script.hook}</p>
              </section>

              <section>
                <h3 className="text-lg font-bold">Cómo grabarlo</h3>
                <ScriptTimeline key={fullText} beats={script.steps.map(toBeat)} className="mt-3" />
              </section>
            </>
          )}

          <section className="panel-soft p-4">
            <h3 className="font-semibold">Para grabar con el celular</h3>
            <p className="mt-1 text-[15px] text-plum-700">{target.noviceTip}</p>
          </section>
        </div>

        {script && (
          <footer className="border-t border-plum-900/10 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
            <CopyButton key={fullText} text={fullText} label="Copiar guion completo" primary className="w-full" />
          </footer>
        )}
      </motion.aside>
    </div>
  );
}
