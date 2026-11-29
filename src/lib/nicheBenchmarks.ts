import { ContentPillarType, ResolvedVideo } from '@/types';

export type BusinessNicheId = 
  | 'artesanias_deco'      // Velas, cerámica, resina, decoración, aromas, handmade
  | 'moda_calzado'         // Ropa, indumentaria, zapatillas, joyería, accesorios
  | 'belleza_skincare'     // Cuidado facial, maquillaje, cosmética, estética, barbería
  | 'fitness_salud'        // Gym, suplementos, rutinas, proteínas, nutrición, fitness
  | 'gastronomia_locales'  // Cafeterías, hamburgueserías, restaurantes, bares, repostería
  | 'saas_software'        // Software B2B, automatizaciones, apps, herramientas digitales, no-code
  | 'servicios_profesionales' // Abogados, contadores, agencias de marketing, consultoría
  | 'inmobiliaria_hogar'   // Bienes raíces, propiedades, arquitectura, diseño de interiores
  | 'educacion_infoproductos' // Cursos online, idiomas, academias, desarrollo personal
  | 'mascotas'             // Mascotas, perros, gatos, veterinaria, accesorios para animales
  | 'general_ecommerce';   // Productos físicos generales, gadgets, regalos

export interface NicheDefinition {
  id: BusinessNicheId;
  label: string;
  emoji: string;
  keywords: string[];
  benchmarks: Record<ContentPillarType, {
    platform: 'tiktok' | 'instagram';
    title: string;
    creator: string;
    views: string;
    likes: string;
    videoUrl?: string;
    embedUrl?: string;
    coverUrl: string;
    whyItWorked: string;
    hookExplanation: string;
  }>;
}

