'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BlueprintDocView } from '@/components/doc/BlueprintDocView';

export default function DocumentoPage() {
  return (
    <div className="min-h-screen bg-plum-950 text-cream-200 flex flex-col">
      {/* Header simple para lectura */}
      <header className="sticky top-0 z-50 bg-plum-900/95 backdrop-blur border-b border-plum-900 text-cream-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-plum-200 hover:text-cream-50 transition-colors btn-press">
            <ArrowLeft className="w-4 h-4 text-plum-200" />
            <span className="text-sm font-semibold">Volver al Studio</span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cream-50 text-plum-950 flex items-center justify-center font-bold text-sm">
              AF
            </div>
            <span className="font-extrabold text-sm text-cream-50">AuditFlow</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <BlueprintDocView />
      </main>
    </div>
  );
}
