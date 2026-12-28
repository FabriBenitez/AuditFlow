'use client';

import React, { useState } from 'react';
import Image from 'next/image';

export default function InvitacionPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      setError('Escribí el código que te pasamos.');
      return;
    }
    setError(null);
    setIsLoading(true);
    try {
      const res = await fetch('/api/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'No pudimos validar el código.');
      window.location.href = '/';
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'No pudimos validar el código.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="grid min-h-[100dvh] lg:grid-cols-2">
      <section className="on-plum flex flex-col justify-between gap-8 bg-plum-900 px-6 py-8 text-cream-100 lg:p-14">
        <span className="font-display text-[28px] font-bold leading-none tracking-[-0.04em]">Pegala</span>
        <div>
          <h1 className="max-w-[14ch] text-[36px] font-bold leading-[1.05] tracking-[-0.025em] lg:text-[60px]">
            Videos que ya funcionaron, para lo que vendés
          </h1>
          <p className="mt-4 max-w-[46ch] text-plum-200 lg:text-lg">
            Buscá tu producto o servicio y adaptá videos reales de TikTok e Instagram a tu cuenta.
          </p>
        </div>
        <span className="hidden text-plum-300 lg:block">Beta con invitación</span>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <form onSubmit={submit} className="w-full max-w-sm">
          <Image src="/mascot/carpi-hero.jpg" alt="" width={112} height={112} priority className="mb-5 rounded-2xl" />
          <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em]">Entrá con tu código</h2>
          <p className="mt-1 text-plum-600">Pegala está en beta. Usá el código que te pasamos.</p>
          <label htmlFor="codigo" className="label mt-6">Código de invitación</label>
          <input
            id="codigo"
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            name="codigo"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'codigo-error' : undefined}
            autoComplete="off"
            className="field uppercase"
          />
          {error && <p id="codigo-error" role="alert" className="notice-error mt-3">{error}</p>}
          <button type="submit" disabled={isLoading} className="btn-primary btn-press mt-4 w-full">
            {isLoading ? 'Validando…' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  );
}
