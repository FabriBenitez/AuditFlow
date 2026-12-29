'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { AppTab, isTabEnabled } from '@/lib/features';

interface HeaderProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  onOpenActions: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'radar', label: 'Buscar videos' },
  { id: 'studio', label: 'Plan de contenido' },
  { id: 'audit', label: 'Auditoría' },
  { id: 'profile', label: 'Estilo' },
  { id: 'tracker', label: 'Mi plan' },
  { id: 'doc', label: 'Guía' },
];

/** Menú flotante sobre la franja ciruela. En celular queda el logo y la navegación va abajo. */
export function Header({ activeTab, setActiveTab, onOpenActions }: HeaderProps) {
  return (
    <header className="on-plum pointer-events-none z-40 -mb-[72px] h-[72px] text-cream-100 md:sticky md:top-0 md:-mb-[92px] md:h-[92px]">
      <div className="mx-auto flex h-full max-w-[1180px] items-end justify-center px-4 pb-2 md:items-center md:px-6 md:pb-0 md:pt-3">
        <div className="pointer-events-auto flex items-center md:h-[60px] md:w-full md:justify-between md:rounded-full md:border md:border-cream-100/15 md:bg-plum-950/80 md:pl-6 md:pr-2.5 md:shadow-lift md:backdrop-blur-xl">
          <NavLink
            tab="radar"
            onNavigate={setActiveTab}
            aria-label="Pegala, ir al inicio"
            translate="no"
            className="font-display text-[26px] font-bold leading-none tracking-[-0.04em]"
          >
            Pegala
          </NavLink>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
            {NAV_ITEMS.filter((item) => isTabEnabled(item.id)).map((item) => {
              const isActive = activeTab === item.id;
              return (
                <NavLink
                  key={item.id}
                  tab={item.id}
                  onNavigate={setActiveTab}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex h-11 items-center rounded-full px-5 text-[15px] font-semibold transition-colors ${
                    isActive ? 'bg-cream-100 text-plum-900' : 'text-plum-200 hover:bg-plum-800 hover:text-cream-50'
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onOpenActions}
            aria-label="Ir a una sección (Ctrl K)"
            className="hidden h-10 items-center gap-2 rounded-full bg-plum-800 px-4 text-sm font-medium text-plum-200 transition-colors hover:bg-plum-700 hover:text-cream-50 md:flex"
          >
            <Search className="h-4 w-4" />
            <kbd className="font-sans">Ctrl K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
