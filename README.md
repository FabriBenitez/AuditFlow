# Pegala (AuditFlow)

App para emprendedores: escribís tu producto o servicio (o subís una foto) y te muestra videos reales de TikTok e Instagram Reels para las 4 bases de contenido (**Educación, Entretenimiento, Narración y Ventas**), adaptados a tu cuenta. También audita tu perfil de Instagram o TikTok: diagnóstico, competencia, videos de referencia y 3 cambios concretos.

Stack: Next.js 14 (App Router), TypeScript, Tailwind. IA con Gemini; datos de redes con ScrapeCreators (y Apify de respaldo).

## Correr en tu compu

```bash
npm install
cp .env.example .env.local   # completá las claves
npm run dev
```

Abrí http://localhost:3000. Si dejás `INVITE_CODES` vacío, no pide código.

## Variables de entorno

| Variable | Para qué | ¿Obligatoria? |
| --- | --- | --- |
| `GEMINI_API_KEY` | Toda la IA (fotos, adaptación, planes, auditoría) | Sí |
| `GEMINI_MODEL` | Modelo de Gemini (por defecto `gemini-3.8-flash`) | No |
| `SCRAPECREATORS_API_KEY` | Búsqueda por las 4 bases y perfiles reales | Sí, para el MVP |
| `APIFY_API_TOKEN` | Respaldo para perfiles | No |
| `INVITE_CODES` | Códigos de la beta, separados por coma | Sí, en producción |
| `USER_DAILY_LIMIT` / `GLOBAL_DAILY_LIMIT` | Tope de usos por día (30 / 500) | No |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | Contar el tope en todas las instancias | Recomendado en producción |
| `NEXT_PUBLIC_SHOW_ALL_TABS` | Mostrar pantallas ocultas del MVP | No |
| `NEXT_PUBLIC_FEEDBACK_URL` | Link a un formulario de comentarios | No |

Sin `SCRAPECREATORS_API_KEY` la app hace una búsqueda simple y lo avisa. Sin `GEMINI_API_KEY` muestra un error claro.

## Publicar en Vercel

1. Entrá a https://vercel.com/new e importá este repositorio de GitHub (Framework: Next.js, sin cambiar nada más).
2. En **Settings → Environment Variables** cargá las variables de la tabla de arriba (como mínimo `GEMINI_API_KEY`, `SCRAPECREATORS_API_KEY` e `INVITE_CODES`).
3. Para el tope de uso, creá una base Redis gratis en https://upstash.com y copiá `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN`. Sin Upstash el tope funciona, pero cada instancia de Vercel cuenta por separado.
4. En **Analytics** activá Web Analytics. El botón "¿Te sirvió?" manda eventos personalizados (`feedback`). Vercel muestra esos eventos solo en los planes que los incluyen; en el plan gratis vas a ver visitas y páginas.
5. Deploy. Cada push a `main` vuelve a publicar.

Las búsquedas tardan varios segundos porque consultan 8 fuentes en paralelo; las rutas permiten hasta 60 s. Si Vercel corta antes, revisá en **Settings → Functions** que la duración máxima no sea menor.

## Beta: códigos y límites

- Para invitar a alguien, sumá un código a `INVITE_CODES` (por ejemplo `PEGALA-ANA`) y pasale el código. Para sacarle el acceso, borralo y volvé a publicar.
- Cada código tiene `USER_DAILY_LIMIT` usos por día en las rutas que gastan créditos (`/api/viral`, `/api/studio`, `/api/audit`, `/api/video`), y la app entera tiene `GLOBAL_DAILY_LIMIT`.

## Estructura

- `src/lib/liveViralSearch.ts`: búsqueda por las 4 bases y orden según el tamaño de la cuenta del cliente.
- `src/lib/socialScraper.ts`: perfiles reales (ScrapeCreators, Apify de respaldo).
- `src/lib/gemini.ts`: todo lo que usa IA.
- `src/lib/strategyAudit/`: auditoría de perfil. `rules.ts` tiene el filtro de relevancia y el control que marca `NO_VERIFICADO`.
- `src/middleware.ts`: código de invitación y tope de uso.
- `src/lib/features.ts`: qué pantallas se muestran.
- `docs/`: documentos de estrategia (ya no se sirven públicamente).
