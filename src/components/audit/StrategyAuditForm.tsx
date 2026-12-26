'use client';

import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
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

  const canSubmit = Boolean(igUsername.trim() || ttUsername.trim() || description.trim());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isLoading) return;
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
            className={FIELD}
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
            value={ttUsername}
            onChange={(e) => setTtUsername(e.target.value)}
            placeholder="@tuusuario"
            autoCapitalize="none"
            autoCorrect="off"
          />
        </Field>
      </div>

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

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Nicho (opcional)">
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
        <Field label="Competidores (opcional)" hint="Hasta 5, separados por coma. Usuario o link.">
          <textarea
            className={`${FIELD} min-h-[72px]`}
            value={competitors}
            onChange={(e) => setCompetitors(e.target.value)}
            placeholder="@competidor1, tiktok.com/@competidor2"
            autoCapitalize="none"
          />
        </Field>
        <Field label="Exclusiones (opcional)" hint="Temas, formatos o juegos que no querés ver, separados por coma.">
          <textarea
            className={`${FIELD} min-h-[72px]`}
            value={exclusions}
            onChange={(e) => setExclusions(e.target.value)}
            placeholder="Minecraft, bailes, política"
          />
        </Field>
      </div>

      {error && <p role="alert" className="notice-error">{error}</p>}

      <button type="submit" disabled={!canSubmit || isLoading} className="btn-primary btn-press w-full sm:w-auto">
        {isLoading ? 'Auditando, puede tardar hasta un minuto…' : 'Auditar mi perfil'}
        {!isLoading && <ArrowRight className="h-4 w-4" />}
      </button>
    </form>
  );
}
