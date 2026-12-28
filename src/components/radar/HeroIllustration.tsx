import React from 'react';

/** Un mate, visto de frente, con la luz desde la izquierda. Centro del recipiente en (0, 0). */
export function Mate({ body, shade, light, metal = '#D4C09A', metalDark = '#A98F61' }: { body: string; shade: string; light: string; metal?: string; metalDark?: string }) {
  return (
    <g>
      {/* Bombilla */}
      <path d="M14 -40 L38 -104 Q41 -112 50 -112 L60 -112" fill="none" stroke={metalDark} strokeWidth="8" strokeLinecap="round" />
      <path d="M13 -41 L37 -105 Q40 -113 49 -113 L58 -113" fill="none" stroke={metal} strokeWidth="4.5" strokeLinecap="round" />
      {/* Yerba */}
      <ellipse cx="0" cy="-41" rx="35" ry="10" fill="#306B50" />
      <path d="M-33 -43 Q-16 -58 6 -48 Q22 -44 33 -41 Q20 -33 0 -32 Q-22 -33 -33 -43Z" fill="#79A58D" />
      {/* Cuerpo */}
      <path d="M-36 -40 C-56 -14 -54 34 -30 48 C-14 56 14 56 30 48 C54 34 56 -14 36 -40 C22 -30 -22 -30 -36 -40Z" fill={body} />
      <path d="M36 -40 C56 -14 54 34 30 48 C20 53 8 54 0 54 C26 40 34 0 22 -33 C28 -35 33 -37 36 -40Z" fill={shade} />
      <path d="M-38 -16 C-45 4 -42 24 -33 35" fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" />
      {/* Virola */}
      <path d="M-37 -44 C-22 -32 22 -32 37 -44 L36 -34 C22 -23 -22 -23 -36 -34Z" fill={metal} />
      <path d="M12 -34 C22 -36 31 -39 37 -44 L36 -34 C29 -29 20 -26 12 -25Z" fill={metalDark} />
    </g>
  );
}

function Frame({ label, offset, tilt, children }: { label: string; offset: string; tilt: string; children: React.ReactNode }) {
  return (
    <figure className={`min-w-0 flex-1 ${offset}`}>
      <div className="overflow-hidden rounded-[18px] shadow-[0_24px_40px_-18px_rgb(0_0_0/0.65)]">
        <svg viewBox="0 0 180 320" className="block w-full" aria-hidden="true">
          {children}
        </svg>
      </div>
      <figcaption className="relative -mt-3.5 flex justify-center">
        <span className={`sticker bg-cream-50 max-sm:px-1.5 max-sm:text-xs xl:text-[15px] ${tilt}`}>{label}</span>
      </figcaption>
    </figure>
  );
}

const TXT = { fontFamily: 'var(--font-display)', fontWeight: 700 } as const;

