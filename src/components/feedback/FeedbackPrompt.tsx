'use client';

import React, { useState } from 'react';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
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
      <div className="flex flex-wrap items-center gap-2 text-[15px] text-plum-700" role="status">
        <span>Gracias por contarnos.</span>
        {FEEDBACK_URL && (
          <a href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" className="link">
            Dejanos un comentario
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-[15px]">
      <span className="mr-1 font-semibold">¿Te sirvió?</span>
      <button type="button" onClick={() => send('yes')} className="btn-outline btn-press px-4">
        <ThumbsUp className="h-4 w-4" /> Sí
      </button>
      <button type="button" onClick={() => send('no')} className="btn-outline btn-press px-4">
        <ThumbsDown className="h-4 w-4" /> No
      </button>
    </div>
  );
}
