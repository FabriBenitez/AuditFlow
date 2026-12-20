'use client';

import React, { useState } from 'react';

export default function InvitacionPage() {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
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
    <main className="min-h-[100dvh] flex items-center justify-center px-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 p-6 rounded-3xl bg-white border-2 border-[#EFE6DA] shadow-sm">
        <div className="space-y-1">
          <h1 className="font-display text-2xl font-extrabold text-[#181826]">Pegala está en beta</h1>
          <p className="text-sm text-[#5B5B72]">Ingresá tu código de invitación para entrar.</p>
        </div>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Código de invitación"
          aria-label="Código de invitación"
          autoFocus
          className="w-full px-4 py-3 rounded-2xl bg-[#FFFBF5] border-2 border-[#E5DACB] focus:border-[#6C47FF] focus:bg-white text-sm font-semibold uppercase focus:outline-none"
        />
        {error && (
          <p role="alert" className="text-sm font-bold text-[#C8282D]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isLoading || !code.trim()}
          className="btn-3d-violet btn-press w-full px-6 py-3 rounded-2xl text-sm font-extrabold disabled:opacity-60"
        >
          {isLoading ? 'Validando...' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
