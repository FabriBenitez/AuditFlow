'use client';

import React, { useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { ShootingKit } from '@/types';
import { sampleShootingKit } from '@/lib/mockData';
import { motion } from 'motion/react';

interface TrackerScreenProps {
  onGoToStudio: () => void;
  onSelectKit: (kit: ShootingKit) => void;
}

export function TrackerScreen({ onGoToStudio, onSelectKit }: TrackerScreenProps) {
  const [kits, setKits] = useState<ShootingKit[]>([
    sampleShootingKit,
    {
      ...sampleShootingKit,
      id: 'kit-2',
      productName: 'Difusor de Aromas',
      status: 'filmed',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      ...sampleShootingKit,
      id: 'kit-3',
      productName: 'Pack Bienestar',
      status: 'published',
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    }
  ]);

  const handleStatusChange = (id: string, newStatus: 'to_film' | 'filmed' | 'published', e: React.MouseEvent) => {
    e.stopPropagation();
    setKits(kits.map(k => k.id === id ? { ...k, status: newStatus } : k));
  };

  const publishedCount = kits.filter(k => k.status === 'published').length;
  const targetWeekly = 3;
  const progressPercent = Math.min(Math.round((publishedCount / targetWeekly) * 100), 100);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* Bento Grid Header */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Main Metric Card */}
        <div className="md:col-span-3 bg-cream-50 border border-plum-900/10 p-6 rounded-2xl flex flex-col justify-between group">
          <div>
            <span className="text-[13px] font-bold tracking-widest text-plum-600 mb-4 block">
              Progreso Semanal
            </span>
            <h2 className="text-4xl font-bold text-plum-900 tracking-tighter mb-1">
              {publishedCount} <span className="text-plum-300">/ {targetWeekly}</span>
            </h2>
            <p className="text-sm text-plum-600 font-medium">
              Videos publicados esta semana.
            </p>
          </div>

          <div className="mt-8">
            <div className="w-full bg-cream-200 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-plum-700 h-full"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>

        {/* Action Card */}
        <div 
          onClick={onGoToStudio}
          className="bg-fir-600 p-6 rounded-2xl flex flex-col items-start justify-between cursor-pointer hover:bg-fir-700 transition-colors btn-press min-h-[160px] text-cream-50 shadow-sm"
        >
          <div className="w-8 h-8 rounded-full bg-cream-50/20 text-cream-50 flex items-center justify-center">
            <Plus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-cream-50 tracking-tight">Nueva Guía</h3>
            <p className="text-sm text-fir-100 mt-0.5 font-medium">Crear rodaje</p>
          </div>
        </div>
      </div>

      {/* Grid de Proyectos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
        {kits.map((kit) => (
          <div
            key={kit.id}
            onClick={() => onSelectKit(kit)}
            className="bg-cream-50 border border-plum-900/10 p-5 rounded-2xl hover:border-plum-900/20 transition-colors cursor-pointer flex flex-col h-full group"
          >
            <div className="flex items-start justify-between mb-6">
              <span className="text-[13px] font-bold px-2 py-1 rounded bg-cream-100 text-plum-600 border border-plum-900/15">
                {kit.productType === 'physical' ? 'Físico' : 'Digital'}
              </span>
              <span className="text-[13px] text-plum-600">
                {new Date(kit.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' })}
              </span>
            </div>

            <h4 className="text-base font-bold text-plum-900 tracking-tight leading-tight mb-2 line-clamp-2">
              {kit.productName}
            </h4>
            <p className="text-sm text-plum-600 line-clamp-2 mb-6 flex-1">
              "{kit.hooks[0]?.onScreenText}"
            </p>

            <div className="mt-auto flex items-center justify-between">
              <div className="flex gap-1.5" onClick={e => e.stopPropagation()}>
                <button
                  onClick={(e) => handleStatusChange(kit.id, 'to_film', e)}
                  className={`px-2.5 py-1 rounded-md text-[13px] font-bold transition-all border ${
                    kit.status === 'to_film' ? 'bg-cream-200 text-plum-700 border-cream-300' : 'bg-transparent text-plum-600 border-transparent hover:bg-cream-100'
                  }`}
                >
                  Idea
                </button>
                <button
                  onClick={(e) => handleStatusChange(kit.id, 'filmed', e)}
                  className={`px-2.5 py-1 rounded-md text-[13px] font-bold transition-all border ${
                    kit.status === 'filmed' ? 'bg-cream-200 text-plum-700 border-cream-400' : 'bg-transparent text-plum-600 border-transparent hover:bg-cream-100'
                  }`}
                >
                  Grabado
                </button>
                <button
                  onClick={(e) => handleStatusChange(kit.id, 'published', e)}
                  className={`px-2.5 py-1 rounded-md text-[13px] font-bold transition-all border ${
                    kit.status === 'published' ? 'bg-fir-50 text-fir-700 border-fir-200' : 'bg-transparent text-plum-600 border-transparent hover:bg-cream-100'
                  }`}
                >
                  Push
                </button>
              </div>
              <ArrowRight className="w-4 h-4 text-plum-300 group-hover:text-plum-900 transition-colors -rotate-45" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
