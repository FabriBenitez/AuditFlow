'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { readAccount } from '@/lib/remembered';
import { StrategyAuditInput } from '@/types/strategyAudit';

const REGIONS = [
  ['', 'Sin definir'],
  ['AR', 'Argentina'],
  ['BO', 'Bolivia'],
  ['BR', 'Brasil'],
  ['CL', 'Chile'],
  ['CO', 'Colombia'],
  ['EC', 'Ecuador'],
  ['ES', 'España'],
  ['US', 'Estados Unidos'],
  ['MX', 'México'],
  ['PY', 'Paraguay'],
  ['PE', 'Perú'],
  ['UY', 'Uruguay'],
  ['VE', 'Venezuela']
];

const LANGUAGES = [
  ['es', 'Español'],
  ['pt', 'Portugués'],
  ['en', 'Inglés']
];

const FIELD = 'field';

const splitItems = (text: string): string[] =>
  text.split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="hint">{hint}</span>}
    </label>
  );
}

interface StrategyAuditFormProps {
  isLoading: boolean;
  error: string | null;
  onSubmit: (input: StrategyAuditInput) => void;
}

export function StrategyAuditForm({ isLoading, error, onSubmit }: StrategyAuditFormProps) {
  const [igUsername, setIgUsername] = useState('');
  const [ttUsername, setTtUsername] = useState('');
  const [description, setDescription] = useState('');
  const [niche, setNiche] = useState('');
  const [region, setRegion] = useState('');
  const [language, setLanguage] = useState('es');
  const [competitors, setCompetitors] = useState('');
  const [exclusions, setExclusions] = useState('');

  // Arranca con lo que ya sabemos: la cuenta usada al buscar y el país del navegador.
  useEffect(() => {
    const account = readAccount();
    if (account?.platform === 'instagram') setIgUsername(account.handle);
    if (account?.platform === 'tiktok') setTtUsername(account.handle);
    const country = navigator.language.split('-')[1]?.toUpperCase();
    if (country && REGIONS.some(([code]) => code === country)) setRegion(country);
  }, []);
  const nameOf = (options: string[][], code: string) => options.find(([c]) => c === code)?.[1];

  const igInputRef = useRef<HTMLInputElement>(null);
  const [showMissing, setShowMissing] = useState(false);

  const canSubmit = Boolean(igUsername.trim() || ttUsername.trim() || description.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (!canSubmit) {
      setShowMissing(true);
      igInputRef.current?.focus();
      return;
    }
    onSubmit({
      igUsername: igUsername.trim(),
      ttUsername: ttUsername.trim(),
      description: description.trim(),
      niche: niche.trim(),
      region,
      language,
      competitors: splitItems(competitors),
      exclusions: splitItems(exclusions)
    });
  };

  return (
    <form onSubmit={handleSubmit} className="panel space-y-6 p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Instagram">
          <input
            ref={igInputRef}
            className={FIELD}
            name="instagram"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={showMissing && !canSubmit}
            aria-describedby={showMissing && !canSubmit ? 'auditoria-falta' : undefined}
            value={igUsername}
            onChange={(e) => setIgUsername(e.target.value)}
            placeholder="@tuusuario"
            autoCapitalize="none"
            autoCorrect="off"
          />
        </Field>
        <Field label="TikTok">
          <input
            className={FIELD}
            name="tiktok"
            autoComplete="off"
            spellCheck={false}
            value={ttUsername}
            onChange={(e) => setTtUsername(e.target.value)}
            placeholder="@tuusuario"
            autoCapitalize="none"
            autoCorrect="off"
          />
        </Field>
      </div>

      {showMissing && !canSubmit && (
        <p id="auditoria-falta" role="alert" className="field-error !mt-2">Escribí tu usuario de Instagram o de TikTok, o contanos de tu negocio acá abajo.</p>
      )}

      <Field
        label="Tu negocio (opcional)"
        hint="Qué vendés, a quién, con qué tono y qué querés lograr. Si no tenés cuenta, alcanza con esto."
      >
        <textarea
          className={`${FIELD} min-h-[88px]`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={3000}
        />
      </Field>

      <details className="group border-t border-plum-900/10 pt-4">
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
          <span>
            <span className="block font-semibold">Afinar la auditoría (opcional)</span>
            <span className="block text-[15px] text-plum-600">{[region && nameOf(REGIONS, region), nameOf(LANGUAGES, language)?.toLowerCase()].filter(Boolean).join(', ')}. Podés cambiarlo y sumar nicho, competidores o temas que no querés ver.</span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180" />
        </summary>
        <div className="space-y-6 pt-5">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Nicho">
              <input
                className={FIELD}
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="Velas artesanales"
                maxLength={200}
              />
            </Field>
            <Field label="País">
              <select className={FIELD} value={region} onChange={(e) => setRegion(e.target.value)}>
                {REGIONS.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </Field>
            <Field label="Idioma">
              <select className={FIELD} value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Competidores" hint="Hasta 5, separados por coma. Usuario o link.">
              <textarea
                className={`${FIELD} min-h-[72px]`}
                value={competitors}
                onChange={(e) => setCompetitors(e.target.value)}
                placeholder="@competidor1, tiktok.com/@competidor2"
                autoCapitalize="none"
              />
            </Field>
            <Field label="Exclusiones" hint="Temas, formatos o juegos que no querés ver, separados por coma.">
              <textarea
                className={`${FIELD} min-h-[72px]`}
                value={exclusions}
                onChange={(e) => setExclusions(e.target.value)}
                placeholder="Minecraft, bailes, política"
              />
            </Field>
          </div>
        </div>
      </details>

      {error && <p role="alert" className="notice-error">{error}</p>}

      <button type="submit" disabled={isLoading} className="btn-accent w-full sm:w-auto">
        {isLoading ? 'Auditando, puede tardar hasta un minuto…' : 'Auditar mi perfil'}
        {!isLoading && <ArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}
