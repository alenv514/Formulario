import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { LockIcon } from 'lucide-react';
import api from '../api';
import { ESTADOS_FINAL } from '../constants';

const ESTADO_CONFIG = {
  Exitoso: { color: '#10b981', emoji: '✅' },
  Fallido: { color: '#ef4444', emoji: '❌' },
  Parcial: { color: '#f59e0b', emoji: '⚠️' },
};

export default function SeccionCierre({ rfc, onUpdated }) {
  const [form, setForm] = useState({
    lecciones_aprendidas: rfc.lecciones_aprendidas || '',
    estado_final:         rfc.estado_final          || 'Exitoso',
  });
  const [saving, setSaving] = useState(false);
  const alreadyClosed = rfc.fase_actual === 6 && rfc.estado_final;

  const handleClose = async (e) => {
    e.preventDefault();
    if (!form.lecciones_aprendidas.trim()) {
      toast.error('Las lecciones aprendidas son obligatorias para cerrar el RFC.');
      return;
    }
    setSaving(true);
    try {
      const { data } = await api.patch(`/rfcs/${rfc.uuid}/cierre`, form);
      toast.success(`🔒 RFC cerrado exitosamente como: ${form.estado_final}`);
      onUpdated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al cerrar.');
    } finally { setSaving(false); }
  };

  const cfg = ESTADO_CONFIG[form.estado_final] || {};

  return (
    <form onSubmit={handleClose} className="flex flex-col gap-5 animate-fade-in">
      {alreadyClosed && (
        <div className="alert alert-success">
          <LockIcon size={16} />
          <span>RFC cerrado el <strong>{rfc.fecha_cierre}</strong> con estado: <strong>{rfc.estado_final}</strong></span>
        </div>
      )}

      {/* Estado Final */}
      <div className="form-group">
        <label className="form-label">Estado Final del Cambio <span className="required">*</span></label>
        <div className="flex gap-3 flex-wrap">
          {ESTADOS_FINAL.map((est) => {
            const c = ESTADO_CONFIG[est];
            const selected = form.estado_final === est;
            return (
              <button
                key={est}
                type="button"
                onClick={() => !alreadyClosed && setForm(f => ({ ...f, estado_final: est }))}
                className="btn"
                disabled={alreadyClosed}
                style={{
                  background: selected ? `${c.color}22` : 'rgba(255,255,255,0.04)',
                  border: `1.5px solid ${selected ? c.color : 'rgba(255,255,255,0.1)'}`,
                  color: selected ? c.color : 'rgba(255,255,255,0.5)',
                  flex: 1,
                  minWidth: '120px',
                }}
              >
                {c.emoji} {est}
              </button>
            );
          })}
        </div>
      </div>

      {/* Fecha (auto) */}
      <div className="form-group">
        <label className="form-label">Fecha de Cierre</label>
        <input
          className="form-input"
          value={rfc.fecha_cierre || new Date().toISOString().split('T')[0]}
          disabled
          readOnly
        />
        <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>Se registra automáticamente al cerrar.</span>
      </div>

      {/* Lecciones aprendidas */}
      <div className="form-group">
        <label className="form-label">Lecciones Aprendidas <span className="required">*</span></label>
        <textarea
          className="form-textarea"
          rows={6}
          placeholder="¿Qué salió bien? ¿Qué salió mal? ¿Qué mejoraría el equipo en futuros cambios? Este campo es fundamental para el mejoramiento continuo..."
          value={form.lecciones_aprendidas}
          onChange={(e) => setForm(f => ({ ...f, lecciones_aprendidas: e.target.value }))}
          disabled={alreadyClosed}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="btn"
          style={{
            background: cfg.color || '#ef4444',
            color: 'white',
            boxShadow: `0 4px 20px ${cfg.color || '#ef4444'}40`,
          }}
          disabled={saving || alreadyClosed}
        >
          <LockIcon size={15} />
          {saving ? 'Cerrando...' : alreadyClosed ? 'RFC Cerrado' : 'Cerrar RFC'}
        </button>
      </div>
    </form>
  );
}
