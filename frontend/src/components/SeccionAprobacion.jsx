import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { ShieldCheckIcon, ShieldXIcon, GitBranch, LockIcon } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function SeccionAprobacion({ rfc, onUpdated }) {
  const { user, role } = useAuth();
  const [comentarios, setComentarios] = useState(rfc.comentarios_cab || '');
  const [aprobadoPor, setAprobadoPor] = useState(rfc.aprobado_por   || user?.nombre || '');
  const [saving, setSaving] = useState(false);

  const isAdmin = role === 'ADMIN';
  const alreadyDecided = !!rfc.veredicto;

  const handleVeredicto = async (veredicto) => {
    if (!isAdmin) { 
      toast.error('Solo el administrador puede firmar la aprobación.');
      return; 
    }
    if (!aprobadoPor.trim()) { toast.error('Especifica quién aprueba/rechaza.'); return; }
    setSaving(true);
    try {
      const { data } = await api.patch(`/rfcs/${rfc.uuid}/aprobacion`, {
        veredicto, comentarios_cab: comentarios, aprobado_por: aprobadoPor,
      });
      const msg = veredicto === 'Aprobado'
        ? `✅ RFC Aprobado. ${data.github?.issueUrl ? `GitHub Issue #${data.github.issueNumber} creada.` : ''}`
        : `❌ RFC Rechazado.`;
      toast.success(msg, { duration: 5000 });
      onUpdated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al procesar veredicto.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-in">
      {/* Access Guard */}
      {!isAdmin && !alreadyDecided && (
        <div className="alert bg-purple-950/20 border-purple-500/30 text-purple-200">
          <LockIcon size={16} className="flex-shrink-0" />
          <span>
            Esta sección es solo para el rol <strong>ADMIN</strong>. 
            El comité revisará los planes técnicos antes de dar un veredicto.
          </span>
        </div>
      )}

      {/* Already decided */}
      {alreadyDecided && (
        <div className={`alert ${rfc.veredicto === 'Aprobado' ? 'alert-success' : 'alert-error'}`}>
          {rfc.veredicto === 'Aprobado' ? <ShieldCheckIcon size={16} /> : <ShieldXIcon size={16} />}
          <span>
            <strong>{rfc.veredicto}</strong> por <em>{rfc.aprobado_por}</em> el {rfc.fecha_aprobacion}.
            {rfc.github_issue_url && (
              <a href={rfc.github_issue_url} target="_blank" rel="noreferrer" className="github-badge ml-3">
                <GitBranch size={13} /> Issue #{rfc.github_issue_num}
              </a>
            )}
          </span>
        </div>
      )}

      {/* CAB form */}
      <div className="card border-purple-500/20 bg-purple-950/5">
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2 text-purple-300">
          <ShieldCheckIcon size={15} />
          Firma de Aprobación (CAB)
        </h3>

        <div className="grid grid-cols-1 gap-4">
          <div className="form-group">
            <label className="form-label">Aprobado / Revisado por</label>
            <input
              className="form-input border-purple-500/30"
              placeholder="Nombre del revisor ADMIN"
              value={aprobadoPor}
              onChange={(e) => setAprobadoPor(e.target.value)}
              disabled={alreadyDecided || !isAdmin}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Comentarios del CAB</label>
            <textarea
              className="form-textarea border-purple-500/30"
              rows={4}
              placeholder="Observaciones o motivos del veredicto..."
              value={comentarios}
              onChange={(e) => setComentarios(e.target.value)}
              disabled={alreadyDecided || !isAdmin}
            />
          </div>
        </div>

        {/* Veredicto Buttons */}
        {!alreadyDecided && isAdmin && (
          <div className="flex gap-3 mt-5">
            <button
              className="btn btn-success flex-1"
              onClick={() => handleVeredicto('Aprobado')}
              disabled={saving}
            >
              <ShieldCheckIcon size={15} />
              {saving ? 'Procesando...' : 'Aprobar y Crear Issue'}
            </button>
            <button
              className="btn btn-danger flex-1"
              onClick={() => handleVeredicto('Rechazado')}
              disabled={saving}
            >
              <ShieldXIcon size={15} />
              {saving ? 'Procesando...' : 'Rechazar RFC'}
            </button>
          </div>
        )}

        {alreadyDecided && (
          <p className="text-xs text-center mt-3 text-white/40">
            Este RFC ya ha sido procesado y no puede ser modificado.
          </p>
        )}
      </div>

      {/* GitHub automation info */}
      <div className="alert bg-blue-950/20 border-blue-500/30 text-blue-200 text-xs">
        <GitBranch size={14} className="flex-shrink-0" />
        <span>
          <strong>Trigger de GitHub:</strong> La creación automática de la Issue solo se dispara cuando el Admin marca el cambio como "Aprobado".
        </span>
      </div>
    </div>
  );
}

