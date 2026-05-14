import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { SaveIcon, ClipboardCheckIcon, UserIcon } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function SeccionPlanificacion({ rfc, onUpdated }) {
  const { role } = useAuth();
  const [form, setForm] = useState({
    analisis_impacto: rfc.analisis_impacto || '',
    plan_rollout:     rfc.plan_rollout     || '',
    plan_backout:     rfc.plan_backout     || '',
    recursos:         rfc.recursos         || '',
  });
  const [errors,  setErrors]  = useState({});
  const [saving,  setSaving]  = useState(false);

  const isProgrammer = role === 'PROGRAMADOR' || role === 'ADMIN';

  const set = (f, v) => { 
    setForm(p => ({ ...p, [f]: v })); 
    if (errors[f]) setErrors(e => ({...e,[f]:''})); 
  };

  const validate = () => {
    const errs = {};
    if (!form.analisis_impacto.trim()) errs.analisis_impacto = 'Requerido.';
    if (!form.plan_rollout.trim())     errs.plan_rollout     = 'Requerido.';
    if (!form.plan_backout.trim())     errs.plan_backout     = 'Requerido.';
    else if (form.plan_backout.trim().length < 20) errs.plan_backout = 'El Plan de Backout debe tener al menos 20 caracteres.';
    
    if (!form.recursos.trim())         errs.recursos         = 'Requerido.';
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const { data } = await api.patch(`/rfcs/${rfc.uuid}/planificacion`, form);
      toast.success('📋 Planificación completada y enviada a Aprobación.');
      onUpdated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar.');
    } finally {
      setSaving(false);
    }
  };



  const blueBorder = { 
    borderColor: '#3b82f6', 
    borderWidth: '2px',
    boxShadow: !isProgrammer ? 'none' : '0 0 10px rgba(59, 130, 246, 0.1)'
  };
  const orangeBorder = { borderColor: '#f97316', opacity: 0.7 };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* SECCIÓN USUARIO (READ-ONLY) */}
      <div className="p-4 bg-orange-950/10 border border-orange-500/20 rounded-xl">
        <h3 className="text-sm font-bold text-orange-400 mb-3 flex items-center gap-2">
          <UserIcon size={14} /> DATOS DEL SOLICITANTE (Solo Lectura)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['Título', rfc.titulo],
            ['Solicitante', rfc.solicitante],
            ['Departamento', rfc.departamento],
            ['Prioridad Sugerida', rfc.prioridad],
            ['Descripción Funcional', rfc.descripcion],
          ].map(([label, val]) => (
            <div key={label} className={label.includes('Descripción') || label.includes('Título') ? 'md:col-span-2' : ''}>
              <label className="text-[10px] uppercase tracking-wider text-orange-300/60 font-bold">{label}</label>
              <div className="p-2 bg-orange-500/5 rounded border border-orange-500/20 text-sm text-orange-100/80">
                {val || 'No proporcionado'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <hr className="border-white/5" />

      {/* SECCIÓN TÉCNICA */}
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        <h3 className="text-sm font-bold text-blue-400 mb-1 flex items-center gap-2">
          <ClipboardCheckIcon size={14} /> ANÁLISIS Y PLANIFICACIÓN TÉCNICA
        </h3>

        <div className="form-group">
          <label className="form-label text-blue-300">Análisis de Impacto <span className="required">*</span></label>
          <textarea
            className={`form-textarea ${errors.analisis_impacto ? 'error' : ''} ${!isProgrammer ? 'opacity-60 pointer-events-none' : ''}`}
            style={blueBorder}
            rows={3}
            value={form.analisis_impacto}
            onChange={(e) => set('analisis_impacto', e.target.value)}
            disabled={!isProgrammer}
            placeholder="Sistemas y dependencias afectadas..."
          />
          {errors.analisis_impacto && <span className="error-msg">{errors.analisis_impacto}</span>}
        </div>

        <div className="form-group">
          <label className="form-label text-blue-300">Plan de Rollout <span className="required">*</span></label>
          <textarea
            className={`form-textarea ${errors.plan_rollout ? 'error' : ''} ${!isProgrammer ? 'opacity-60 pointer-events-none' : ''}`}
            style={blueBorder}
            rows={3}
            value={form.plan_rollout}
            onChange={(e) => set('plan_rollout', e.target.value)}
            disabled={!isProgrammer}
            placeholder="Pasos para el despliegue..."
          />
          {errors.plan_rollout && <span className="error-msg">{errors.plan_rollout}</span>}
        </div>

        <div className="form-group">
          <label className="form-label text-red-400 font-bold">Plan de Backout (Obligatorio) <span className="required">*</span></label>
          <textarea
            className={`form-textarea ${errors.plan_backout ? 'error' : ''} ${!isProgrammer ? 'opacity-60 pointer-events-none' : ''}`}
            style={{ 
              ...blueBorder, 
              borderColor: form.plan_backout.length >= 20 ? '#10b981' : '#ef4444' 
            }}
            rows={3}
            value={form.plan_backout}
            onChange={(e) => set('plan_backout', e.target.value)}
            disabled={!isProgrammer}
            placeholder="Cómo revertir el cambio si falla (mínimo 20 caracteres)..."
          />
          <div className="flex justify-between items-center mt-1">
            <span className="text-[10px] text-white/40">Se requiere un plan detallado para emergencias.</span>
            <span className={`text-[10px] font-bold ${form.plan_backout.length >= 20 ? 'text-green-400' : 'text-red-400'}`}>
              {form.plan_backout.length}/20 caracteres
            </span>
          </div>
          {errors.plan_backout && <span className="error-msg">{errors.plan_backout}</span>}
        </div>

        <div className="form-group">
          <label className="form-label text-blue-300">Recursos y Herramientas <span className="required">*</span></label>
          <textarea
            className={`form-textarea ${errors.recursos ? 'error' : ''} ${!isProgrammer ? 'opacity-60 pointer-events-none' : ''}`}
            style={blueBorder}
            rows={2}
            value={form.recursos}
            onChange={(e) => set('recursos', e.target.value)}
            disabled={!isProgrammer}
            placeholder="Personal, servidores, accesos..."
          />
          {errors.recursos && <span className="error-msg">{errors.recursos}</span>}
        </div>

        {isProgrammer && (
          <div className="flex justify-end mt-4">
            <button type="submit" className="btn btn-blue" disabled={saving}>
              <SaveIcon size={15} />
              {saving ? 'Guardando...' : 'Finalizar Planificación'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

