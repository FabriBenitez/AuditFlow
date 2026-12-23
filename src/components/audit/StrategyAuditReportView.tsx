'use client';

import React, { useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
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
            <span className="px-1 rounded bg-[#FFF3D6] text-[#7A4B00] text-[0.85em] font-semibold">{NOT_VERIFIED}</span>
          )}
          {part}
        </React.Fragment>
      ))}
    </>
  );
}

function Section({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <section className="soft-card p-5 sm:p-6 space-y-4">
      <h3 className="text-lg font-bold text-[#181826]">
        {number}. {title}
      </h3>
      {children}
    </section>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="btn-press shrink-0 px-3 py-2 rounded-lg bg-white border border-[#EFE6DA] text-xs font-bold text-[#181826] flex items-center gap-1.5"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  );
}

function Findings({ title, items, facts }: { title: string; items: AuditFinding[]; facts: ProfileFact[] }) {
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-bold text-[#181826]">{title}</h4>
      {items.length === 0 && <p className="text-sm text-[#4B4B60]">No hay datos suficientes para señalar ninguna.</p>}
      {items.map((item, i) => {
        const evidence = facts.filter((f) => item.factIds.includes(f.id));
        return (
          <div key={i} className="rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-4 space-y-2 text-sm">
            <p className="font-bold text-[#181826]"><Checked>{item.title}</Checked></p>
            {evidence.length > 0 ? (
              <div>
                <span className="text-xs font-bold text-[#1F7A4D]">Hechos</span>
                <ul className="text-[#4B4B60] list-disc pl-4 break-words">
                  {evidence.map((f) => (
                    <li key={f.id}>
                      {f.label}: <Checked>{f.value.length > 220 ? `${f.value.slice(0, 220)}…` : f.value}</Checked>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="text-xs font-semibold text-[#7A4B00]">Sin un dato que lo respalde: tomalo solo como hipótesis.</p>
            )}
            {item.hypothesis && (
              <div>
                <span className="text-xs font-bold text-[#6C47FF]">Hipótesis</span>
                <p className="text-[#4B4B60]"><Checked>{item.hypothesis}</Checked></p>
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
    <div className="space-y-5">
      {report.notices.length > 0 && (
        <ul className="rounded-2xl border-2 border-[#F3DDA8] bg-[#FFF9EA] p-4 text-sm text-[#7A4B00] space-y-1 list-disc pl-8">
          {report.notices.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}

      <Section number={1} title="Resumen ejecutivo">
        <div className="space-y-2 text-[15px] text-[#181826] leading-relaxed">
          {report.executiveSummary.map((line, i) => (
            <p key={i}><Checked>{line}</Checked></p>
          ))}
        </div>
      </Section>

      <Section number={2} title="Tu perfil">
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          {[
            ['Nicho', profile.niche],
            ['Cliente ideal (hipótesis)', profile.icp],
            ['Ángulo de contenido (hipótesis)', profile.contentAngle]
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="font-bold text-[#181826]">{label}</dt>
              <dd className="text-[#4B4B60] mt-1"><Checked>{value || NOT_VERIFIED}</Checked></dd>
            </div>
          ))}
        </dl>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Findings title="Fortalezas" items={profile.strengths} facts={profile.facts} />
          <Findings title="Debilidades" items={profile.weaknesses} facts={profile.facts} />
        </div>

        <p className="text-sm text-[#4B4B60]">
          <span className="font-bold text-[#181826]">Exclusiones activas: </span>
          {profile.activeExclusions.length > 0 ? profile.activeExclusions.join(', ') : 'ninguna'}
        </p>

        <details className="text-sm">
          <summary className="cursor-pointer font-bold text-[#6C47FF] py-1">Ver todos los datos que usamos</summary>
          <dl className="mt-2 divide-y divide-[#EFE6DA]">
            {profile.facts.map((f) => (
              <div key={f.id} className="py-2 sm:grid sm:grid-cols-3 sm:gap-3">
                <dt className="font-semibold text-[#181826]">{f.label}</dt>
                <dd className="sm:col-span-2 text-[#4B4B60] break-words">
                  <Checked>{f.value}</Checked>
                  {f.source === 'declared' && <span className="text-xs"> (lo contaste vos)</span>}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      </Section>

      <Section number={3} title="Mapa de competencia">
        {competitors.length === 0 ? (
          <p className="text-sm text-[#4B4B60]">No encontramos referentes directos con datos reales.</p>
        ) : (
          <table className="w-full text-sm block md:table">
            <thead className="hidden md:table-header-group">
              <tr className="text-left text-[#181826] border-b-2 border-[#EFE6DA]">
                {['Referente', 'Por qué compite', 'Patrón de gancho', 'Brecha aprovechable'].map((h) => (
                  <th key={h} scope="col" className="py-2 pr-4 font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {competitors.map((c) => (
                <tr key={`${c.platform}:${c.handle}`} className="block md:table-row border-b border-[#EFE6DA] last:border-0 py-3 md:py-0 align-top">
                  <td className="block md:table-cell md:w-1/5 md:py-3 pr-4">
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="font-bold text-[#6C47FF] underline break-all">
                      @{c.handle}
                    </a>
                    <span className="block text-xs text-[#4B4B60]">
                      {PLATFORM_LABEL[c.platform]} · seguidores: <Checked>{c.followers}</Checked>
                    </span>
                    <span className="block text-xs text-[#4B4B60]">
                      {c.origin === 'user' ? 'Lo indicaste vos' : 'Lo encontramos buscando'}
                    </span>
                  </td>
                  {[
                    ['Por qué compite', c.whyCompetes],
                    ['Patrón de gancho', c.hookPattern],
                    ['Brecha aprovechable', c.exploitableGap]
                  ].map(([label, value]) => (
                    <td key={label} className="block md:table-cell pt-2 md:py-3 pr-4 text-[#4B4B60]">
                      <span className="md:hidden block text-xs font-bold text-[#181826]">{label}</span>
                      <Checked>{value || NOT_VERIFIED}</Checked>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>

      <Section number={4} title="Benchmarks recomendados">
        <p className="text-sm text-[#4B4B60]">
          Revisamos {reviewed.total} videos y descartamos {reviewed.discarded} por no compartir tu nicho y audiencia o por tus exclusiones.
        </p>

        <details className="text-sm rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-4">
          <summary className="cursor-pointer font-bold text-[#181826]">Cómo buscar más referencias así</summary>
          <dl className="mt-3 space-y-2 text-[#4B4B60]">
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
          <p className="text-sm text-[#4B4B60]">
            Ningún video pasó el filtro. Probá con un nicho más preciso o sumá competidores.
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {benchmarks.map((b) => (
            <article key={b.id} className="rounded-xl border border-[#EFE6DA] p-4 space-y-3 text-sm flex flex-col">
              <div>
                <h4 className="font-bold text-[#181826] break-words">{b.title}</h4>
                <p className="text-xs text-[#4B4B60] mt-1">@{b.creator} · {PLATFORM_LABEL[b.platform]} · publicado: <Checked>{b.publishedAt}</Checked></p>
                <p className="text-xs text-[#4B4B60] mt-1">
                  <Checked>{`Vistas: ${b.views} · Likes: ${b.likes} · Seguidores: ${b.followers} · Duración: ${b.duration}`}</Checked>
                </p>
              </div>
              <div>
                <span className="text-xs font-bold text-[#181826]">Por qué encaja con vos</span>
                <p className="text-[#4B4B60]"><Checked>{b.fitReason || NOT_VERIFIED}</Checked></p>
                {b.analogy ? (
                  <p className="text-[#7A4B00] mt-1">No es de tu nicho. Va por analogía: <Checked>{b.analogy}</Checked></p>
                ) : (
                  <p className="text-xs text-[#4B4B60] mt-1">Comparte: {b.sharedWith.join(', ')}</p>
                )}
              </div>
              <div>
                <span className="text-xs font-bold text-[#181826]">Qué adaptar (sin copiar literal)</span>
                <p className="text-[#4B4B60]"><Checked>{b.adapt || NOT_VERIFIED}</Checked></p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 mt-auto">
                <span className="text-xs font-bold text-[#1F7A4D] flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Video encontrado en vivo
                </span>
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-[#6C47FF] underline flex items-center gap-1 py-1">
                  Ver video <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section number={5} title="Próximos 3 cambios">
        <ol className="space-y-4">
          {report.nextChanges.map((c, i) => (
            <li key={i} className="flex gap-3 text-sm">
              <span className="shrink-0 w-7 h-7 rounded-full bg-[#6C47FF] text-white font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex-1 min-w-0 space-y-1.5">
                <h4 className="font-bold text-[#181826]"><Checked>{c.title}</Checked></h4>
                <p className="text-[#181826]"><Checked>{c.action}</Checked></p>
                {c.why && <p className="text-[#4B4B60]">Por qué: <Checked>{c.why}</Checked></p>}
                {c.readyToUse && (
                  <div className="rounded-xl border border-[#EFE6DA] bg-[#FFFBF5] p-3 flex items-start justify-between gap-3">
                    <p className="text-[#181826] whitespace-pre-line break-words min-w-0"><Checked>{c.readyToUse}</Checked></p>
                    <CopyButton text={c.readyToUse} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  );
}
