'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, BadgeCheck, ChevronDown, MessageCircle, Music, ShoppingBag, Sun, Upload, Users, Video, type LucideIcon } from 'lucide-react';
import { 
  ContentPillarType,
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
import { FILMING_PHOTO, IDEA_PHOTO, TRADE_PHOTOS, unsplash } from '@/lib/photos';
import { Photo } from '@/components/ui/Photo';
import { PageBand } from '@/components/ui/PageBand';

type StudioMode = 'pillars' | 'idea_lab' | 'micro_clips';

/** Los tres puntos de partida, con lo que se obtiene en cada uno. */
const MODES: { id: StudioMode; label: string; result: string; photos: string[] }[] = [
  { id: 'pillars', label: 'Planificar la semana', result: '4 guiones, cada uno con un propósito', photos: [TRADE_PHOTOS.storytelling, TRADE_PHOTOS.conversion] },
  { id: 'idea_lab', label: 'Desarrollar una idea', result: 'Un guion a partir de algo que ya pensaste', photos: [IDEA_PHOTO] },
  { id: 'micro_clips', label: 'Grabar algo rápido', result: 'Plantillas cortas con los pasos', photos: [FILMING_PHOTO] }
];

/** `pillar` es la base que más aporta a cada objetivo. */
const GOALS: { id: VideoGoal; label: string; desc: string; icon: LucideIcon; pillar: ContentPillarType }[] = [
  { id: 'sales', label: 'Vender más', desc: 'Pedidos y consultas', icon: ShoppingBag, pillar: 'conversion' },
  { id: 'viral', label: 'Llegar a más gente', desc: 'Seguidores nuevos', icon: Users, pillar: 'entertainment' },
  { id: 'authority', label: 'Dar confianza', desc: 'Que te vean como referente', icon: BadgeCheck, pillar: 'storytelling' }
];

const INCLUDES: { icon: LucideIcon; label: string }[] = [
  { icon: MessageCircle, label: 'Qué decir' },
  { icon: Video, label: 'Qué mostrar' },
  { icon: Sun, label: 'Luz y planos' },
  { icon: Music, label: 'Ritmo y música' }
];

const INPUT_METHODS: { id: DigitalServiceInputMethod; label: string }[] = [
  { id: 'express_quiz', label: '3 preguntas' },
  { id: 'url', label: 'Tu página web' },
  { id: 'screenshot', label: 'Una captura' }
];

/** Paso numerado del formulario. */
function Step({ number, title, optional = false, children }: { number: number; title: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="flex items-center gap-3 text-[22px] font-bold leading-tight lg:text-2xl">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream-100 text-base tabular-nums">{number}</span>
        <span>
          {title}
          {optional && <span className="ml-2 font-sans text-[15px] font-normal text-plum-600">Opcional</span>}
        </span>
      </h2>
      <div className="mt-4 space-y-5">{children}</div>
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
  const [studioSubTab, setStudioSubTab] = useState<StudioMode>('pillars');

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

  const hasExtras = Boolean(
    description || imagePreview || competitorProfile || referenceVideoUrl || websiteUrl || targetAudience || painPointSolved || transformationPromise
  );

  return (
    <div>
      <PageBand
        title="Plan de contenido"
        lead="Decinos qué vendés y te llevás guiones listos para grabar con tu celular."
        below={
          <div role="group" aria-label="Qué necesitás hoy" className="grid gap-2.5 lg:grid-cols-3 lg:gap-4">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={studioSubTab === m.id}
                onClick={() => setStudioSubTab(m.id)}
                className="btn-press group flex items-stretch overflow-hidden rounded-2xl bg-plum-800 text-left text-cream-50 hover:bg-plum-700 aria-pressed:bg-cream-100 aria-pressed:text-plum-900"
              >
                <span className="relative flex w-[88px] shrink-0 overflow-hidden bg-plum-700 lg:w-[120px]" aria-hidden="true">
                  {m.photos.map((id) => (
                    <span key={id} className="relative min-h-[84px] flex-1 lg:min-h-[116px]">
                      <Photo src={unsplash(id, 300)} eager />
                    </span>
                  ))}
                </span>
                <span className="flex min-w-0 flex-col justify-center px-4 py-3 lg:px-5">
                  <span className="font-display text-[19px] font-bold leading-tight lg:text-[22px]">{m.label}</span>
                  <span className="mt-1 text-[15px] leading-snug opacity-80">{m.result}</span>
                </span>
              </button>
            ))}
          </div>
        }
      />

      <div className="wrap pt-8 lg:pt-10">
        {studioSubTab === 'idea_lab' && <IdeaLabView />}
        {studioSubTab === 'micro_clips' && <MicroClipsVaultView productName={name || undefined} />}

        {studioSubTab === 'pillars' && (
          <form onSubmit={handleSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
            <div className="space-y-10">
              {onOpenLastPlan && (
                <p className="notice flex flex-wrap items-center justify-between gap-x-4">
                  Tu último plan sigue guardado.
                  <button type="button" onClick={onOpenLastPlan} className="link min-h-[44px]">Volver a verlo</button>
                </p>
              )}
              <Step number={1} title="¿Qué querés lograr esta semana?">
                <div className="grid gap-2.5 sm:grid-cols-3">
                  {GOALS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={goal === g.id}
                      onClick={() => setGoal(g.id)}
                      className="choice btn-press flex items-center gap-4 p-4 sm:flex-col sm:items-start sm:gap-5 sm:p-5"
                    >
                      <g.icon className="h-7 w-7 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        <span className="block text-[17px] font-semibold leading-tight">{g.label}</span>
                        <span className="mt-1 block text-[15px] opacity-80">{g.desc}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </Step>

              <Step number={2} title="¿Qué vendés?">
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
                  {name.trim() && (
                    <span className="hint">Rubro detectado: <strong className="font-semibold text-plum-900">{detectedNicheDef.label}</strong></span>
                  )}
                </div>
                <p className="flex flex-wrap items-center gap-x-4 text-[15px]">
                  <span className="text-plum-600">O probá con un ejemplo:</span>
                {([
                  ['Velas', handleUseSampleCandles],
                  ['Abogados', handleUseSampleLawyer],
                  ['Zapatillas', handleUseSampleSneakers],
                  ['Café', handleUseSampleCoffee]
                ] as const).map(([label, fill]) => (
                  <button key={label} type="button" onClick={fill} className="link min-h-[44px]">{label}</button>
                ))}
                </p>
              </Step>

              <Step number={3} title="Sumá detalles" optional>
                <details className="group panel">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                    <span>
                      <span className="block font-semibold">{hasExtras ? 'Ya hay detalles cargados' : isPhysical ? 'Foto, materiales, precio o una cuenta que te guste' : 'A quién ayudás, qué resolvés o una cuenta que te guste'}</span>
                      <span className="block text-[15px] text-plum-600">{hasExtras ? 'Abrí para revisarlos o cambiarlos.' : 'Con más datos, los guiones suenan más a tu negocio.'}</span>
                    </span>
                    <ChevronDown className="h-5 w-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="space-y-5 border-t border-plum-900/10 p-5">
                    {isPhysical && imageField('Subí una foto de tu producto', 'La usamos para proponerte ángulos y luz')}
                <div>
                  <label htmlFor="plan-detalles" className="label">Qué lo hace especial</label>
                  <textarea
                    id="plan-detalles" name="detalles"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Materiales, precio, beneficios o lo que lo hace único"
                    rows={3}
                    className="field"
                  />
                </div>
                    {!isPhysical && (
                      <>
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
                      </>
                    )}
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
                  </div>
                </details>
              </Step>
            </div>

            <aside className="on-plum rounded-2xl bg-plum-900 text-cream-100 lg:sticky lg:top-24">
              <div className="p-5 sm:p-6">
                <h2 className="text-2xl font-bold leading-tight">Te llevás 4 guiones para grabar</h2>
                <ul className="mt-5 space-y-3">
                  {PILLARS.map((p) => {
                    const isKey = GOALS.find((g) => g.id === goal)?.pillar === p.id;
                    return (
                      <li key={p.id} className="flex items-center gap-4">
                        <span className={`relative h-[72px] w-[54px] shrink-0 overflow-hidden rounded-lg bg-plum-700 ${isKey ? 'ring-2 ring-apricot-400 ring-offset-2 ring-offset-plum-900' : ''}`}>
                          <Photo src={unsplash(TRADE_PHOTOS[p.id], 200)} />
                        </span>
                        <span className="min-w-0">
                          <span className="flex items-center gap-2 font-semibold">
                            <span className={`h-2.5 w-2.5 rounded-full ring-1 ring-cream-50/50 ${p.dot}`} aria-hidden="true" />
                            {p.label}
                          </span>
                          <span className="block text-[15px] text-plum-200">{p.purpose}</span>
                          {isKey && <span className="block text-sm font-semibold text-apricot-300">El que más empuja tu objetivo</span>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="border-t border-cream-100/10 p-5 sm:p-6">
                <h3 className="text-[15px] font-semibold text-plum-200">Cada uno trae</h3>
                <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[15px]">
                  {INCLUDES.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 shrink-0 text-apricot-300" strokeWidth={1.75} aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
                {onNavigateToArchetypes && (
                  <p className="mt-4 text-[15px] text-plum-200">
                    Estilo: {archetypeDef.title}
                    <button type="button" onClick={onNavigateToArchetypes} className="ml-2 min-h-[44px] underline underline-offset-4">Cambiar</button>
                  </p>
                )}
                {errorMessage && !isLoading && (
                  <p role="alert" className="notice-error mt-5">{errorMessage} Tus datos siguen acá: probá de nuevo.</p>
                )}
                <button type="submit" disabled={isLoading} className="btn-accent mt-6 min-h-[52px] w-full text-base">
                  {isLoading ? 'Armando tu plan…' : 'Crear mi plan'}
                  {!isLoading && <ArrowRight className="h-4 w-4" />}
                </button>
                {isLoading && <p className="mt-3 text-sm text-plum-300" role="status">Puede tardar hasta un minuto.</p>}
              </div>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
