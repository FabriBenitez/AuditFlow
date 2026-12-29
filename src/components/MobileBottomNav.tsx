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
      className="on-plum fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[420px] gap-1 rounded-full bg-plum-950/95 p-1.5 shadow-lift backdrop-blur-xl md:hidden"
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
            className={`flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[13px] font-semibold ${
              isActive ? 'bg-cream-100 text-plum-900' : 'text-plum-200'
            }`}
          >
            <Icon className="h-[18px] w-[18px]" />
            {tab.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
