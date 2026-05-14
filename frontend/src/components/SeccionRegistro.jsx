import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { SendIcon, InfoIcon } from 'lucide-react';
import api from '../api';
import { PRIORIDADES } from '../constants';
import { useAuth } from '../AuthContext';

const EMPTY = {
  titulo: '', solicitante: '', departamento: '', prioridad: 'Media',
  descripcion: '', tipo_cambio: 'Normal'
};

export default function SeccionRegistro({ onCreated }) {
  const { user, role } = useAuth();
  const [form, setForm]     = useState({
    ...EMPTY,
    solicitante: user?.nombre || '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (field, val) => {
    setForm(f => ({ ...f, [field]: val }));
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.titulo.trim())       errs.titulo       = 'El título es obligatorio.';
    if (!form.solicitante.trim())  errs.solicitante  = 'El solicitante es obligatorio.';
    if (!form.departamento.trim()) errs.departamento = 'El departamento es obligatorio.';
    if (!form.descripcion.trim())  errs.descripcion  = 'La descripción funcional es obligatoria.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    try {
      const { data } = await api.post('/rfcs', form);
      toast.success(`✅ ${data.message}`);
      onCreated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al crear el RFC.');
    } finally {
      setSaving(false);
    }
  };

  const isReadOnly = role !== 'SOLICITANTE' && role !== 'ADMIN';
  const orangeBorder = { 
    borderColor: '#f97316', 
    borderWidth: '2px',
    boxShadow: isReadOnly ? 'none' : '0 0 10px rgba(249, 115, 22, 0.1)'
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 animate-fade-in">
      <div className={`alert ${isReadOnly ? 'bg-white/5 border-white/10' : 'bg-orange-950/20 border-orange-500/30 text-orange-200'}`}>
        <InfoIcon size={16} className="flex-shrink-0 mt-0.5" />
        <span>
          <strong>{isReadOnly ? 'Vista de Consulta:' : 'Vista del Solicitante:'}</strong> 
          {isReadOnly 
            ? ' Estás viendo los detalles del negocio. Estos campos no son editables por el equipo técnico.' 
            : ' Complete la información básica de su requerimiento. Al guardar, pasará a Análisis Técnico.'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Título */}
        <div className="form-group md:col-span-2">
          <label className="form-label">¿Qué cambio o mejora necesitas? <span className="required">*</span></label>
          <input
            className={`form-input ${errors.titulo ? 'error' : ''} ${isReadOnly ? 'opacity-60 pointer-events-none' : ''}`}
            style={orangeBorder}
            readOnly={isReadOnly}
            placeholder="Ej: Necesito acceso al módulo de reportes de buses"
            value={form.titulo}
            onChange={(e) => set('titulo', e.target.value)}
            maxLength={200}
          />
          {errors.titulo && <span className="error-msg">{errors.titulo}</span>}
        </div>

        {/* Solicitante */}
        <div className="form-group">
          <label className="form-label">Tu Nombre <span className="required">*</span></label>
          <input
            className={`form-input ${errors.solicitante ? 'error' : ''} ${isReadOnly ? 'opacity-60 pointer-events-none' : ''}`}
            style={orangeBorder}
            readOnly={isReadOnly}
            placeholder="Escribe tu nombre completo"
            value={form.solicitante}
            onChange={(e) => set('solicitante', e.target.value)}
          />
          {errors.solicitante && <span className="error-msg">{errors.solicitante}</span>}
        </div>

        {/* Departamento */}
        <div className="form-group">
          <label className="form-label">Departamento <span className="required">*</span></label>
          <input
            className={`form-input ${errors.departamento ? 'error' : ''} ${isReadOnly ? 'opacity-60 pointer-events-none' : ''}`}
            style={orangeBorder}
            readOnly={isReadOnly}
            placeholder="Ej: Contabilidad, IT, Operaciones"
            value={form.departamento}
            onChange={(e) => set('departamento', e.target.value)}
          />
          {errors.departamento && <span className="error-msg">{errors.departamento}</span>}
        </div>

        {/* Prioridad */}
        <div className="form-group">
          <label className="form-label">Prioridad Sugerida <span className="required">*</span></label>
          <select
            className={`form-select ${isReadOnly ? 'opacity-60 pointer-events-none' : ''}`}
            style={orangeBorder}
            disabled={isReadOnly}
            value={form.prioridad}
            onChange={(e) => set('prioridad', e.target.value)}
          >
            {PRIORIDADES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        {/* Descripción */}
        <div className="form-group md:col-span-2">
          <label className="form-label">Descripción funcional (Justificación) <span className="required">*</span></label>
          <textarea
            className={`form-textarea ${errors.descripcion ? 'error' : ''} ${isReadOnly ? 'opacity-60 pointer-events-none' : ''}`}
            style={orangeBorder}
            readOnly={isReadOnly}
            placeholder="Explica detalladamente por qué necesitas este cambio..."
            rows={4}
            value={form.descripcion}
            onChange={(e) => set('descripcion', e.target.value)}
          />
          {errors.descripcion && <span className="error-msg">{errors.descripcion}</span>}
        </div>
      </div>

      {!isReadOnly && (
        <div className="flex justify-end mt-2">
          <button
            type="submit"
            className="btn btn-primary"
            style={{ '--phase-color': '#f97316' }}
            disabled={saving}
          >
            <SendIcon size={15} />
            {saving ? 'Enviando...' : 'Enviar Solicitud'}
          </button>
        </div>
      )}
    </form>
  );
}
