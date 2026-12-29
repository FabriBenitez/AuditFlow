'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
import { CopyButton } from '@/components/ui/CopyButton';
import { AuditFinding, NOT_VERIFIED, ProfileFact, StrategyAuditReport } from '@/types/strategyAudit';

const PLATFORM_LABEL = { instagram: 'Instagram', tiktok: 'TikTok' } as const;

/** Resalta cada NO_VERIFICADO para que nadie lo lea como un dato. */
function Checked({ children }: { children: string }) {
  const parts = children.split(NOT_VERIFIED);
  return (
    <>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span className="rounded bg-cream-300 px-1 text-[0.85em] font-semibold text-plum-800">{NOT_VERIFIED}</span>
          )}
          {part}
        </React.Fragment>
      ))}
    </>
  );
}

const SECTIONS = ['Resumen ejecutivo', 'Tu perfil', 'Mapa de competencia', 'Benchmarks recomendados', 'Próximos 3 cambios'];

function Section({ number, children }: { number: number; children: React.ReactNode }) {
  return (
    <section id={`auditoria-${number}`} className="space-y-5 border-t border-plum-900/15 pt-8 first:border-0 first:pt-0">
      <h2 className="text-[26px] font-bold leading-tight tracking-[-0.02em] lg:text-[30px]">
        {number}. {SECTIONS[number - 1]}
      </h2>
      {children}
    </section>
  );
}

