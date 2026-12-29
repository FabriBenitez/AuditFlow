'use client';

import React, { useEffect, useRef, useState } from 'react';

/** Foto decorativa que llena su contenedor. Si no carga, queda el color de fondo. */
export function Photo({ src, eager = false, className = '' }: { src: string; eager?: boolean; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState(false);

  // La foto puede fallar antes de que React escuche el error.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
    />
  );
}
