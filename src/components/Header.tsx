'use client';

import React from 'react';
import { Video, BarChart3, CheckSquare, FileText, Flame, Sparkles, Compass } from 'lucide-react';
import { motion } from 'motion/react';

interface HeaderProps {
  activeTab: 'radar' | 'studio' | 'audit' | 'profile' | 'tracker' | 'doc';
  setActiveTab: (tab: 'radar' | 'studio' | 'audit' | 'profile' | 'tracker' | 'doc') => void;
}

export function Header({ activeTab, setActiveTab }: HeaderProps) {
  const navItems = [
    { id: 'radar' as const, label: 'Radar', icon: Flame, badge: 'LIVE' },
    { id: 'studio' as const, label: '4 Pilares', icon: Video },
    { id: 'audit' as const, label: 'Auditoría', icon: BarChart3 },
    { id: 'profile' as const, label: 'Estilo', icon: Compass },
    { id: 'tracker' as const, label: 'Mi Plan', icon: CheckSquare },
    { id: 'doc' as const, label: 'Guía', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-6 pt-3 pb-2">
      <div className="max-w-5xl mx-auto bg-white/90 backdrop-blur-xl border-2 border-[#EFE6DA] rounded-3xl px-3.5 sm:px-5 py-2.5 shadow-[0_8px_24px_-10px_rgba(24,24,38,0.10)] flex items-center justify-between gap-3">
        {/* Brand: Pegala + Carpi Mascot Avatar */}
        <button
          type="button"
          className="flex items-center gap-2.5 cursor-pointer group select-none btn-press text-left"
          onClick={() => setActiveTab('radar')}
        >
          <div className="relative w-10 h-10 rounded-2xl bg-[#FFF0E6] border-2 border-[#FFD5B8] overflow-hidden flex items-center justify-center shadow-sm shrink-0 group-hover:rotate-[-4deg] transition-transform">
            <img
              src="/mascot/carpi-hero.jpg"
              alt="Carpi mascota de Pegala"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-lg -z-10">🦫</span>
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-lg leading-none tracking-tight text-[#181826]">
                Pegala
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F2EDFF] text-[#6C47FF] border border-[#DFD4FF]">
                AR
              </span>
            </div>
            <span className="text-[11px] font-medium text-[#6B6B80] leading-tight mt-0.5">
              Radar viral + IA
            </span>
          </div>
        </button>

        {/* Desktop Segmented Floating Pill Nav */}
        <nav className="hidden md:flex items-center bg-[#FFF5E8] p-1 rounded-2xl border border-[#EFE6DA]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold btn-press"
              >
                {isActive && (
                  <motion.div
                    layoutId="desktop-nav-pill"
                    className="absolute inset-0 bg-[#6C47FF] rounded-xl shadow-[0_3px_0_#5230DB]"
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  />
                )}
                <Icon
                  className={`w-3.5 h-3.5 relative z-10 transition-colors ${
                    isActive ? 'text-white' : 'text-[#6B6B80]'
                  }`}
                />
                <span
                  className={`relative z-10 transition-colors ${
                    isActive ? 'text-white' : 'text-[#4B4B60]'
                  }`}
                >
                  {item.label}
                </span>
                {item.badge && (
                  <span
                    className={`relative z-10 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#FF5A5F]/15 text-[#FF5A5F]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Gamified Creator Streak / Energy Pill */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#FFF4D6] border-2 border-[#FFE08A] text-[#9A6700] text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]" />
            <span>Modo Creador</span>
          </div>
        </div>
      </div>
    </header>
  );
}