export const NICHE_DATABASE: Record<BusinessNicheId, NicheDefinition> = {
  artesanias_deco: {
    id: 'artesanias_deco',
    label: 'Velas, Artesanías & Decoración',
    emoji: '🕯️',
    keywords: ['vela', 'velas', 'soja', 'aroma', 'aromática', 'aromaterapia', 'cerámica', 'resina', 'artesanal', 'handmade', 'deco', 'decoración', 'cuadro', 'maceta', 'sahumerio', 'difusor'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'ASMR Táctil Puro: Desmolde Perfecto de Vela Escultural (3.4M vistas)',
        creator: 'luna.candles.art',
        views: '3.4M',
        likes: '520k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Audio táctil ultra cercano (ASMR sin música) y satisfacción visual al desmoldar en los primeros 1.5s, logrando un 155% de tiempo promedio de reproducción.',
        hookExplanation: 'Gancho sensorial: Micro-plano a 5cm mostrando el momento exacto en que la cera se desprende del molde sin cortes.'
      },
      education: {
        platform: 'tiktok',
        title: 'El Error Fatal que hace que tu Vela se apague o haga túnel (1.8M vistas)',
        creator: 'candlemaker_pro',
        views: '1.8M',
        likes: '290k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1572726729207-a78d6feb18d7?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Ratio de guardados del 28%: Resuelve el problema número 1 que todos sufren al encender una vela, posicionando la marca como autoridad técnica.',
        hookExplanation: 'Gancho directo: "Si quemás tu vela así, estás tirando el 50% de la cera a la basura. Hacé esto en el primer encendido."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'De la mesada de mi cocina a enviar 4.000 pedidos (1.1M vistas)',
        creator: 'aromas.delalma',
        views: '1.1M',
        likes: '160k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Contraste visual dramático: Primeros 2s mostrando la primera olla quemada de 2022 vs el depósito organizado de hoy.',
        hookExplanation: 'Gancho: "El día que se me volcaron 5 kilos de cera caliente en el piso lloré y quise cerrar todo. Hoy cumplimos 2 años."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Prueba de Fragancia a Ciegas: Reacción Real en la Calle (2.7M vistas)',
        creator: 'botanica.fragancias',
        views: '2.7M',
        likes: '380k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Prueba social innegable: Personas reales cerrando los ojos y adivinando las notas aromáticas genera deseo olfativo inmediato.',
        hookExplanation: 'Gancho: "Le dimos a oler nuestra vela a 10 personas sin decirles la marca... mirá lo que pasó."'
      }
    }
  },

  servicios_profesionales: {
    id: 'servicios_profesionales',
    label: 'Abogados, Contadores & BB2B',
    emoji: '⚖️',
    keywords: ['abogado', 'abogada', 'legal', 'derecho', 'juicio', 'contrato', 'contador', 'contadora', 'impuestos', 'afip', 'factura', 'b2b', 'agencia', 'consultora', 'consultoría', 'pymes'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'POV: Cuando el cliente te dice "¿Por qué tan caro si es firmar una hoja?" (2.1M vistas)',
        creator: 'abogada_sinfiltro',
        views: '2.1M',
        likes: '340k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Identificación masiva: El humor relatable de situaciones cliente-profesional desactiva la imagen aburrida de la profesión.',
        hookExplanation: 'Gancho: Cameo doble rol actuando la objeción típica del cliente en los primeros 1.2 segundos.'
      },
      education: {
        platform: 'tiktok',
        title: 'La Cláusula Secreta que tu Inquilino o Casero no quiere que leas (3.8M vistas)',
        creator: 'derecho.facil',
        views: '3.8M',
        likes: '510k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Alerta de riesgo legal urgente: Muestra el documento físico con resaltador amarillo en el segundo 1.',
        hookExplanation: 'Gancho: "Si estás por firmar un contrato este mes, frená todo y revisá esta cláusula antes de pagar un peso."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'Por qué renuncié al estudio corporativo para defender a pequeños emprendedores (980k vistas)',
        creator: 'estudio.juridico.moderno',
        views: '980k',
        likes: '140k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Posicionamiento del Underdog: Genera confianza inmediata al alinearse con la lucha de las pymes.',
        hookExplanation: 'Gancho: "Mis jefes me dijeron que estaba loco por irme de un sueldo fijo. Hoy ayudamos a más de 300 negocios."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Diagnóstico Exprés en 30s: ¿Tu negocio está protegido o expuesto a multas? (1.5M vistas)',
        creator: 'abogados_pymes',
        views: '1.5M',
        likes: '210k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'CTA de baja fricción: Pide comentar una palabra clave ("AUDITAR") a cambio de un checklist gratuito al mensaje directo.',
        hookExplanation: 'Gancho: "Respondé estas 3 preguntas y te digo si tu negocio resiste una inspección mañana."'
      }
    }
  },

  moda_calzado: {
    id: 'moda_calzado',
    label: 'Moda, Ropa & Zapatillas',
    emoji: '👟',
    keywords: ['ropa', 'indumentaria', 'zapatilla', 'zapatillas', 'calzado', 'sneaker', 'remera', 'buzo', 'oversize', 'streetwear', 'joya', 'joyería', 'anillo', 'plata', 'oro', 'bolso', 'cartera', 'vestido'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'Outfit Check Inverso: Cómo cambiarte en 3 segundos con corte rítmico (4.1M vistas)',
        creator: 'streetwear_drops',
        views: '4.1M',
        likes: '630k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Transición limpia con beat match de audio trending, viral por el efecto visual hipnótico de cambio de prenda.',
        hookExplanation: 'Gancho: Salto a cámara en el segundo 0 cayendo vestido con las zapatillas y el fit completo.'
      },
      education: {
        platform: 'tiktok',
        title: 'Cómo saber si unas zapatillas son originales o réplica en 10 segundos (2.9M vistas)',
        creator: 'sneaker.check',
        views: '2.9M',
        likes: '410k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'El miedo a ser estafado activa la máxima atención; muestra costuras y códigos de barra con linterna UV.',
        hookExplanation: 'Gancho: "Antes de pagar por unas zapatillas nuevas, mirá esta costura interna en la lengüeta."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'El primer drop que diseñamos en mi habitación vs el sold-out en 12 minutos (1.6M vistas)',
        creator: 'brand.overseas',
        views: '1.6M',
        likes: '240k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'El proceso detrás de escena (diseño, telas, confección real) genera sentido de pertenencia y exclusividad.',
        hookExplanation: 'Gancho: "Nos dijeron que nadie iba a pagar por una marca nueva sin local a la calle. 2 años después..."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Prueba de Resistencia al Agua y Lavado en Vivo (3.1M vistas)',
        creator: 'urban_wear',
        views: '3.1M',
        likes: '460k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Demostración de choque: Tiran un vaso de café sobre la tela impermeable y el líquido resbala sin manchar.',
        hookExplanation: 'Gancho: "Le tiramos café hirviendo a este buzo blanco para probar si el tratamiento hidrofóbico es real."'
      }
    }
  },

  saas_software: {
    id: 'saas_software',
    label: 'Software, SaaS & Digital',
    emoji: '💻',
    keywords: ['software', 'saas', 'app', 'aplicación', 'digital', 'automatización', 'crm', 'notion', 'ia', 'inteligencia artificial', 'bot', 'dashboard', 'programación', 'no-code'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'POV: La persona que todavía copia datos de Excel a mano a las 7 PM (3.1M vistas)',
        creator: 'productivity_hacks',
        views: '3.1M',
        likes: '490k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Exagera el dolor del trabajo manual monótono frente a la solución instantánea de un clic.',
        hookExplanation: 'Gancho: Mirada cansada al teclado con el sonido de tecleo acelerado y corte a pantalla negra.'
      },
      education: {
        platform: 'instagram',
        title: 'El Atajo de 2 Clics que te ahorra 15 horas de reportes por semana (2.2M vistas)',
        creator: 'scale.automation',
        views: '2.2M',
        likes: '310k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.instagram.com/reel/C_q8XqXsq7c/embed/captioned/',
        coverUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Enseña en pantalla compartida vertical sin intro: el mouse se mueve directo al botón clave en el segundo 1.',
        hookExplanation: 'Gancho: "Dejá de hacer esto a mano en 2026. Hacé clic acá, después acá, y listo."'
      },
      storytelling: {
        platform: 'tiktok',
        title: 'Construí esta herramienta porque estaba harto de que me cobraran $500/mes por algo roto (1.4M vistas)',
        creator: 'founder_builds',
        views: '1.4M',
        likes: '190k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Build in public auténtico: Muestra su pantalla con código y los primeros 10 usuarios felices.',
        hookExplanation: 'Gancho: "Cancelé todas mis suscripciones y me encerré un fin de semana a programar la solución definitiva."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Mira cómo este sistema resuelve el problema en 12 segundos exactos (2.5M vistas)',
        creator: 'saas.growth',
        views: '2.5M',
        likes: '340k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Demostración de velocidad con cronómetro en pantalla comparando el método viejo (45 min) vs el software (12 seg).',
        hookExplanation: 'Gancho: "Poné el cronómetro: mirá lo que pasa cuando toco este botón."'
      }
    }
  },

  gastronomia_locales: {
    id: 'gastronomia_locales',
    label: 'Gastronomía, Café & Locales',
    emoji: '☕',
    keywords: ['café', 'cafetería', 'bar', 'hamburguesa', 'burger', 'pizza', 'restaurante', 'cerveza', 'comida', 'gastronómico', 'panadería', 'pastelería', 'brunch', 'empanadas'],
    benchmarks: {
      entertainment: {
        platform: 'instagram',
        title: 'El Crujido del Pan Recién Horneado a 2cm del Micrófono (4.7M vistas)',
        creator: 'bakery.crunch',
        views: '4.7M',
        likes: '690k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.instagram.com/reel/C_q8XqXsq7c/embed/captioned/',
        coverUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Audio sensorial irresistible. Despierta apetito biológico inmediato sin necesidad de hablar una sola palabra.',
        hookExplanation: 'Gancho: Romper el pan crujiente en dos frente a lente en el segundo 0.8 con sonido envolvente.'
      },
      education: {
        platform: 'tiktok',
        title: 'La Diferencia Real entre un Café Comercial y uno de Especialidad (1.9M vistas)',
        creator: 'barista_experto',
        views: '1.9M',
        likes: '280k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Enseña a identificar granos quemados vs tostado medio, educando al consumidor para justificar un precio premium.',
        hookExplanation: 'Gancho: "Si tu café es negro carbón y amargo como remedio, no estás tomando buen café."'
      },
      storytelling: {
        platform: 'tiktok',
        title: 'El día que abrimos y vinieron 3 personas vs la fila de 40 metros hoy (2.8M vistas)',
        creator: 'cafeboutique.ar',
        views: '2.8M',
        likes: '410k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Empatía pura: Los clientes quieren ser parte del éxito del dueño del local de barrio que la remó desde abajo.',
        hookExplanation: 'Gancho: "Hace 10 meses miraba la puerta vacía con miedo a no pagar el alquiler. Gracias a ustedes."'
      },
      conversion: {
        platform: 'instagram',
        title: 'El Plato Secreto fuera de carta que solo los clientes VIP conocen (2.2M vistas)',
        creator: 'gastro.experience',
        views: '2.2M',
        likes: '320k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.instagram.com/reel/C_q8XqXsq7c/embed/captioned/',
        coverUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Principio de escasez y exclusividad: Invita a pedirlo con una contraseña en caja para tener descuento.',
        hookExplanation: 'Gancho: "Si venís a nuestro local esta semana y le decís esta palabra al mozo, te traen esto."'
      }
    }
  },

  fitness_salud: {
    id: 'fitness_salud',
    label: 'Fitness, Gimnasio & Suplementos',
    emoji: '🏋️',
    keywords: ['gym', 'gimnasio', 'fitness', 'proteína', 'creatina', 'suplemento', 'suplementos', 'rutina', 'entrenador', 'crossfit', 'músculo', 'peso', 'adelgazar', 'dieta'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'Tipos de Personas en el Gimnasio: El que descansa 15 minutos en la máquina (3.9M vistas)',
        creator: 'gym.comedy',
        views: '3.9M',
        likes: '580k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Humor de gimnasio 100% identificable: Todos vieron a alguien ocupando la máquina con el celular.',
        hookExplanation: 'Gancho: Mirada fulminante mientras espera turno con música de tensión cómica.'
      },
      education: {
        platform: 'tiktok',
        title: 'El Error de Técnica en Sentadillas que está destrozando tus lumbares (2.6M vistas)',
        creator: 'coach_pro',
        views: '2.6M',
        likes: '390k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Split screen con cruz roja (técnica incorrecta) vs tilde verde (corrección con biomecánica simple).',
        hookExplanation: 'Gancho: "Si sentís pinchazo en la espalda al bajar, estás cometiendo este error con las rodillas."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'Mi Transformación de 18 meses: De la inseguridad total a mi mejor versión (2.1M vistas)',
        creator: 'fit.transformation',
        views: '2.1M',
        likes: '310k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Inspiración humana con registro fotográfico mes a mes que prueba que la constancia supera a la motivación.',
        hookExplanation: 'Gancho: "El día que me saqué esta foto juré que iba a cambiar. No fue magia, fue no faltar nunca."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'La Prueba de Disolución de Proteína: Cero Grumos en 5 Segundos (1.8M vistas)',
        creator: 'suplementos_gold',
        views: '1.8M',
        likes: '260k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Prueba transparente en vaso de vidrio mostrando cómo se disuelve sin licuadora ni shaker de rejilla.',
        hookExplanation: 'Gancho: "Harto de tomar batidos con arenilla? Mirá lo que pasa cuando mezclas esto con una cuchara."'
      }
    }
  },

  belleza_skincare: {
    id: 'belleza_skincare',
    label: 'Belleza, Skincare & Estética',
    emoji: '💆',
    keywords: ['skincare', 'piel', 'suero', 'serum', 'crema', 'maquillaje', 'labial', 'estética', 'facial', 'barbería', 'barbero', 'pelo', 'shampoo', 'uñas'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'Rutina Facial Inversa: El glow que deja aplicar el tónico con esta técnica (3.7M vistas)',
        creator: 'skincare_glow',
        views: '3.7M',
        likes: '540k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Iluminación limpia en espejo, plano macro mostrando gotas de suero deslizándose sobre la piel luminosa.',
        hookExplanation: 'Gancho: "Probé el truco coreano de los 7 toques por 5 días... miren este brillo natural."'
      },
      education: {
        platform: 'tiktok',
        title: 'No mezcles NUNCA estos dos ingredientes en tu cara (3.1M vistas)',
        creator: 'derma.consejos',
        views: '3.1M',
        likes: '450k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Prevención de daño dermatológico con alta urgencia; genera guardados masivos para revisar el neceser.',
        hookExplanation: 'Gancho: "Si usás vitamina C con este otro ácido, te estás quemando la barrera cutánea sin saberlo."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'Sufrí acné severo 4 años hasta que formulé mi propia solución (1.7M vistas)',
        creator: 'glow.formula',
        views: '1.7M',
        likes: '250k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1512290900672-1f02e71f256d?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Conexión por vulnerabilidad real mostrando fotos sin filtro de brotes pasados vs la piel sana actual.',
        hookExplanation: 'Gancho: "Llegué a cancelar salidas por vergüenza de mi piel. Esta es la verdad de mi proceso."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Mitad de la cara tratada vs mitad sin tratar en cámara 4K (2.9M vistas)',
        creator: 'pure_skin',
        views: '2.9M',
        likes: '410k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'El split-face es el formato de mayor conversión en cosmética porque la prueba es visible en el mismo plano.',
        hookExplanation: 'Gancho: "A la izquierda puse el suero, a la derecha nada. Miren la textura de los poros."'
      }
    }
  },

  inmobiliaria_hogar: {
    id: 'inmobiliaria_hogar',
    label: 'Inmobiliaria, Propiedades & Arquitectura',
    emoji: '🏡',
    keywords: ['casa', 'departamento', 'propiedad', 'inmobiliaria', 'arquitectura', 'remodelacion', 'terreno', 'alquiler', 'alquileres', 'depto', 'diseño de interiores', 'cocina'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'POV: La casa de $1M de dólares con puerta secreta en la biblioteca (5.2M vistas)',
        creator: 'lujo.inmobiliario',
        views: '5.2M',
        likes: '780k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Curiosidad voyeurista extrema: Empieza empujando una estantería falsa revelando una habitación secreta en el segundo 1.',
        hookExplanation: 'Gancho: "No vas a creer lo que escondieron detrás de este mueble en esta mansión."'
      },
      education: {
        platform: 'tiktok',
        title: '3 Detalles que bajan el valor de una casa un 20% al venderla (2.4M vistas)',
        creator: 'arquitecto_tasador',
        views: '2.4M',
        likes: '350k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Miedo a perder dinero: Señala humedad de cimientos oculta y mala distribución eléctrica.',
        hookExplanation: 'Gancho: "Si vas a comprar o vender una casa este año, revisá estos 3 rincones antes de firmar la seña."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'Compraron una casa en ruinas por dos mangos y mirá lo que hicieron en 6 meses (3.6M vistas)',
        creator: 'reforma.real',
        views: '3.6M',
        likes: '510k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Efecto Extreme Makeover con timelapse acelerado y contraste radical antes/después.',
        hookExplanation: 'Gancho: "Todos nos dijeron que era para demoler. Así quedó el living hoy."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Tour Guiado Exprés en 25s: Cuánto cuesta alquilar esto en la mejor zona (1.9M vistas)',
        creator: 'propiedades.hoy',
        views: '1.9M',
        likes: '280k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Precios transparentes al final y llamada a agendar visita por WhatsApp con enlace en bio.',
        hookExplanation: 'Gancho: "¿Vale la pena lo que piden? Entremos y te digo el precio final al cierre."'
      }
    }
  },

  educacion_infoproductos: {
    id: 'educacion_infoproductos',
    label: 'Educación, Cursos & Creadores',
    emoji: '🎓',
    keywords: ['curso', 'aprender', 'taller', 'academia', 'estudiar', 'ingles', 'idiomas', 'mentor', 'coaching', 'infoproducto', 'clase', 'universidad', 'profesor', 'certificacion'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'Cómo suenas hablando inglés con traducción literal vs cómo habla un nativo (4.5M vistas)',
        creator: 'english.comedy',
        views: '4.5M',
        likes: '670k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Humor con acento y contraste cómico entre frases de libro de texto y la vida real.',
        hookExplanation: 'Gancho: Doble personaje actuando una situación incómoda en un café de Nueva York.'
      },
      education: {
        platform: 'tiktok',
        title: 'La Regla de los 5 Minutos para memorizar vocabulario y no olvidarlo jamás (3.3M vistas)',
        creator: 'profe_metodo',
        views: '3.3M',
        likes: '490k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Demostración con pizarra y técnica de repetición espaciada en formato comprimido de 30s.',
        hookExplanation: 'Gancho: "Dejá de repetir palabras como loro. Este método activa tu memoria a largo plazo."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'Desaprobé 3 veces inglés en el colegio y hoy doy conferencias internacionales (1.5M vistas)',
        creator: 'mentor.mindset',
        views: '1.5M',
        likes: '220k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Rompe el mito de que "no naciste para aprender esto", transmitiendo autoeficacia.',
        hookExplanation: 'Gancho: "Mi profesora me dijo que nunca iba a poder hablar fluido. El error era el sistema tradicional."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Masterclass Gratuita de 15 minutos: El mapa paso a paso para arrancar hoy (2.1M vistas)',
        creator: 'academia_digital',
        views: '2.1M',
        likes: '310k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Lead magnet con alta percepción de valor: Comentar "MAPA" para recibir el PDF y acceso libre.',
        hookExplanation: 'Gancho: "Si querés dominar esta habilidad en 30 días, acá tenés la guía completa sin costo."'
      }
    }
  },

  mascotas: {
    id: 'mascotas',
    label: 'Mascotas, Perros & Gatos',
    emoji: '🐾',
    keywords: ['perro', 'perros', 'gato', 'gatos', 'mascota', 'mascotas', 'veterinaria', 'veterinario', 'cachorro', 'correa', 'alimento balanceado', 'adiestramiento'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'POV: Tu perro dándose cuenta de que la palabra "P-A-S-E-O" significa salir (6.8M vistas)',
        creator: 'golden.retriever.vibe',
        views: '6.8M',
        likes: '1.2M',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Ternura y comportamiento canino ultra identificable que genera compartir con toda la familia.',
        hookExplanation: 'Gancho: Cámara fija enfocando al perro durmiendo y el momento en que levanta las orejas al escuchar el susurro.'
      },
      education: {
        platform: 'tiktok',
        title: '3 Alimentos comunes en tu cocina que pueden intoxicar a tu perro en horas (3.9M vistas)',
        creator: 'vet.responde',
        views: '3.9M',
        likes: '560k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Alerta de salud urgente: Muestra uvas, chocolate y cebolla con advertencia veterinaria contundente.',
        hookExplanation: 'Gancho: "NUNCA le des esto como premio a tu perro aunque te ponga cara triste."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'El día que rescatamos a Milo temblando de miedo vs cómo vive como un rey hoy (2.7M vistas)',
        creator: 'rescate.amor',
        views: '2.7M',
        likes: '430k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1548767797-d8c844163c4c?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Emoción pura y lágrimas de alegría que despiertan apoyo incondicional hacia la marca/refugio.',
        hookExplanation: 'Gancho: "Pensamos que no iba a pasar la primera noche. Mirá cómo corre en el pasto hoy."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Prueba del Cepillo Anti-Pelo en Vivo: Miren lo que sacamos en solo 2 pasadas (4.1M vistas)',
        creator: 'petshop_hacks',
        views: '4.1M',
        likes: '590k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Satisfacción visual instantánea de ver la capa de pelo muerto desprendiéndose en un solo bloque.',
        hookExplanation: 'Gancho: "¿Cansado de tener los sillones llenos de pelo? Mirá esto sin editar."'
      }
    }
  },

  general_ecommerce: {
    id: 'general_ecommerce',
    label: 'E-Commerce & Productos Físicos',
    emoji: '🛍️',
    keywords: ['producto', 'tienda', 'envio', 'comprar', 'precio', 'regalo', 'gadget', 'packaging', 'unboxing'],
    benchmarks: {
      entertainment: {
        platform: 'tiktok',
        title: 'Reto de Escaneo Visual & Gamificación Interactiva (2.4M vistas)',
        creator: 'tiktok_viral',
        views: '2.4M',
        likes: '390k',
        videoUrl: '/videos/pillar-entertainment.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7106594312292453675',
        coverUrl: 'https://images.unsplash.com/photo-1612287233202-094e9f743ee8?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Retención de 140%: Desafío visual en los primeros 2 segundos que fuerza al usuario a reproducir 3 veces el video.',
        hookExplanation: 'Frase gancho: "¿Cuántos detalles ocultos podés encontrar antes de que termine el audio?"'
      },
      education: {
        platform: 'tiktok',
        title: '3 Cosas que tenés que saber antes de comprar esto (1.8M vistas)',
        creator: 'product_reviews',
        views: '1.8M',
        likes: '280k',
        videoUrl: '/videos/pillar-education.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7133742410884812037',
        coverUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Ratio de guardados del 22%: La promesa de consejos prácticos evita que compren a ciegas.',
        hookExplanation: 'Gancho: "No gastes plata en esto hasta que veas cómo se usa realmente."'
      },
      storytelling: {
        platform: 'instagram',
        title: 'El pedido más raro que nos hicieron y cómo lo resolvimos (1.4M vistas)',
        creator: 'pack_orders',
        views: '1.4M',
        likes: '210k',
        videoUrl: '/videos/pillar-storytelling.mp4',
        embedUrl: 'https://www.instagram.com/reel/C-xyz123/embed/',
        coverUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Unboxing con historia personal mientras empaquetan con papel tissue y sello de cera.',
        hookExplanation: 'Gancho: "Un cliente nos dejó esta nota especial en el checkout y tuvimos que cambiar todo el empaque."'
      },
      conversion: {
        platform: 'tiktok',
        title: 'Prueba de Resistencia de Choque: ¿Vale la pena el precio? (3.6M vistas)',
        creator: 'gadgetarmor',
        views: '3.6M',
        likes: '480k',
        videoUrl: '/videos/pillar-conversion.mp4',
        embedUrl: 'https://www.tiktok.com/embed/v2/7219504812392453675',
        coverUrl: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=600&q=80',
        whyItWorked: 'Demostración de choque con riesgo inmediato en los primeros 1.5s que pulveriza cualquier duda.',
        hookExplanation: 'Gancho: "Tiré esto desde 2 metros de altura para comprobar si realmente aguanta."'
      }
    }
  }
};

