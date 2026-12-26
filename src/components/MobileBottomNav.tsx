'use client';

import React from 'react';
import { CheckSquare, ClipboardCheck, Compass, LayoutGrid, Search } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { AppTab, isTabEnabled } from '@/lib/features';

interface MobileBottomNavProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
}

const TABS: { id: AppTab; label: string; icon: typeof Search }[] = [
  { id: 'radar', label: 'Buscar', icon: Search },
  { id: 'studio', label: 'Plan', icon: LayoutGrid },
  { id: 'audit', label: 'Auditoría', icon: ClipboardCheck },
  { id: 'profile', label: 'Estilo', icon: Compass },
  { id: 'tracker', label: 'Mi plan', icon: CheckSquare },
];

export function MobileBottomNav({ activeTab, setActiveTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-plum-900/15 bg-cream-50 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {TABS.filter((tab) => isTabEnabled(tab.id)).map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <NavLink
            key={tab.id}
            tab={tab.id}
            onNavigate={setActiveTab}
            aria-current={isActive ? 'page' : undefined}
            className={`flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 text-[13px] font-semibold ${
              isActive ? 'text-plum-900' : 'text-plum-500'
            }`}
          >
            <span className={`rounded-full px-4 py-1 ${isActive ? 'bg-plum-900 text-cream-50' : ''}`}>
              <Icon className="h-[18px] w-[18px]" />
            </span>
            {tab.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
