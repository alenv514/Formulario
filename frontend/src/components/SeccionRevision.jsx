import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { SaveIcon } from 'lucide-react';
import api from '../api';

export default function SeccionRevision({ rfc, onUpdated }) {
  const [form, setForm] = useState({
    resultado_revision: rfc.resultado_revision || '',
    observaciones_rev:  rfc.observaciones_rev  || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch(`/rfcs/${rfc.uuid}/revision`, form);
      toast.success('🔍 Revisión post-implementación guardada.');
      onUpdated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar.');
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5 animate-fade-in">
      <div className="alert alert-amber" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: '#fbbf24' }}>
        <span>🔍</span>
        <span>Revisión post-implementación: valida que el cambio fue exitoso y documenta el resultado.</span>
      </div>

      <div className="form-group">
        <label className="form-label">Resultado de la Revisión</label>
        <textarea
          className="form-textarea"
          rows={5}
          placeholder="¿El cambio cumplió los objetivos? ¿Se presentaron incidencias? Detalla el resultado de las pruebas de verificación..."
          value={form.resultado_revision}
          onChange={(e) => setForm(f => ({ ...f, resultado_revision: e.target.value }))}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Observaciones Adicionales</label>
        <textarea
          className="form-textarea"
          rows={3}
          placeholder="Incidencias menores, métricas de rendimiento, recomendaciones..."
          value={form.observaciones_rev}
          onChange={(e) => setForm(f => ({ ...f, observaciones_rev: e.target.value }))}
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" className="btn btn-primary" style={{ '--phase-color': '#f59e0b' }} disabled={saving}>
          <SaveIcon size={15} />
          {saving ? 'Guardando...' : 'Guardar Revisión'}
        </button>
      </div>
    </form>
  );
}
