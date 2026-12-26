'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { useModalFocus } from '@/lib/hooks/useModalFocus';
import { AppTab, isTabEnabled } from '@/lib/features';

interface CommandPaletteProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  onNavigate: (tab: AppTab) => void;
  onNewGuide: () => void;
}

export function CommandPalette({ isOpen, setIsOpen, ...props }: CommandPaletteProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setIsOpen]);

  // Sin animación a propósito: se abre con el teclado y tiene que ser inmediata.
  return isOpen ? <PaletteDialog {...props} onClose={() => setIsOpen(false)} /> : null;
}

function PaletteDialog({ onNavigate, onNewGuide, onClose }: Pick<CommandPaletteProps, 'onNavigate' | 'onNewGuide'> & { onClose: () => void }) {
  const [query, setQuery] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocus(dialogRef, onClose);

  /** Flechas arriba y abajo: recorren el campo y las acciones. */
  const moveFocus = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('input, button') ?? []);
    const step = e.key === 'ArrowDown' ? 1 : -1;
    const next = items.indexOf(document.activeElement as HTMLElement) + step;
    items[(next + items.length) % items.length]?.focus();
  };

  const actions: { label: string; tab: AppTab; run: () => void }[] = [
    { label: 'Buscar videos para un producto', tab: 'radar', run: () => onNavigate('radar') },
    { label: 'Crear un plan de contenido nuevo', tab: 'studio', run: onNewGuide },
    { label: 'Auditar un video o un perfil', tab: 'audit', run: () => onNavigate('audit') },
    { label: 'Elegir mi estilo de creador', tab: 'profile', run: () => onNavigate('profile') },
    { label: 'Ver mi plan', tab: 'tracker', run: () => onNavigate('tracker') },
    { label: 'Abrir la guía', tab: 'doc', run: () => onNavigate('doc') },
  ];
  const visible = actions.filter((a) => isTabEnabled(a.tab) && a.label.toLowerCase().includes(query.toLowerCase()));

  const run = (action: (typeof actions)[number]) => {
    onClose();
    action.run();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <div className="absolute inset-0 bg-plum-950/60" onClick={onClose} />
      <div ref={dialogRef} onKeyDown={moveFocus} role="dialog" aria-modal="true" aria-label="Ir a" className="relative w-full max-w-xl overflow-hidden rounded-2xl bg-cream-50 shadow-lift">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (visible[0]) run(visible[0]);
          }}
          className="flex items-center gap-3 border-b border-plum-900/10 px-5"
        >
          <Search className="h-5 w-5 shrink-0 text-plum-500" />
          <input
            name="accion"
            autoComplete="off"
            aria-label="Qué querés hacer"
            className="h-16 w-full bg-transparent text-lg text-plum-900 placeholder:text-plum-500 focus:outline-none"
            placeholder="¿Qué querés hacer?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
        <div className="max-h-[50vh] overflow-y-auto overscroll-contain p-2">
          {visible.length === 0 && <p className="px-3 py-8 text-center text-plum-600">No hay ninguna acción con ese nombre.</p>}
          {visible.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => run(action)}
              className="flex min-h-[48px] w-full items-center justify-between rounded-[10px] px-3 text-left font-medium hover:bg-cream-200 focus-visible:bg-cream-200"
            >
              {action.label}
              <ChevronRight className="h-4 w-4 text-plum-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
