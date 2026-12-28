'use client';

import React, { useState } from 'react';
import { PLATFORM_NAME, PlatformIcon } from '@/components/ui/PlatformIcon';

type Platform = 'tiktok' | 'instagram' | 'youtube_shorts';

/** Portada del video. Si la red bloquea la imagen, muestra la red en lugar de una foto ajena. */
export function VideoCover({ src, platform }: { src: string; platform: Platform }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-plum-700 pb-6 text-plum-200">
        <PlatformIcon platform={platform} className="h-9 w-9" />
        <span className="text-sm font-semibold">{PLATFORM_NAME[platform]}</span>
      </span>
    );
  }

  return (
    // Portadas de TikTok/Instagram: URLs temporales de muchos dominios, no pasan por next/image.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}
