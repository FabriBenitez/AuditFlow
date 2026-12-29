import React from 'react';

/** Franja ciruela que abre cada pantalla y continúa el menú superior. */
export function PageBand({ title, lead, children, below }: { title: string; lead?: string; children?: React.ReactNode; below?: React.ReactNode }) {
  return (
    <section className="on-plum bg-plum-900 text-cream-100">
      <div className={`wrap flex flex-col gap-6 pt-7 lg:flex-row lg:items-end lg:justify-between lg:pt-10 ${below ? 'pb-6' : 'pb-8 lg:pb-10'}`}>
        <div>
          <h1 className="text-[32px] font-bold leading-[1.08] tracking-[-0.02em] lg:text-[42px]">{title}</h1>
          {lead && <p className="mt-2 max-w-[60ch] text-plum-200 lg:text-lg">{lead}</p>}
        </div>
        {children}
      </div>
      {below && <div className="wrap pb-8 lg:pb-10">{below}</div>}
    </section>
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
  tabs: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex shrink-0 gap-1 overflow-x-auto px-4 sm:mx-0 sm:rounded-xl sm:bg-plum-950 sm:p-1">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          aria-pressed={value === t.id}
          onClick={() => onChange(t.id)}
          className={`min-h-[44px] shrink-0 rounded-lg px-4 text-[15px] font-semibold transition-colors ${
            value === t.id ? 'bg-cream-100 text-plum-900' : 'text-plum-200 hover:bg-plum-800 hover:text-cream-50'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
