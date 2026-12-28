'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Upload } from 'lucide-react';
import { 
  ProductInput, 
  ProductType, 
  VideoGoal, 
  CreatorArchetypeId, 
  DigitalServiceCategory, 
  DigitalServiceInputMethod 
} from '@/types';
import { detectNicheFromText, NICHE_DATABASE, BusinessNicheId } from '@/lib/nicheBenchmarks';
import { IdeaLabView } from './IdeaLabView';
import { MicroClipsVaultView } from './MicroClipsVaultView';
import { CREATOR_ARCHETYPES } from '../profile/ArchetypeScreen';
import { PILLARS } from '@/lib/pillars';
import { BandTabs, PageBand } from '@/components/ui/PageBand';

const GOALS: { id: VideoGoal; label: string; desc: string }[] = [
  { id: 'sales', label: 'Vender', desc: 'Pedidos y consultas' },
  { id: 'viral', label: 'Llegar a más gente', desc: 'Seguidores nuevos' },
  { id: 'authority', label: 'Dar confianza', desc: 'Que te vean como referente' }
];

const INPUT_METHODS: { id: DigitalServiceInputMethod; label: string }[] = [
  { id: 'express_quiz', label: '3 preguntas' },
  { id: 'url', label: 'Tu página web' },
  { id: 'screenshot', label: 'Una captura' }
];

