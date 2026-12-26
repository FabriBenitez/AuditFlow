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

export function Header({ activeTab, setActiveTab, onOpenActions }: HeaderProps) {
  return (
    <header className="on-plum sticky top-0 z-40 border-b border-cream-100/10 bg-plum-900 text-cream-100">
      <div className="wrap flex h-14 items-center gap-10 lg:h-[68px]">
        <NavLink
          tab="radar"
          onNavigate={setActiveTab}
          aria-label="Pegala, ir al inicio"
          translate="no"
          className="font-display text-[26px] font-bold leading-none tracking-[-0.04em]"
        >
          Pegala
        </NavLink>

        <nav aria-label="Navegación principal" className="hidden h-full items-stretch gap-7 md:flex">
          {NAV_ITEMS.filter((item) => isTabEnabled(item.id)).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <NavLink
                key={item.id}
                tab={item.id}
                onNavigate={setActiveTab}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center border-b-[3px] pt-[3px] text-[15px] font-semibold transition-colors ${
                  isActive ? 'border-apricot-400 text-cream-50' : 'border-transparent text-plum-200 hover:text-cream-50'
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
          className="ml-auto hidden h-10 items-center gap-2 rounded-[10px] bg-plum-800 px-3 text-sm font-medium text-plum-200 transition-colors hover:bg-plum-700 hover:text-cream-50 lg:flex"
        >
          <Search className="h-4 w-4" />
          Ir a
          <kbd className="font-sans text-plum-300">Ctrl K</kbd>
        </button>
      </div>
    </header>
  );
}
