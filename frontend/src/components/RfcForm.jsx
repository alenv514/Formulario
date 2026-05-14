import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { ArrowLeftIcon, InfoIcon } from 'lucide-react';
import { Stepper } from './Stepper';
import SeccionRegistro     from './SeccionRegistro';
import SeccionPlanificacion from './SeccionPlanificacion';
import SeccionAprobacion   from './SeccionAprobacion';
import SeccionImplementacion from './SeccionImplementacion';
import SeccionRevision     from './SeccionRevision';
import SeccionCierre       from './SeccionCierre';
import api from '../api';

const SECTION_TITLES = [
  { num: 1, title: 'Registro del Cambio',     sub: 'Información básica del RFC', role: 'Cliente / Solicitante', color: 'badge-orange' },
  { num: 2, title: 'Planificación',            sub: 'Análisis de impacto y planes', role: 'Programador / Técnico', color: 'badge-blue' },
  { num: 3, title: 'Aprobación del CAB',       sub: 'Veredicto del comité', role: 'Admin / Docente (CAB)', color: 'badge-purple' },
  { num: 4, title: 'Implementación',           sub: 'Ejecución del cambio', role: 'Programador', color: 'badge-green' },
  { num: 5, title: 'Revisión Post-Impl.',      sub: 'Verificación de resultados', role: 'Programador / QA', color: 'badge-blue' },
  { num: 6, title: 'Cierre del RFC',           sub: 'Lecciones y estado final', role: 'Cliente / Solicitante', color: 'badge-orange' },
];

export default function RfcForm({ rfcUuid, onBack }) {
  const [rfc,     setRfc]     = useState(null);
  const [phase,   setPhase]   = useState(1);
  const [loading, setLoading] = useState(!!rfcUuid);

  useEffect(() => {
    if (!rfcUuid) return;
    api.get(`/rfcs/${rfcUuid}`)
      .then(({ data }) => { setRfc(data.data); setPhase(data.data.fase_actual); })
      .catch(() => toast.error('Error cargando RFC.'))
      .finally(() => setLoading(false));
  }, [rfcUuid]);

  const currentPhase = rfc ? rfc.fase_actual : 1;
  const section = SECTION_TITLES[phase - 1];

  const handleCreated = (newRfc) => {
    setRfc(newRfc);
    setPhase(2);
    toast('➡️ RFC creado. Completa la Planificación.', { icon: '📋' });
  };

  const handleUpdated = (updatedRfc) => {
    const oldPhase = rfc?.fase_actual || 1;
    setRfc(updatedRfc);
    if (updatedRfc.fase_actual > oldPhase) {
      setTimeout(() => setPhase(updatedRfc.fase_actual), 300);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4 text-white/30">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
        <span className="text-sm font-bold tracking-widest uppercase">Cargando RFC...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 w-full animate-fade-in">
      {/* Header Sección */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
           <button className="btn btn-ghost px-3 py-1 mb-4 text-white/40 hover:text-white" onClick={onBack}>
             <ArrowLeftIcon size={14} /> Volver al Dashboard
           </button>
           <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-xl shadow-inner border border-white/5 font-black">
                {section.num}
             </div>
             <div>
               <h2 className="text-2xl font-black tracking-tight text-white/90">{section.title}</h2>
               <p className="text-sm text-white/40 font-medium">{section.sub}</p>
             </div>
           </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="glass-panel py-6">
        <Stepper
          currentPhase={phase}
          maxPhase={currentPhase}
          onStepClick={setPhase}
        />
      </div>

      {/* Formulario Cuerpo */}
      <div className="glass-panel relative">
        <div className="absolute top-0 right-0 p-8 text-8xl font-black text-white/[0.02] pointer-events-none select-none">
          0{section.num}
        </div>

        <div className="relative z-10">
          {phase === 1 && !rfc && (
            <SeccionRegistro onCreated={handleCreated} />
          )}
          {phase === 1 && rfc && (
            <div className="flex flex-col gap-6">
              <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl flex items-center gap-3 text-blue-200">
                <InfoIcon size={20} className="text-blue-400" />
                <span>RFC enviado correctamente. Revisa los detalles o navega por las fases usando el stepper.</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  ['ID del Cambio', rfc.id],
                  ['Solicitante', rfc.solicitante],
                  ['Departamento', rfc.departamento],
                  ['Tipo de Cambio', rfc.tipo_cambio],
                  ['Prioridad Sugerida', rfc.prioridad],
                  ['Descripción Funcional', rfc.descripcion],
                ].map(([k, v]) => (
                  <div key={k} className={k.includes('Descripción') ? 'md:col-span-2' : ''}>
                    <label className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-black mb-2 block">{k}</label>
                    <div className="p-4 bg-white/[0.02] border border-white/[0.05] rounded-2xl text-sm text-white/80 leading-relaxed shadow-inner">
                      {v || 'No proporcionado'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {phase === 2 && rfc && <SeccionPlanificacion rfc={rfc} onUpdated={handleUpdated} />}
          {phase === 3 && rfc && <SeccionAprobacion   rfc={rfc} onUpdated={handleUpdated} />}
          {phase === 4 && rfc && <SeccionImplementacion rfc={rfc} onUpdated={handleUpdated} />}
          {phase === 5 && rfc && <SeccionRevision     rfc={rfc} onUpdated={handleUpdated} />}
          {phase === 6 && rfc && <SeccionCierre       rfc={rfc} onUpdated={handleUpdated} />}
        </div>

        {/* Botones de Navegación Footer */}
        {rfc && (
          <div className="flex justify-between items-center mt-10 pt-8 border-t border-white/5">
            <button
              className="btn btn-ghost px-6"
              disabled={phase === 1}
              onClick={() => setPhase(p => Math.max(1, p - 1))}
            >
              ← Fase Anterior
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/20 font-black">
              Paso {phase} de 6
            </div>
            <button
              className="btn btn-ghost px-6"
              disabled={phase === 6 || phase >= currentPhase}
              onClick={() => setPhase(p => Math.min(6, p + 1))}
            >
              Fase Siguiente →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}



