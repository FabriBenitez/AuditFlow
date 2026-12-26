'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { X } from 'lucide-react';
import { CopyButton } from '@/components/ui/CopyButton';

export interface ReplicateTarget {
  id: string;
  title: string;
  /** Solo en videos reales: los formatos de ejemplo no tienen autor ni vistas. */
  source?: string;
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

/** Panel lateral en computadora, hoja inferior en celular. */
export function ReplicatePanel({ target, productName, script, onProductNameChange, onAdapt, onClose }: ReplicatePanelProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, []);

  const fullText = script
    ? `GANCHO (0-3s):\n${script.hook}\n\nPASOS CON TU CELULAR:\n${script.steps.join('\n')}\n\nCIERRE (CTA): ${script.cta}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-stretch sm:justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-plum-950/60"
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="replicar-titulo"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
        className="relative flex max-h-[90dvh] w-full flex-col rounded-t-2xl bg-cream-50 sm:max-h-none sm:w-[520px] sm:rounded-none"
      >
        <header className="flex items-start justify-between gap-4 border-b border-plum-900/10 px-5 py-4 sm:px-8 sm:py-6">
          <div className="min-w-0">
            <h2 id="replicar-titulo" className="text-[26px] font-bold leading-tight tracking-[-0.02em]">Tu versión de este video</h2>
            <p className="mt-1 line-clamp-2 text-[15px] text-plum-600">
              {target.title}
              {target.source && ` (${target.source})`}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar" className="btn-outline w-11 shrink-0 px-0">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAdapt();
            }}
          >
            <label htmlFor="replicar-producto" className="label">Tu producto o servicio</label>
            <div className="flex gap-2">
              <input id="replicar-producto" type="text" value={productName} onChange={(e) => onProductNameChange(e.target.value)} className="field min-w-0 flex-1" />
              <button type="submit" className="btn-outline btn-press shrink-0">Adaptar</button>
            </div>
          </form>

          {script && (
            <>
              <section className="rounded-xl bg-fir-700 p-5 text-cream-50">
                <h3 className="text-[15px] font-semibold text-fir-100">Decí esto en los primeros 3 segundos</h3>
                <p className="mt-2 font-display text-[22px] font-semibold leading-snug">{script.hook}</p>
              </section>

              <section>
                <h3 className="text-lg font-bold">Cómo grabarlo</h3>
                <ol className="mt-3 divide-y divide-plum-900/10 border-y border-plum-900/10">
                  {script.steps.map((step, i) => {
                    const cut = step.indexOf('): ');
                    const [when, what] = cut > 0 ? [step.slice(0, cut + 1), step.slice(cut + 3)] : ['', step];
                    return (
                      <li key={i} className="py-3">
                        {when && <span className="block text-sm font-semibold text-fir-700">{when}</span>}
                        <span>{what}</span>
                      </li>
                    );
                  })}
                </ol>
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