/** El mismo producto contado de cuatro maneras: una por cada base de contenido. */
export function HeroIllustration() {
  return (
    <div role="img" aria-label="El mismo mate en cuatro videos distintos: Educación, Entretenimiento, Narración y Ventas" className="flex gap-3 xl:gap-4">
      <Frame label="Educación" offset="mt-10" tilt="-rotate-3">
        <rect width="180" height="320" fill="#255A42" />
        <path d="M0 236 H180 V320 H0Z" fill="#1B4532" />
        <text x="16" y="42" fontSize="23" fill="#FBF7EE" style={TXT}>
          <tspan x="16">3 errores al</tspan>
          <tspan x="16" dy="25">cebar mate</tspan>
        </text>
        <ellipse cx="96" cy="248" rx="52" ry="9" fill="#0D251A" />
        <g transform="translate(84 194)">
          <Mate body="#EEE2CB" shade="#D4C09A" light="#FFFFFF" metal="#FBF7EE" metalDark="#BCA478" />
        </g>
        <path d="M26 128 L58 150" stroke="#EFA262" strokeWidth="2.5" />
        <circle cx="60" cy="151" r="4.5" fill="#EFA262" />
        <circle cx="26" cy="118" r="14" fill="#EFA262" />
        <text x="26" y="123.5" fontSize="16" textAnchor="middle" fill="#2B1C33" style={TXT}>1</text>
        <path d="M150 178 L130 188" stroke="#EFA262" strokeWidth="2.5" />
        <circle cx="128" cy="189" r="4.5" fill="#EFA262" />
        <circle cx="158" cy="172" r="14" fill="#EFA262" />
        <text x="158" y="177.5" fontSize="16" textAnchor="middle" fill="#2B1C33" style={TXT}>2</text>
        <path d="M34 274 L62 236" stroke="#EFA262" strokeWidth="2.5" />
        <circle cx="64" cy="234" r="4.5" fill="#EFA262" />
        <circle cx="30" cy="282" r="14" fill="#EFA262" />
        <text x="30" y="287.5" fontSize="16" textAnchor="middle" fill="#2B1C33" style={TXT}>3</text>
      </Frame>

      <Frame label="Entretenimiento" offset="mt-0" tilt="rotate-2">
        <rect width="180" height="320" fill="#EFA262" />
        <path d="M0 0 H180 V90 L0 190Z" fill="#F4BE8C" />
        <path d="M0 262 H180 V320 H0Z" fill="#D9823F" />
        <text x="16" y="44" fontSize="27" fill="#2B1C33" style={TXT}>
          <tspan x="16">¿Aguanta</tspan>
          <tspan x="16" dy="28">la caída?</tspan>
        </text>
        <g stroke="#FBF7EE" strokeWidth="4" strokeLinecap="round">
          <path d="M40 106 V134" />
          <path d="M24 118 V152" />
          <path d="M150 104 V140" />
        </g>
        <ellipse cx="92" cy="284" rx="40" ry="7" fill="#A85B20" />
        <g className="mate-cae">
          <g transform="translate(84 212) rotate(-28) scale(0.84)">
            <Mate body="#463351" shade="#2B1C33" light="#8C7499" />
          </g>
        </g>
        <g fill="#306B50" className="mate-yerba">
          <circle cx="36" cy="188" r="5" />
          <circle cx="24" cy="208" r="3.5" />
          <circle cx="50" cy="168" r="3.5" />
          <circle cx="20" cy="178" r="2.5" />
        </g>
      </Frame>

      <Frame label="Narración" offset="mt-16" tilt="-rotate-2">
        <defs>
          <linearGradient id="amanecer" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F4BE8C" />
            <stop offset="1" stopColor="#FBE4CF" />
          </linearGradient>
        </defs>
        <rect width="180" height="320" fill="#C7AAEA" />
        <rect x="26" y="92" width="128" height="140" rx="4" fill="url(#amanecer)" />
        <circle cx="116" cy="176" r="24" fill="#FBF7EE" />
        <path d="M26 204 Q60 176 92 198 T154 186 V232 H26Z" fill="#A883D3" />
        <path d="M26 92 H154 V232 H26Z M90 92 V232 M26 156 H154" fill="none" stroke="#463351" strokeWidth="6" />
        <path d="M0 250 H180 V320 H0Z" fill="#463351" />
        <path d="M0 250 H180 V257 H0Z" fill="#6F577C" />
        <text x="16" y="38" fontSize="21" fill="#2B1C33" style={TXT}>
          <tspan x="16">Arranqué en</tspan>
          <tspan x="16" dy="24">esta cocina</tspan>
        </text>
        <ellipse cx="70" cy="274" rx="44" ry="7" fill="#2B1C33" />
        <g transform="translate(60 226) scale(0.86)">
          <Mate body="#255A42" shade="#143526" light="#79A58D" />
        </g>
      </Frame>

      <Frame label="Ventas" offset="mt-6" tilt="rotate-3">
        <rect width="180" height="320" fill="#CBD970" />
        <circle cx="90" cy="178" r="78" fill="#EFF3CF" />
        <text x="16" y="44" fontSize="27" fill="#2B1C33" style={TXT}>
          <tspan x="16">Quedan 12</tspan>
        </text>
        <ellipse cx="88" cy="238" rx="48" ry="8" fill="#A9B94A" />
        <g transform="translate(80 184)">
          <Mate body="#594365" shade="#382642" light="#B29EBD" />
        </g>
        <path d="M112 156 Q132 160 138 172" fill="none" stroke="#2B1C33" strokeWidth="2" />
        <g transform="translate(138 192) rotate(10)">
          <path d="M-20 -12 L0 -26 L20 -12 V26 H-20Z" fill="#EEE2CB" stroke="#2B1C33" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="0" cy="-13" r="3.5" fill="#2B1C33" />
          <text x="0" y="15" fontSize="24" textAnchor="middle" fill="#2B1C33" style={TXT}>$</text>
        </g>
        <rect x="16" y="264" width="148" height="38" rx="19" fill="#2B1C33" />
        <text x="90" y="288.5" fontSize="16" textAnchor="middle" fill="#FBF7EE" style={TXT}>Comentá MATE</text>
      </Frame>
    </div>
  );
}
