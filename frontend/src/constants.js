// ── ITIL Phase Configuration ──────────────────────────────────────────────────
export const PHASES = [
  { id: 1, name: 'Envío',          color: '#f97316', label: 'phase-1', icon: '📤' },
  { id: 2, name: 'Planificación',  color: '#3b82f6', label: 'phase-2', icon: '📋' },
  { id: 3, name: 'Aprobación',     color: '#a855f7', label: 'phase-3', icon: '✅' },
  { id: 4, name: 'Implementación', color: '#10b981', label: 'phase-4', icon: '⚙️' },
  { id: 5, name: 'Revisión',       color: '#f59e0b', label: 'phase-5', icon: '🔍' },
  { id: 6, name: 'Cierre',         color: '#ef4444', label: 'phase-6', icon: '🔒' },
];

export const TIPOS_CAMBIO = ['Estándar', 'Normal', 'Emergencia'];
export const PRIORIDADES  = ['Baja', 'Media', 'Alta', 'Crítica'];
export const ESTADOS_FINAL= ['Exitoso', 'Fallido', 'Parcial'];

export const PRIORIDAD_BADGE = {
  Baja:    'badge badge-green',
  Media:   'badge badge-blue',
  Alta:    'badge badge-amber',
  Crítica: 'badge badge-red',
};

export const TIPO_BADGE = {
  Estándar:  'badge badge-blue',
  Normal:    'badge badge-purple',
  Emergencia:'badge badge-red',
};

export const VEREDICTO_BADGE = {
  Aprobado:  'badge badge-green',
  Rechazado: 'badge badge-red',
};