/** Sección del formulario: título a la izquierda, campos a la derecha. */
function FormSection({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-plum-900/15 py-7 xl:grid-cols-[210px_minmax(0,1fr)] xl:gap-8">
      <div>
        <h2 className="text-xl font-bold leading-tight">{title}</h2>
        {hint && <p className="mt-1 text-[15px] text-plum-600">{hint}</p>}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

interface ProductFormProps {
  onSubmitPillars: (data: ProductInput) => void;
  isLoading: boolean;
  errorMessage?: string | null;
  isActive: boolean;
  onOpenLastPlan?: () => void;
  onNavigateToArchetypes?: () => void;
}

export function ProductForm({ onSubmitPillars, isLoading, errorMessage, isActive, onOpenLastPlan, onNavigateToArchetypes }: ProductFormProps) {
  // Studio Modes: 'pillars' | 'idea_lab' | 'micro_clips'
  const [studioSubTab, setStudioSubTab] = useState<'pillars' | 'idea_lab' | 'micro_clips'>('pillars');

  // Active Archetype from storage
  const [activeArchetype, setActiveArchetype] = useState<CreatorArchetypeId>('creator_founder');

  useEffect(() => {
    if (!isActive) return;
    const saved = localStorage.getItem('auditflow_archetype');
    if (saved) setActiveArchetype(saved as CreatorArchetypeId);
  }, [isActive]);

  // Form Fields for 4 Pillars
  const [offerType, setOfferType] = useState<ProductType>('physical');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goal, setGoal] = useState<VideoGoal>('sales');
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Perfil específico o video viral personalizado
  const [competitorProfile, setCompetitorProfile] = useState('');
  const [referenceVideoUrl, setReferenceVideoUrl] = useState('');
  const [manualNiche, setManualNiche] = useState<BusinessNicheId | null>(null);

  // Digital / Service Specific Fields
  const [digitalCategory, setDigitalCategory] = useState<DigitalServiceCategory>('software_saas');
  const [digitalInputMethod, setDigitalInputMethod] = useState<DigitalServiceInputMethod>('express_quiz');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [painPointSolved, setPainPointSolved] = useState('');
  const [transformationPromise, setTransformationPromise] = useState('');
  const [deliveryFormat, setDeliveryFormat] = useState('Llamada 1 a 1');

  const nameInputRef = useRef<HTMLInputElement>(null);
  const [nameMissing, setNameMissing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Nicho detectado en tiempo real según el texto que escribe el usuario
  const detectedNicheId = manualNiche || detectNicheFromText(`${name} ${description}`);
  const detectedNicheDef = NICHE_DATABASE[detectedNicheId] || NICHE_DATABASE.general_ecommerce;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUseSampleCandles = () => {
    setOfferType('physical');
    setName('Vela Aromática de Soja (Lavanda & Vainilla)');
    setDescription('Hecha a mano con cera de soja 100% natural, mecha de madera crujiente, frasco de vidrio ámbar reutilizable, 200g.');
    setGoal('sales');
    setCompetitorProfile('@velas_botanicas');
    setManualNiche('artesanias_deco');
    setImagePreview('https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=600');
  };

  const handleUseSampleLawyer = () => {
    setOfferType('service');
    setName('Estudio Jurídico Especialista en Contratos Comerciales');
    setDescription('Auditoría preventiva de contratos de alquiler y acuerdos de socios para pymes y emprendedores.');
    setGoal('authority');
    setCompetitorProfile('@abogados_digital');
    setManualNiche('servicios_profesionales');
    setDigitalCategory('agency_freelance');
    setDigitalInputMethod('express_quiz');
    setTargetAudience('Pymes y emprendedores que firman contratos comerciales');
    setPainPointSolved('Cláusulas abusivas y penalidades ocultas');
    setTransformationPromise('Blindaje legal de tu negocio en 48hs');
    setDeliveryFormat('Auditoría escrita + Llamada 1 a 1');
  };

  const handleUseSampleSneakers = () => {
    setOfferType('physical');
    setName('Zapatillas Streetwear Urbanas (Drop Limitado)');
    setDescription('Cuero genuino, suela vulcanizada de alta resistencia, detalles reflectivos y caja coleccionable.');
    setGoal('viral');
    setCompetitorProfile('@streetwear_drops');
    setManualNiche('moda_calzado');
    setImagePreview('https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&q=80&w=600');
  };

  const handleUseSampleCoffee = () => {
    setOfferType('physical');
    setName('Café de Especialidad Tostado en Grano (Origen Colombia)');
    setDescription('Notas a chocolate y frutos rojos, tueste medio fresco, 250g con válvula desgasificadora.');
    setGoal('sales');
    setCompetitorProfile('@cafeboutique.ar');
    setManualNiche('gastronomia_locales');
    setImagePreview('https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=600');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameMissing(true);
      nameInputRef.current?.focus();
      return;
    }

    onSubmitPillars({
      name,
      description,
      type: offerType,
      goal,
      imagePreviewUrl: imagePreview || undefined,
      selectedArchetype: activeArchetype,
      competitorProfile: competitorProfile.trim() || undefined,
      referenceVideoUrl: referenceVideoUrl.trim() || undefined,
      detectedNiche: detectedNicheId,
      digitalDetails: offerType !== 'physical' ? {
        category: digitalCategory,
        inputMethod: digitalInputMethod,
        websiteUrl: websiteUrl || undefined,
        screenshotPreviewUrl: imagePreview || undefined,
        targetAudience,
        painPointSolved,
        transformationPromise,
        deliveryFormat
      } : undefined
    });
  };

  const archetypeDef = CREATOR_ARCHETYPES.find(a => a.id === activeArchetype) || CREATOR_ARCHETYPES[0];

  const isPhysical = offerType === 'physical';
  const showNameError = nameMissing && !name.trim();

  const imageField = (label: string, help: string) => (
    <div>
      <input type="file" ref={fileInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
      {imagePreview ? (
        <div className="flex items-center gap-4 rounded-xl border border-plum-900/20 bg-white p-3">
          {/* Vista previa local (data URL) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imagePreview} alt="Vista previa" className="h-24 w-24 rounded-lg object-cover" />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-outline btn-press px-4">Cambiar</button>
            <button type="button" onClick={() => setImagePreview(null)} className="btn-outline btn-press px-4">Quitar</button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full items-center gap-4 rounded-xl border border-dashed border-plum-900/40 bg-white p-5 text-left transition-colors hover:border-fir-700 hover:bg-white"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-fir-100 text-fir-700"><Upload className="h-5 w-5" /></span>
          <span>
            <span className="block font-semibold">{label}</span>
            <span className="block text-[15px] text-plum-600">{help}</span>
          </span>
        </button>
      )}
    </div>
  );

  return (
    <div>
      <PageBand title="Plan de contenido" lead="Un video para cada base, con guion, planos y luz para grabarlo con tu celular.">
        <BandTabs
          label="Herramienta"
          value={studioSubTab}
          onChange={setStudioSubTab}
          tabs={[
            { id: 'pillars', label: 'Plan de 4 videos' },
            { id: 'idea_lab', label: 'Tengo una idea' },
            { id: 'micro_clips', label: 'Plantillas cortas' }
          ]}
        />
      </PageBand>

      <div className="wrap pt-8 lg:pt-10">
        {studioSubTab === 'idea_lab' && <IdeaLabView />}
        {studioSubTab === 'micro_clips' && <MicroClipsVaultView productName={name || undefined} />}

        {studioSubTab === 'pillars' && (
          <form onSubmit={handleSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
            <div>
              {onOpenLastPlan && (
                <p className="notice mb-5 flex flex-wrap items-center justify-between gap-x-4">
                  Tu último plan sigue guardado.
                  <button type="button" onClick={onOpenLastPlan} className="link min-h-[44px]">Volver a verlo</button>
                </p>
              )}
              <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                <span className="text-plum-600">Completar con un ejemplo</span>
                {([
                  ['Velas', handleUseSampleCandles],
                  ['Abogados', handleUseSampleLawyer],
                  ['Zapatillas', handleUseSampleSneakers],
                  ['Café', handleUseSampleCoffee]
                ] as const).map(([label, fill]) => (
                  <button key={label} type="button" onClick={fill} className="link min-h-[44px]">{label}</button>
                ))}
              </div>

              <FormSection title="Qué vendés">
                <div className="grid gap-3 sm:grid-cols-2">
                  {([
                    ['physical', 'Producto físico', 'Ropa, comida, cosmética, accesorios'],
                    ['service', 'Servicio o digital', 'Software, asesorías, cursos, agencias']
                  ] as const).map(([id, label, desc]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={id === 'physical' ? isPhysical : !isPhysical}
                      onClick={() => setOfferType(id)}
                      className="choice btn-press p-4"
                    >
                      <span className="block font-semibold">{label}</span>
                      <span className="mt-0.5 block text-[15px] opacity-80">{desc}</span>
                    </button>
                  ))}
                </div>
                <div>
                  <label htmlFor="plan-nombre" className="label">Nombre de tu {isPhysical ? 'producto' : 'servicio o marca'}</label>
                  <input
                    ref={nameInputRef}
                    id="plan-nombre"
                    name="nombre"
                    type="text"
                    autoComplete="off"
                    aria-required="true"
                    aria-invalid={showNameError}
                    aria-describedby={showNameError ? 'plan-nombre-error' : undefined}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isPhysical ? 'Velas de soja aromáticas' : 'Estudio jurídico para pymes'}
                    className="field"
                  />
                  {showNameError && <p id="plan-nombre-error" className="field-error">Escribí el nombre de lo que vendés para armar el plan.</p>}
                </div>
                <div>
                  <label htmlFor="plan-detalles" className="label">Detalles (opcional)</label>
                  <textarea
                    id="plan-detalles" name="detalles"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Materiales, precio, beneficios o lo que lo hace único"
                    rows={3}
                    className="field"
                  />
                </div>
              </FormSection>

              {isPhysical ? (
                <FormSection title="Foto" hint="La usamos para proponerte ángulos y luz.">
                  {imageField('Subí una foto de tu producto', 'PNG, JPG o WebP')}
                </FormSection>
              ) : (
                <FormSection title="Sobre tu servicio">
                  <div>
                    <label htmlFor="plan-categoria" className="label">Categoría</label>
                    <select
                      id="plan-categoria" name="categoria"
                      value={digitalCategory}
                      onChange={(e) => setDigitalCategory(e.target.value as DigitalServiceCategory)}
                      className="field"
                    >
                      <option value="software_saas">Software o app</option>
                      <option value="consulting_coaching">Consultoría, asesoría o coaching</option>
                      <option value="digital_product">Producto digital (plantilla, ebook, curso)</option>
                      <option value="agency_freelance">Agencia, servicios a empresas o freelance</option>
                      <option value="local_service">Servicio local (clínica, estudio, taller)</option>
                    </select>
                  </div>

                  <div role="group" aria-labelledby="plan-metodo">
                    <span id="plan-metodo" className="label">Cómo nos contás</span>
                    <div className="grid grid-cols-3 gap-2">
                      {INPUT_METHODS.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          aria-pressed={digitalInputMethod === m.id}
                          onClick={() => setDigitalInputMethod(m.id)}
                          className="choice btn-press min-h-[48px] px-2 text-center text-[15px] font-semibold"
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {digitalInputMethod === 'url' && (
                    <div>
                      <label htmlFor="plan-web" className="label">Dirección de tu página</label>
                      <input id="plan-web" name="web" type="url" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://tuempresa.com" className="field" />
                    </div>
                  )}
                  {digitalInputMethod === 'screenshot' &&
                    imageField('Subí una captura', 'De tu software, tus métricas o un chat con un cliente contento')}
                  {digitalInputMethod === 'express_quiz' && (
                    <>
                      <div>
                        <label htmlFor="plan-publico" className="label">¿A quién ayudás?</label>
                        <input id="plan-publico" name="publico" type="text" value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} placeholder="Dueños de cafeterías" className="field" />
                      </div>
                      <div>
                        <label htmlFor="plan-problema" className="label">¿Qué problema les resolvés?</label>
                        <input id="plan-problema" name="problema" type="text" value={painPointSolved} onChange={(e) => setPainPointSolved(e.target.value)} placeholder="Pierden 3 horas por día facturando a mano" className="field" />
                      </div>
                      <div>
                        <label htmlFor="plan-promesa" className="label">¿Qué consiguen con vos?</label>
                        <input id="plan-promesa" name="promesa" type="text" value={transformationPromise} onChange={(e) => setTransformationPromise(e.target.value)} placeholder="Ahorran 10 horas por semana" className="field" />
                      </div>
                    </>
                  )}
                </FormSection>
              )}

              <FormSection title="Objetivo de la semana">
                <div className="grid gap-2 sm:grid-cols-3">
                  {GOALS.map((g) => (
                    <button key={g.id} type="button" aria-pressed={goal === g.id} onClick={() => setGoal(g.id)} className="choice btn-press flex flex-col p-4">
                      <span className="block font-semibold">{g.label}</span>
                      <span className="mt-0.5 block text-[15px] opacity-80">{g.desc}</span>
                    </button>
                  ))}
                </div>
              </FormSection>

              <FormSection title="Referencias" hint="Opcional. Una cuenta o un video que te guste.">
                <div>
                  <label htmlFor="plan-cuenta" className="label">Cuenta de referencia</label>
                  <input
                    id="plan-cuenta" name="cuenta"
                    type="text"
                    value={competitorProfile}
                    onChange={(e) => setCompetitorProfile(e.target.value)}
                    placeholder="@luna_velas"
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    className="field"
                  />
                  <span className="hint">Adaptamos el tono y los ganchos al estilo de esa cuenta.</span>
                </div>
                <div>
                  <label htmlFor="plan-video" className="label">Video de referencia</label>
                  <input
                    id="plan-video" name="video"
                    type="url"
                    value={referenceVideoUrl}
                    onChange={(e) => setReferenceVideoUrl(e.target.value)}
                    placeholder="Link de TikTok o Instagram"
                    className="field"
                  />
                  <span className="hint">Lo vas a ver al lado del guion.</span>
                </div>
              </FormSection>
            </div>

            <aside className="on-plum overflow-hidden rounded-2xl bg-plum-900 text-cream-100 lg:sticky lg:top-24">
              <div className="p-6">
                <h2 className="break-words text-2xl font-bold leading-tight">{name.trim() || 'Tu plan'}</h2>
                <dl className="mt-4 space-y-3 text-[15px]">
                  <div>
                    <dt className="text-plum-300">Rubro</dt>
                    <dd className="font-semibold">{name.trim() ? detectedNicheDef.label : 'Lo detectamos con el nombre'}</dd>
                  </div>
                  <div>
                    <dt className="text-plum-300">Objetivo</dt>
                    <dd className="font-semibold">{GOALS.find((g) => g.id === goal)?.label}</dd>
                  </div>
                  {onNavigateToArchetypes && (
                    <div>
                      <dt className="text-plum-300">Estilo</dt>
                      <dd className="font-semibold">
                        {archetypeDef.title}
                        <button type="button" onClick={onNavigateToArchetypes} className="ml-2 min-h-[44px] underline underline-offset-4">Cambiar</button>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
              <ul className="divide-y divide-cream-100/10 border-y border-cream-100/10 px-6">
                {PILLARS.map((p) => (
                  <li key={p.id} className="flex items-baseline justify-between gap-3 py-3 text-[15px]">
                    <span className="font-semibold">{p.label}</span>
                    <span className="text-right text-plum-200">{p.purpose}</span>
                  </li>
                ))}
              </ul>
              <div className="p-6">
                {errorMessage && !isLoading && (
                  <p role="alert" className="notice-error mb-4">{errorMessage} Tus datos siguen acá: probá de nuevo.</p>
                )}
                <button type="submit" disabled={isLoading} className="btn-accent w-full">
                  {isLoading ? 'Armando tu plan…' : 'Crear mi plan'}
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </button>
                <p className="mt-3 text-sm text-plum-300" aria-live="polite">
                  {isLoading ? 'Puede tardar hasta un minuto.' : 'Recibís 4 guiones listos para grabar.'}
                </p>
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
