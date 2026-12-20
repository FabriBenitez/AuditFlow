'use client';

import React, { useState } from 'react';
import { track } from '@vercel/analytics';

interface FeedbackPromptProps {
  /** Qué se está evaluando, por ejemplo "radar" o "auditoria". */
  feature: string;
  /** Contexto corto para la analítica, por ejemplo el producto buscado. */
  context?: string;
}

const FEEDBACK_URL = process.env.NEXT_PUBLIC_FEEDBACK_URL;

/**
 * Pregunta "¿Te sirvió?" y registra la respuesta en Vercel Analytics
 * (eventos personalizados). Si hay NEXT_PUBLIC_FEEDBACK_URL, ofrece un link
 * para dejar un comentario más largo.
 */
export function FeedbackPrompt({ feature, context }: FeedbackPromptProps) {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null);

  const send = (value: 'yes' | 'no') => {
    setAnswer(value);
    track('feedback', { feature, useful: value === 'yes', context: (context || '').slice(0, 100) });
  };

  if (answer) {
    return (
      <div className="p-3 rounded-2xl bg-white border-2 border-[#EFE6DA] text-xs font-bold text-[#4B4B60] flex flex-wrap items-center gap-2">
        <span>¡Gracias por contarnos!</span>
        {FEEDBACK_URL && (
          <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="underline text-[#6C47FF]">
            Dejanos un comentario
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="p-3 rounded-2xl bg-white border-2 border-[#EFE6DA] text-xs font-bold text-[#4B4B60] flex items-center gap-2">
      <span>¿Te sirvió?</span>
      <button type="button" onClick={() => send('yes')} className="px-3 py-1.5 rounded-xl bg-[#E6FAF3] text-[#008C63] btn-press">
        👍 Sí
      </button>
      <button type="button" onClick={() => send('no')} className="px-3 py-1.5 rounded-xl bg-[#FFF0F0] text-[#C8282D] btn-press">
        👎 No
      </button>
    </div>
  );
}
