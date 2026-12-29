import React from 'react';

/** Franja ciruela que abre cada pantalla, con esquinas redondeadas y el menú flotando encima. */
export function PlumStage({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`on-plum relative overflow-hidden bg-plum-900 text-cream-100 max-md:rounded-b-[28px] md:mx-2 md:mt-2 md:rounded-[32px] ${className}`}>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,theme(colors.plum.700),transparent)]" />
      <div className="relative">{children}</div>
    </section>
  );
}

export function PageBand({
  title,
  lead,
  children,
  overlap = false,
}: {
  title: string;
  lead?: string;
  children?: React.ReactNode;
  /** Deja lugar para una tarjeta que se monta sobre el borde inferior. */
  overlap?: boolean;
}) {
  return (
    <PlumStage>
      <div className={`wrap flex flex-col items-center gap-6 pt-20 text-center md:pt-32 ${overlap ? 'pb-28 lg:pb-32' : 'pb-9 lg:pb-12'}`}>
        <div>
          <h1 className="mx-auto max-w-[20ch] break-words text-[36px] font-bold leading-[1.03] tracking-[-0.03em] lg:text-[56px]">{title}</h1>
          {lead && <p className="mx-auto mt-4 max-w-[56ch] text-plum-200 lg:text-lg">{lead}</p>}
        </div>
        {children}
      </div>
    </PlumStage>
  );
}

/** Selector de modo dentro de una franja ciruela. */
export function BandTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: { id: T; label: string; /** Para celular */ short?: string; icon?: React.ComponentType<{ className?: string }> }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full gap-1 rounded-full bg-plum-950/70 p-1.5 max-sm:w-full">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={value === t.id}
          onClick={() => onChange(t.id)}
          className={`flex min-h-[46px] items-center justify-center gap-2 rounded-full px-3 text-[15px] max-sm:min-w-0 max-sm:flex-1 sm:px-5 font-semibold transition-colors ${
            value === t.id ? 'bg-cream-100 text-plum-900' : 'text-plum-200 hover:bg-plum-800 hover:text-cream-50'
          }`}
        >
          {t.icon && <t.icon className="h-[18px] w-[18px] shrink-0 max-sm:hidden" />}
          {t.short ? (
            <>
              <span className="max-sm:hidden">{t.label}</span>
              <span className="sm:hidden">{t.short}</span>
            </>
          ) : (
            t.label
          )}
        </button>
      ))}
    </div>
  );
}
