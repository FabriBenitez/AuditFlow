'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, BadgeCheck, CalendarDays, Check, Lightbulb, MessageCircle, Music, ShoppingBag, Sun, Upload, Users, Video, Zap, Plus, type LucideIcon } from 'lucide-react';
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
import { readSearches } from '@/lib/remembered';
import { WeekBoard } from './WeekBoard';
import { BandTabs, PageBand } from '@/components/ui/PageBand';

type StudioMode = 'pillars' | 'idea_lab' | 'micro_clips';

const MODES: { id: StudioMode; label: string; short: string; icon: LucideIcon; title: string; lead: string }[] = [
  { id: 'pillars', label: 'Planificar la semana', short: 'La semana', icon: CalendarDays, title: 'Una semana, cuatro videos', lead: 'Contanos qué vendés y recibís cuatro guiones listos para grabar con tu celular.' },
  { id: 'idea_lab', label: 'Desarrollar una idea', short: 'Una idea', icon: Lightbulb, title: 'De una idea suelta a un guion', lead: 'Escribila como te salga. La ordenamos en un guion con planos y luz.' },
  { id: 'micro_clips', label: 'Grabar algo rápido', short: 'Algo rápido', icon: Zap, title: 'Plantillas para grabar hoy', lead: 'Videos cortos con los pasos resueltos. Elegí uno y seguilo.' }
];

const GOALS: { id: VideoGoal; label: string; desc: string; icon: LucideIcon }[] = [
  { id: 'sales', label: 'Vender más', desc: 'Pedidos y consultas', icon: ShoppingBag },
  { id: 'viral', label: 'Llegar a más gente', desc: 'Seguidores nuevos', icon: Users },
  { id: 'authority', label: 'Dar confianza', desc: 'Que te vean como referente', icon: BadgeCheck }
];

const INCLUDES: { icon: LucideIcon; label: string }[] = [
  { icon: MessageCircle, label: 'Qué decir' },
  { icon: Video, label: 'Qué mostrar' },
  { icon: Sun, label: 'Luz y planos' },
  { icon: Music, label: 'Ritmo y música' }
];

/** Datos opcionales que se suman de a uno. */
type Extra = 'photo' | 'description' | 'service' | 'account' | 'video';

