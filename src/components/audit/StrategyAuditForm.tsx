'use client';

import React, { useState } from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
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

const FIELD =
  'w-full bg-white border-2 border-[#EFE6DA] rounded-xl px-3.5 py-2.5 text-base sm:text-sm text-[#181826] placeholder-[#8C8C9E] focus:outline-none focus:border-[#6C47FF]';

const splitItems = (text: string): string[] =>
  text.split(/[,;\n]/).map((t) => t.trim()).filter(Boolean);

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-sm font-bold text-[#181826]">{label}</span>
      {children}
      {hint && <span className="block text-xs text-[#4B4B60]">{hint}</span>}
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
    <form onSubmit={handleSubmit} className="soft-card p-5 sm:p-6 space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#181826]">Auditoría de perfil</h2>
        <p className="text-sm text-[#4B4B60] mt-1">
          Leemos tu cuenta, la comparamos con tu competencia y elegimos videos de tu mismo nicho.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="Nicho (opcional)">
          <input
            className={FIELD}
            value={niche}
            onChange={(e) => setNiche(e.target.value)}
            placeholder="Ej.: velas artesanales"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            placeholder="Ej.: Minecraft, bailes, política"
          />
        </Field>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-[#FFF0F0] border-2 border-[#FFC9CA] text-[#C8282D] text-sm font-semibold flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={!canSubmit || isLoading}
        className="btn-press btn-3d-violet w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {isLoading ? 'Auditando, puede tardar hasta un minuto…' : 'Auditar mi perfil'}
        {!isLoading && <ArrowRight className="w-4 h-4" />}
      </button>
    </form>
  );
}
