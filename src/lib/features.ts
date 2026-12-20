/**
 * Pantallas visibles. El MVP muestra solo Radar, 4 Pilares y Auditoría.
 * Para ver todas (Estilo, Mi Plan, Guía) en tus pruebas, configurá
 * NEXT_PUBLIC_SHOW_ALL_TABS=true. Nada se borra: solo se oculta.
 */
export type AppTab = 'radar' | 'studio' | 'audit' | 'profile' | 'tracker' | 'doc';

const MVP_TABS: AppTab[] = ['radar', 'studio', 'audit'];
const ALL_TABS: AppTab[] = ['radar', 'studio', 'audit', 'profile', 'tracker', 'doc'];

export const ENABLED_TABS: AppTab[] =
  process.env.NEXT_PUBLIC_SHOW_ALL_TABS === 'true' ? ALL_TABS : MVP_TABS;

export function isTabEnabled(tab: AppTab): boolean {
  return ENABLED_TABS.includes(tab);
}