function Findings({ title, items, facts }: { title: string; items: AuditFinding[]; facts: ProfileFact[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-xl font-bold">{title}</h3>
      {items.length === 0 && <p className="text-[15px] text-plum-700">No hay datos suficientes para señalar ninguna.</p>}
      {items.map((item, i) => {
        const evidence = facts.filter((f) => item.factIds.includes(f.id));
        return (
          <div key={i} className="panel space-y-3 p-5 text-[15px]">
            <p className="text-[17px] font-semibold leading-snug"><Checked>{item.title}</Checked></p>
            {evidence.length > 0 ? (
              <div>
                <span className="text-sm font-semibold text-fir-700">Hechos</span>
                <ul className="text-plum-700 list-disc pl-4 break-words">
                  {evidence.map((f) => (
                    <li key={f.id}>
                      {f.label}: <Checked>{f.value.length > 220 ? `${f.value.slice(0, 220)}…` : f.value}</Checked>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="font-semibold text-plum-700">Sin un dato que lo respalde: tomalo solo como hipótesis.</p>
            )}
            {item.hypothesis && (
              <div>
                <span className="text-sm font-semibold text-plum-600">Hipótesis</span>
                <p className="text-plum-700"><Checked>{item.hypothesis}</Checked></p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function StrategyAuditReportView({ report }: { report: StrategyAuditReport }) {
  const { profile, competitors, searchCriteria, benchmarks, reviewed } = report;

  return (
    <div className="grid items-start gap-8 border-t border-plum-900/15 pt-8 lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-12">
      <nav aria-label="Secciones de la auditoría" className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 sm:mx-0 sm:px-0 lg:sticky lg:top-24 lg:flex-col lg:gap-1">
        {SECTIONS.map((title, i) => (
          <a key={title} href={`#auditoria-${i + 1}`} className="flex min-h-[44px] shrink-0 items-center font-semibold text-plum-700 underline-offset-4 hover:text-plum-900 hover:underline">
            {title}
          </a>
        ))}
      </nav>

      <div className="min-w-0 space-y-9">
        {report.notices.length > 0 && (
          <ul className="notice list-disc space-y-1 pl-8">
            {report.notices.map((n, i) => (
              <li key={i}>{n}</li>
            ))}
          </ul>
        )}

        {report.nextChanges[0] && (
          <section className="rounded-[28px] bg-plum-900 p-6 text-cream-50 lg:p-8">
            <h2 className="font-sans text-[15px] font-semibold text-plum-200">Empezá por acá</h2>
            <p className="mt-2 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] lg:text-[32px]">{report.nextChanges[0].title}</p>
            <p className="mt-2 max-w-[60ch] text-lg text-plum-100"><Checked>{report.nextChanges[0].action}</Checked></p>
            {report.nextChanges.length > 1 && (
              <a href="#auditoria-5" className="btn-cream btn-press mt-5">Ver los {report.nextChanges.length} cambios</a>
            )}
          </section>
        )}

        <Section number={1}>
          <div className="max-w-[70ch] space-y-3 text-lg leading-relaxed">
            {report.executiveSummary.map((line, i) => (
              <p key={i}><Checked>{line}</Checked></p>
            ))}
          </div>
        </Section>

        <Section number={2}>
          <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[15px]">
            {[
              ['Nicho', profile.niche],
              ['Cliente ideal (hipótesis)', profile.icp],
              ['Ángulo de contenido (hipótesis)', profile.contentAngle]
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-bold text-plum-900">{label}</dt>
                <dd className="text-plum-700 mt-1"><Checked>{value || NOT_VERIFIED}</Checked></dd>
              </div>
            ))}
          </dl>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Findings title="Fortalezas" items={profile.strengths} facts={profile.facts} />
            <Findings title="Debilidades" items={profile.weaknesses} facts={profile.facts} />
          </div>

          <p className="text-[15px] text-plum-700">
            <span className="font-bold text-plum-900">Exclusiones activas: </span>
            {profile.activeExclusions.length > 0 ? profile.activeExclusions.join(', ') : 'ninguna'}
          </p>

          <details className="text-sm">
            <summary className="cursor-pointer py-2 font-semibold text-fir-700">Ver todos los datos que usamos</summary>
            <dl className="mt-2 divide-y divide-plum-900/10">
              {profile.facts.map((f) => (
                <div key={f.id} className="py-2 sm:grid sm:grid-cols-3 sm:gap-3">
                  <dt className="font-semibold text-plum-900">{f.label}</dt>
                  <dd className="sm:col-span-2 text-plum-700 break-words">
                    <Checked>{f.value}</Checked>
                    {f.source === 'declared' && <span className="text-sm"> (lo contaste vos)</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </Section>

        <Section number={3}>
          {competitors.length === 0 ? (
            <p className="text-[15px] text-plum-700">No encontramos referentes directos con datos reales.</p>
          ) : (
            <table className="block w-full text-[15px] md:table">
              <thead className="hidden md:table-header-group">
                <tr className="text-left text-plum-900 border-b-2 border-plum-900/20">
                  {['Referente', 'Por qué compite', 'Patrón de gancho', 'Brecha aprovechable'].map((h) => (
                    <th key={h} scope="col" className="py-2 pr-4 font-bold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {competitors.map((c) => (
                  <tr key={`${c.platform}:${c.handle}`} className="block md:table-row border-b border-plum-900/15 last:border-0 py-3 md:py-0 align-top">
                    <td className="block md:table-cell md:w-1/5 md:py-3 pr-4">
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="link break-all">
                        @{c.handle}
                      </a>
                      <span className="block text-sm text-plum-700">
                        {PLATFORM_LABEL[c.platform]} · seguidores: <Checked>{c.followers}</Checked>
                      </span>
                      <span className="block text-sm text-plum-700">
                        {c.origin === 'user' ? 'Lo indicaste vos' : 'Lo encontramos buscando'}
                      </span>
                    </td>
                    {[
                      ['Por qué compite', c.whyCompetes],
                      ['Patrón de gancho', c.hookPattern],
                      ['Brecha aprovechable', c.exploitableGap]
                    ].map(([label, value]) => (
                      <td key={label} className="block md:table-cell pt-2 md:py-3 pr-4 text-plum-700">
                        <span className="md:hidden block text-sm font-bold text-plum-900">{label}</span>
                        <Checked>{value || NOT_VERIFIED}</Checked>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Section>

        <Section number={4}>
          <p className="text-[15px] text-plum-700">
            Revisamos {reviewed.total} videos y descartamos {reviewed.discarded} por no compartir tu nicho y audiencia o por tus exclusiones.
          </p>

          <details className="panel-soft p-4 text-[15px]">
            <summary className="cursor-pointer font-bold text-plum-900">Cómo buscar más referencias así</summary>
            <dl className="mt-3 space-y-2 text-plum-700">
              <div><dt className="inline font-bold">Búsquedas: </dt><dd className="inline">{searchCriteria.queries.join(' · ')}</dd></div>
              {searchCriteria.tags.length > 0 && (
                <div><dt className="inline font-bold">Hashtags: </dt><dd className="inline break-words">{searchCriteria.tags.map((t) => `#${t}`).join(' ')}</dd></div>
              )}
              <div><dt className="inline font-bold">Duración: </dt><dd className="inline"><Checked>{searchCriteria.duration || NOT_VERIFIED}</Checked></dd></div>
              <div>
                <dt className="font-bold">Señales de retención (la retención real no es pública):</dt>
                <dd>
                  <ul className="list-disc pl-5">
                    {searchCriteria.retentionSignals.map((s, i) => <li key={i}><Checked>{s}</Checked></li>)}
                  </ul>
                </dd>
              </div>
            </dl>
          </details>

          {benchmarks.length === 0 && (
            <p className="text-[15px] text-plum-700">
              Ningún video pasó el filtro. Probá con un nicho más preciso o sumá competidores.
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {benchmarks.map((b) => (
              <article key={b.id} className="panel flex flex-col space-y-3 p-5 text-[15px]">
                <div>
                  <h3 className="break-words text-[17px] font-semibold leading-snug">{b.title}</h3>
                  <p className="text-sm text-plum-700 mt-1">@{b.creator} · {PLATFORM_LABEL[b.platform]} · publicado: <Checked>{b.publishedAt}</Checked></p>
                  <p className="text-sm text-plum-700 mt-1">
                    <Checked>{`Vistas: ${b.views} · Likes: ${b.likes} · Seguidores: ${b.followers} · Duración: ${b.duration}`}</Checked>
                  </p>
                </div>
                <div>
                  <span className="text-sm font-bold text-plum-900">Por qué encaja con vos</span>
                  <p className="text-plum-700"><Checked>{b.fitReason || NOT_VERIFIED}</Checked></p>
                  {b.analogy ? (
                    <p className="text-plum-800 mt-1">No es de tu nicho. Va por analogía: <Checked>{b.analogy}</Checked></p>
                  ) : (
                    <p className="text-sm text-plum-700 mt-1">Comparte: {b.sharedWith.join(', ')}</p>
                  )}
                </div>
                <div>
                  <span className="text-sm font-bold text-plum-900">Qué adaptar (sin copiar literal)</span>
                  <p className="text-plum-700"><Checked>{b.adapt || NOT_VERIFIED}</Checked></p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 mt-auto">
                  <span className="tag bg-fir-100 text-fir-800">Encontrado en vivo</span>
                  <a href={b.url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-[44px] items-center gap-1.5">
                    Ver video <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Section>

        <Section number={5}>
          <ol className="space-y-4">
            {report.nextChanges.map((c, i) => (
              <li key={i} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-plum-100 font-semibold text-plum-800">{i + 1}</span>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <h3 className="text-xl font-bold leading-snug"><Checked>{c.title}</Checked></h3>
                  <p className="text-plum-900"><Checked>{c.action}</Checked></p>
                  {c.why && <p className="text-plum-700">Por qué: <Checked>{c.why}</Checked></p>}
                  {c.readyToUse && (
                    <div className="flex flex-col items-start justify-between gap-3 rounded-xl bg-fir-100 p-4 sm:flex-row">
                      <p className="text-plum-900 whitespace-pre-line break-words min-w-0"><Checked>{c.readyToUse}</Checked></p>
                      <CopyButton text={c.readyToUse} />
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Section>
      </div>
    </div>
  );
}
