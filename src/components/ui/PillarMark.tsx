import React from 'react';
import { ContentPillarType } from '@/types';

const MARKS: Record<ContentPillarType, React.ReactNode> = {
  // Pasos que suben: algo que se aprende en orden
  education: (
    <>
      <path d="M22 122 L82 82 L146 34" fill="none" stroke="#79A58D" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
      <circle cx="24" cy="122" r="17" fill="#79A58D" />
      <circle cx="84" cy="82" r="25" fill="#EEE2CB" />
      <circle cx="154" cy="42" r="35" fill="#EFA262" />
      <path d="M138 43 L150 55 L171 31" fill="none" stroke="#2B1C33" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  // Una pelota que rebota: lo que no se puede dejar de mirar
  entertainment: (
    <>
      <path d="M8 132 Q32 30 58 132 Q84 56 110 132 Q122 104 134 92" fill="none" stroke="#2B1C33" strokeWidth="5" strokeDasharray="2 12" strokeLinecap="round" />
      <ellipse cx="58" cy="140" rx="15" ry="4" fill="#A85B20" />
      <ellipse cx="110" cy="140" rx="15" ry="4" fill="#A85B20" />
      <g transform="rotate(24 154 62)">
        <circle cx="154" cy="62" r="37" fill="#FBF7EE" />
        <path d="M154 25 A37 37 0 0 0 154 99 Q122 62 154 25Z" fill="#1B4532" />
        <path d="M154 25 Q186 62 154 99 A37 37 0 0 0 154 25Z" fill="#463351" />
        <circle cx="154" cy="27" r="6" fill="#C7AAEA" />
      </g>
    </>
  ),
  // Dos voces: alguien que cuenta y alguien que responde
  storytelling: (
    <>
      <path d="M30 18 H122 A20 20 0 0 1 142 38 V68 A20 20 0 0 1 122 88 H56 L30 108 V88 A20 20 0 0 1 10 68 V38 A20 20 0 0 1 30 18Z" fill="#463351" />
      <path d="M36 42 H112 M36 62 H88" stroke="#C7AAEA" strokeWidth="7" strokeLinecap="round" />
      <path d="M116 74 H172 A18 18 0 0 1 190 92 V112 A18 18 0 0 1 172 130 V148 L150 130 H116 A18 18 0 0 1 98 112 V92 A18 18 0 0 1 116 74Z" fill="#FBF7EE" />
      <circle cx="126" cy="102" r="5.5" fill="#2B1C33" />
      <circle cx="144" cy="102" r="5.5" fill="#2B1C33" />
      <circle cx="162" cy="102" r="5.5" fill="#2B1C33" />
    </>
  ),
  // Etiqueta de precio
  conversion: (
    <g transform="rotate(-12 100 80)">
      <path d="M64 26 H164 A14 14 0 0 1 178 40 V116 A14 14 0 0 1 164 130 H64 L22 88 A14 14 0 0 1 22 68Z" fill="#2B1C33" />
      <circle cx="56" cy="78" r="10" fill="#CBD970" />
      <path d="M56 78 Q28 54 34 14" fill="none" stroke="#6F577C" strokeWidth="4" strokeLinecap="round" />
      <text x="122" y="102" fontSize="66" textAnchor="middle" fill="#FBF7EE" style={{ fontFamily: 'var(--font-display)', fontWeight: 700 }}>$</text>
    </g>
  ),
};

/** El dibujo que identifica a cada base, para usar sobre su color. */
export function PillarMark({ pillar, className }: { pillar: ContentPillarType; className?: string }) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      {MARKS[pillar]}
    </svg>
  );
}
