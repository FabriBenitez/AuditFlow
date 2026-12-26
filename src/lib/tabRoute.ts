import { AppTab, isTabEnabled } from './features';

/** Nombre de cada sección en la dirección (?seccion=plan) y en la pestaña del navegador. */
const TAB_ROUTES: Record<AppTab, { slug: string; title: string }> = {
  radar: { slug: '', title: 'Videos virales para tu producto o servicio' },
  studio: { slug: 'plan', title: 'Plan de contenido' },
  audit: { slug: 'auditoria', title: 'Auditoría' },
  profile: { slug: 'estilo', title: 'Estilo' },
  tracker: { slug: 'mi-plan', title: 'Mi plan' },
  doc: { slug: 'guia', title: 'Guía' }
};

export const tabHref = (tab: AppTab): string => (TAB_ROUTES[tab].slug ? `/?seccion=${TAB_ROUTES[tab].slug}` : '/');

export const tabTitle = (tab: AppTab): string => `Pegala | ${TAB_ROUTES[tab].title}`;

export function tabFromSearch(search: string): AppTab {
  const slug = new URLSearchParams(search).get('seccion');
  const match = (Object.keys(TAB_ROUTES) as AppTab[]).find((tab) => slug && TAB_ROUTES[tab].slug === slug);
  return match && isTabEnabled(match) ? match : 'radar';
}
