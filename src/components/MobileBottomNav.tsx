'use client';

import React from 'react';
import { Video, BarChart3, CheckSquare, Compass, Flame } from 'lucide-react';
import { motion } from 'motion/react';

interface MobileBottomNavProps {
  activeTab: 'radar' | 'studio' | 'audit' | 'profile' | 'tracker' | 'doc';
  setActiveTab: (tab: 'radar' | 'studio' | 'audit' | 'profile' | 'tracker' | 'doc') => void;
}

export function MobileBottomNav({ activeTab, setActiveTab }: MobileBottomNavProps) {
  const tabs = [
    { id: 'radar' as const, label: 'Radar', icon: Flame, activeColor: 'bg-[#FF5A5F]', shadowColor: 'shadow-[0_3px_0_#D93B40]' },
    { id: 'studio' as const, label: '4 Pilares', icon: Video, activeColor: 'bg-[#6C47FF]', shadowColor: 'shadow-[0_3px_0_#5230DB]' },
    { id: 'audit' as const, label: 'Auditar', icon: BarChart3, activeColor: 'bg-[#2D9CDB]', shadowColor: 'shadow-[0_3px_0_#1D77AD]' },
    { id: 'profile' as const, label: 'Estilo', icon: Compass, activeColor: 'bg-[#FFB800]', shadowColor: 'shadow-[0_3px_0_#D69800]' },
    { id: 'tracker' as const, label: 'Mi Plan', icon: CheckSquare, activeColor: 'bg-[#00C48C]', shadowColor: 'shadow-[0_3px_0_#00996D]' },
  ];

  return (
    <div className="md:hidden fixed bottom-3 inset-x-3 z-40 pointer-events-none">
      <nav
        aria-label="Navegación principal móvil"
        className="max-w-md mx-auto bg-white/95 backdrop-blur-2xl border-2 border-[#EFE6DA] rounded-[24px] p-1.5 shadow-[0_14px_34px_-8px_rgba(24,24,38,0.22)] flex items-center justify-between gap-1 pointer-events-auto"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="relative flex-1 flex flex-col items-center justify-center py-2 px-1 z-10 btn-press"
              style={{ WebkitTapHighlightColor: 'transparent' }}
            >
              {isActive && (
                <motion.div
                  layoutId="mobile-nav-pill"
                  className={`absolute inset-0 ${tab.activeColor} ${tab.shadowColor} rounded-2xl`}
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                />
              )}
              <motion.div
                animate={isActive ? { scale: [1, 1.2, 1], y: -1 } : { scale: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                className="relative z-10"
              >
                <Icon
                  className={`w-4 h-4 transition-colors duration-200 ${
                    isActive ? 'text-white stroke-[2.5]' : 'text-[#6B6B80]'
                  }`}
                />
              </motion.div>
              <span
                className={`text-[10px] mt-0.5 relative z-10 tracking-tight transition-colors duration-200 ${
                  isActive ? 'text-white font-extrabold' : 'text-[#6B6B80] font-semibold'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