/**
 * Detecta automáticamente el nicho comercial más afín en base al texto del usuario
 */
export function detectNicheFromText(text: string): BusinessNicheId {
  const clean = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  let bestMatch: BusinessNicheId = 'general_ecommerce';
  let highestScore = 0;

  for (const [nicheId, def] of Object.entries(NICHE_DATABASE) as [BusinessNicheId, NicheDefinition][]) {
    let score = 0;
    for (const kw of def.keywords) {
      const cleanKw = kw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (clean.includes(cleanKw)) {
        // Palabras exactas suman más
        score += cleanKw.length >= 5 ? 3 : 2;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestMatch = nicheId;
    }
  }

  return bestMatch;
}

/**
 * Obtiene el video viral de referencia para un pilar, adaptado al nicho o video personalizado
 */
export function getBenchmarkVideoForPillar(
  pillar: ContentPillarType, 
  nicheOrText?: string,
  customVideo?: ResolvedVideo | null
) {
  // 1. Si el usuario ingresó un video personalizado de TikTok o Reel
  if (customVideo && customVideo.videoUrl) {
    return {
      platform: customVideo.platform,
      title: customVideo.title,
      creator: customVideo.author.username,
      views: customVideo.metrics.views ? `${(customVideo.metrics.views / 1_000_000).toFixed(1)}M` : '1.5M',
      likes: customVideo.metrics.likes ? `${Math.round(customVideo.metrics.likes / 1000)}k` : '120k',
      videoUrl: customVideo.videoUrl,
      embedUrl: customVideo.embedUrl,
      coverUrl: customVideo.coverUrl || '/videos/pillar-entertainment.mp4',
      whyItWorked: `Elegido por el usuario: Análisis de retención basado en su gancho visual y ritmo de cortes.`,
      hookExplanation: `Gancho original: ${customVideo.title.slice(0, 70)}...`
    };
  }

  // 2. Detectar nicho adecuado
  const nicheId: BusinessNicheId = nicheOrText 
    ? (nicheOrText in NICHE_DATABASE ? (nicheOrText as BusinessNicheId) : detectNicheFromText(nicheOrText))
    : 'general_ecommerce';

  const nicheDef = NICHE_DATABASE[nicheId] || NICHE_DATABASE.general_ecommerce;
  return nicheDef.benchmarks[pillar] || NICHE_DATABASE.general_ecommerce.benchmarks[pillar];
}
