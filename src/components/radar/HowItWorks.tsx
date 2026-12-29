import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { Photo } from '@/components/ui/Photo';
import { Reel } from '@/components/ui/Reel';
import { AppTab } from '@/lib/features';
import { EXAMPLE_REELS, TRADE_PHOTOS, unsplash } from '@/lib/photos';
import { weekFor } from '@/lib/weekPlan';

const WEEK = weekFor('sales');

const AUDIT_BARS = [
  { label: 'Ritmo de cortes', width: '84%', tone: 'bg-yerba-300' },
  { label: 'Audio', width: '72%', tone: 'bg-lilac-300' },
  { label: 'Luz y encuadre', width: '90%', tone: 'bg-cream-100' },
  { label: 'Llamado a la acción', width: '46%', tone: 'bg-apricot-400' },
];

function Tile({ title, text, action, className, children }: { title: string; text: string; action?: React.ReactNode; className: string; children: React.ReactNode }) {
  return (
    <li className={`flex flex-col overflow-hidden rounded-[28px] ${className}`}>
      <div aria-hidden="true" className="relative h-[250px] lg:h-[270px]">{children}</div>
      <div className="flex flex-1 items-end justify-between gap-4 p-6 lg:p-7">
        <div>
          <h3 className="text-2xl font-bold leading-tight tracking-[-0.02em]">{title}</h3>
          <p className="mt-1.5 opacity-85">{text}</p>
        </div>
        {action}
      </div>
    </li>
  );
}

/** Las tres herramientas, cada una con un recorte de cómo se ve por dentro. */
export function HowItWorks({ onNavigate }: { onNavigate: (tab: AppTab) => void }) {
  const go = (tab: AppTab, label: string, tone: string) => (
    <NavLink tab={tab} onNavigate={onNavigate} aria-label={label} className={`btn-press flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}>
      <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
    </NavLink>
  );

  return (
    <section className="wrap pt-14 lg:pt-20" aria-labelledby="como-funciona">
      <h2 id="como-funciona" className="mx-auto max-w-[18ch] text-center text-[34px] font-bold leading-[1.05] tracking-[-0.03em] lg:text-[48px]">
        De no saber qué subir a tener la semana resuelta
      </h2>
      <ul className="mt-8 grid gap-4 lg:mt-12 lg:grid-cols-3">
        <Tile className="bg-cream-100" title="Encontrá qué funciona" text="Videos reales de tu rubro, ordenados por base.">
          <div className="absolute inset-x-0 top-12 flex justify-center">
            <Reel reel={EXAMPLE_REELS[4]} className="w-[132px] translate-x-6 translate-y-5 -rotate-6" />
            <Reel reel={EXAMPLE_REELS[0]} className="z-10 w-[148px] shadow-lift" />
            <Reel reel={EXAMPLE_REELS[8]} className="w-[132px] -translate-x-6 translate-y-5 rotate-6" />
          </div>
          <span className="tag absolute left-1/2 top-7 z-20 -translate-x-1/2 whitespace-nowrap bg-white text-[14px] text-fir-800 shadow-lift">Cuenta como la tuya</span>
        </Tile>

        <Tile
          className="bg-lilac-200"
          title="Planificá la semana"
          text="Cuatro videos con su guion, listos para grabar."
          action={go('studio', 'Ir a Plan de contenido', 'bg-plum-900 text-cream-50 hover:bg-plum-700')}
        >
          <div className="absolute inset-x-5 bottom-0 top-8 rounded-t-3xl bg-white p-4 shadow-lift">
            <div className="grid h-full grid-cols-4 gap-2">
              {WEEK.map(({ day, pillar }) => (
                <div key={day} className="flex min-w-0 flex-col">
                  <span className="mb-2 text-sm font-semibold text-plum-600">{day.slice(0, 3)}</span>
                  <span className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-plum-200">
                    <Photo src={unsplash(TRADE_PHOTOS[pillar], 300)} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Tile>

        <Tile
          className="on-plum bg-fir-700 text-cream-50"
          title="Auditá antes de copiar"
          text="Qué sostiene un video y qué le falta a tu perfil."
          action={go('audit', 'Ir a Auditoría', 'bg-cream-100 text-plum-900 hover:bg-white')}
        >
          <div className="absolute inset-x-5 bottom-0 top-8 flex gap-4 rounded-t-3xl bg-fir-900 p-4">
            <span className="relative w-[104px] shrink-0 overflow-hidden rounded-xl bg-fir-800">
              <Photo src={unsplash(EXAMPLE_REELS[7].photo, 300)} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-4">
              {AUDIT_BARS.map((bar) => (
                <div key={bar.label}>
                  <p className="truncate text-sm">{bar.label}</p>
                  <div className="mt-1.5 h-2 rounded-full bg-fir-700">
                    <div className={`h-full rounded-full ${bar.tone}`} style={{ width: bar.width }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Tile>
      </ul>
    </section>
  );
}