const INPUT_METHODS: { id: DigitalServiceInputMethod; label: string }[] = [
  { id: 'express_quiz', label: '3 preguntas' },
  { id: 'url', label: 'Tu página web' },
  { id: 'screenshot', label: 'Una captura' }
];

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

  // Si ya buscó videos, arrancamos con ese producto en vez de volver a preguntarlo.
  const prefilledRef = useRef('');
  useEffect(() => {
    if (!isActive) return;
    const last = readSearches()[0];
    if (!last || last === prefilledRef.current) return;
    if (name && name !== prefilledRef.current) return;
    prefilledRef.current = last;
    setName(last);
    if (detectNicheFromText(last) === 'servicios_profesionales') setOfferType('service');
    // Solo al entrar a la pantalla: borrar el campo no lo vuelve a llenar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive]);
  const isPrefilled = Boolean(name) && name === prefilledRef.current;

  const [openExtras, setOpenExtras] = useState<Extra[]>([]);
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

  const mode = MODES.find((m) => m.id === studioSubTab) ?? MODES[0];

  const extras: { id: Extra; label: string; filled: boolean; field: React.ReactNode }[] = [
    ...(isPhysical
      ? [{ id: 'photo' as const, label: 'Foto', filled: Boolean(imagePreview), field: imageField('Subí una foto de tu producto', 'La usamos para proponerte ángulos y luz') }]
      : [{
          id: 'service' as const,
          label: 'A quién ayudás',
          filled: Boolean(targetAudience || painPointSolved || transformationPromise || websiteUrl || imagePreview),
          field: (
            <div className="space-y-5">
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
            </div>
          )
        }]),
    {
      id: 'description',
      label: 'Qué lo hace especial',
      filled: Boolean(description),
      field: (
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
      )
    },
    {
      id: 'account',
      label: 'Una cuenta que te guste',
      filled: Boolean(competitorProfile),
      field: (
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
      )
    },
    {
      id: 'video',
      label: 'Un video que te guste',
      filled: Boolean(referenceVideoUrl),
      field: (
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
      )
    }
  ];

  const toggleExtra = (id: Extra) =>
    setOpenExtras((open) => (open.includes(id) ? open.filter((e) => e !== id) : [...open, id]));

  return (
    <div>
      <PageBand title={mode.title} lead={mode.lead} overlap={studioSubTab === 'pillars'}>
        <BandTabs label="Qué necesitás hoy" value={studioSubTab} onChange={setStudioSubTab} tabs={MODES} />
      </PageBand>

      {studioSubTab !== 'pillars' && (
        <div className="wrap pt-8 lg:pt-12">
          {studioSubTab === 'idea_lab' ? <IdeaLabView /> : <MicroClipsVaultView productName={name || undefined} />}
        </div>
      )}

      {studioSubTab === 'pillars' && (
        <div className="wrap">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative mx-auto -mt-20 max-w-[920px] rounded-[32px] bg-white p-5 shadow-[0_30px_70px_-30px_rgb(43_28_51/0.45)] sm:p-8 lg:p-10"
          >
              {onOpenLastPlan && (
                <p className="notice flex flex-wrap items-center justify-between gap-x-4">
                  Tu último plan sigue guardado.
                  <button type="button" onClick={onOpenLastPlan} className="link min-h-[44px]">Volver a verlo</button>
                </p>
              )}
            <fieldset>
              <legend className="font-display text-[24px] font-bold tracking-[-0.02em]">¿Qué querés lograr?</legend>
              <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    aria-pressed={goal === g.id}
                    onClick={() => setGoal(g.id)}
                    className="btn-press group flex items-center gap-3.5 rounded-3xl border border-plum-900/15 p-3 text-left hover:border-plum-900/50 aria-pressed:border-plum-900 aria-pressed:bg-plum-900 aria-pressed:text-cream-50"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream-100 text-plum-900 group-aria-pressed:bg-apricot-400">
                      <g.icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold leading-tight">{g.label}</span>
                      <span className="mt-0.5 block text-sm leading-snug opacity-80">{g.desc}</span>
                    </span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-9">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[24px] font-bold tracking-[-0.02em]">¿Qué vendés?</h2>
                <div role="group" aria-label="Tipo de oferta" className="flex rounded-full bg-cream-100 p-1">
                  {([['physical', 'Producto'], ['service', 'Servicio o digital']] as const).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={id === 'physical' ? isPhysical : !isPhysical}
                      onClick={() => setOfferType(id)}
                      className="min-h-[44px] rounded-full px-4 text-[15px] font-semibold text-plum-700 transition-colors aria-pressed:bg-white aria-pressed:text-plum-900 aria-pressed:shadow-sm"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <div>
                  <label htmlFor="plan-nombre" className="sr-only">Nombre de tu {isPhysical ? 'producto' : 'servicio o marca'}</label>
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
                    className="field h-[60px] px-5 text-[19px] font-medium placeholder:font-normal"
                  />
                  {showNameError && <p id="plan-nombre-error" className="field-error">Escribí el nombre de lo que vendés para armar el plan.</p>}
                  {name.trim() && (
                    <span className="hint">{isPrefilled && 'Lo tomamos de tu última búsqueda. '}Rubro detectado: <strong className="font-semibold text-plum-900">{detectedNicheDef.label}</strong></span>
                  )}
                </div>
              </div>

              {!name.trim() && (
              <p className="flex flex-wrap items-center gap-x-4 mt-1 text-[15px]">
                <span className="text-plum-600">Probá con</span>
                {([
                  ['Velas', handleUseSampleCandles],
                  ['Abogados', handleUseSampleLawyer],
                  ['Zapatillas', handleUseSampleSneakers],
                  ['Café', handleUseSampleCoffee]
                ] as const).map(([label, fill]) => (
                  <button key={label} type="button" onClick={fill} className="link min-h-[44px]">{label}</button>
                ))}
              </p>
              )}

              <div role="group" aria-label="Sumar datos, opcional" className="mt-3 flex flex-wrap gap-2">
                {extras.map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    aria-expanded={openExtras.includes(e.id)}
                    onClick={() => toggleExtra(e.id)}
                    className={`btn-press flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-[15px] font-medium ${
                      e.filled
                        ? 'border-fir-700/30 bg-fir-50 text-fir-800'
                        : 'border-dashed border-plum-900/35 text-plum-700 hover:border-plum-900 hover:text-plum-900 aria-expanded:border-solid aria-expanded:border-plum-900'
                    }`}
                  >
                    {e.filled ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    {e.label}
                    {e.filled && <span className="sr-only">, cargado</span>}
                  </button>
                ))}
              </div>

              {extras.filter((e) => openExtras.includes(e.id)).map((e) => (
                <div key={e.id} className="mt-5">{e.field}</div>
              ))}
            </div>

            {errorMessage && !isLoading && (
              <p role="alert" className="notice-error mt-6">{errorMessage} Tus datos siguen acá: probá de nuevo.</p>
            )}

            <div className="mt-8 flex flex-col-reverse gap-4 border-t border-plum-900/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[15px] text-plum-600">Con esas dos respuestas alcanza. El resto es opcional.</p>
              <button type="submit" disabled={isLoading} className="btn-accent min-h-[56px] shrink-0 px-8 text-[17px]">
                {isLoading ? 'Armando tu plan…' : 'Crear mi plan'}
                {!isLoading && <ArrowRight className="h-5 w-5" />}
              </button>
            </div>
            {isLoading && <p className="mt-3 text-[15px] text-plum-600 sm:text-right" role="status">Puede tardar hasta un minuto.</p>}
            {onNavigateToArchetypes && (
              <p className="mt-3 text-[15px] text-plum-600">
                Estilo: {archetypeDef.title}
                <button type="button" onClick={onNavigateToArchetypes} className="link ml-2 min-h-[44px]">Cambiar</button>
              </p>
            )}
          </form>

          <section className="pt-14 lg:pt-20" aria-labelledby="tu-semana">
            <div className="mb-7 flex flex-col gap-5 lg:mb-9 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 id="tu-semana" className="text-[34px] font-bold leading-[1.05] tracking-[-0.03em] lg:text-[48px]">Así queda tu semana</h2>
                <p className="mt-2 max-w-[52ch] text-plum-600 lg:text-lg">Un orden sugerido, que cambia según lo que querés lograr. Fotos de ejemplo.</p>
              </div>
              <ul aria-label="Cada guion trae" className="flex flex-wrap gap-x-6 gap-y-3">
                {INCLUDES.map(({ icon: Icon, label }) => (
                  <li key={label} className="flex items-center gap-2 text-[15px] font-medium text-plum-700">
                    <Icon className="h-[18px] w-[18px] text-fir-700" strokeWidth={2} aria-hidden="true" />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
            <WeekBoard goal={goal} productPhoto={isPhysical ? imagePreview : null} />
          </section>
        </div>
      )}
    </div>
  );
}
