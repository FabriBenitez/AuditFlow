'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyButton({ text, label = 'Copiar', primary = false, className = '' }: { text: string; label?: string; primary?: boolean; className?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button type="button" onClick={copy} className={`${copied ? 'btn-done' : primary ? 'btn-primary' : 'btn-outline'} btn-press shrink-0 ${className}`}>
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span aria-live="polite">{copied ? 'Copiado' : label}</span>
    </button>
  );
}
