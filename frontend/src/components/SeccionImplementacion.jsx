import { useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { UploadCloudIcon, LinkIcon, SaveIcon, FileIcon, ExternalLinkIcon, CheckCircleIcon } from 'lucide-react';
import api from '../api';
import { useAuth } from '../AuthContext';

export default function SeccionImplementacion({ rfc, onUpdated }) {
  const { role } = useAuth();
  const [form, setForm] = useState({
    url_repositorio: rfc.url_repositorio || '',
    resultado_impl:  rfc.resultado_impl  || '',
  });
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver,  setDragOver]  = useState(false);
  const fileInputRef = useRef();

  const isProgrammer = role === 'PROGRAMADOR' || role === 'ADMIN';
  const evidencias = Array.isArray(rfc.evidencias) ? rfc.evidencias : [];

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.patch(`/rfcs/${rfc.uuid}/implementacion`, form);
      toast.success('⚙️ Implementación guardada correctamente.');
      onUpdated(data.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al guardar.');
    } finally { setSaving(false); }
  };

  const handleFiles = async (files) => {
    if (!files.length) return;
    const fd = new FormData();
    Array.from(files).forEach(f => fd.append('files', f));
    setUploading(true);
    try {
      await api.post(`/rfcs/${rfc.uuid}/evidencias`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`📎 ${files.length} archivo(s) subido(s).`);
      const { data: fresh } = await api.get(`/rfcs/${rfc.uuid}`);
      onUpdated(fresh.data);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Error al subir archivos.');
    } finally { setUploading(false); }
  };

  const blueBorder = { borderColor: '#3b82f6', borderWidth: '2px' };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6 animate-fade-in">
      <div className="alert bg-blue-950/20 border-blue-500/30 text-blue-200">
        <CheckCircleIcon size={16} className="flex-shrink-0 mt-0.5" />
        <span>
          <strong>Fase de Ejecución:</strong> Los campos a continuación deben ser completados por el equipo técnico asignado.
        </span>
      </div>

      {/* URL de Repositorio / PR */}
      <div className="form-group">
        <label className="form-label">
          <LinkIcon size={12} className="inline mr-1" />
          URL del Repositorio / Pull Request <span className="required">*</span>
        </label>
        <input
          className="form-input"
          style={blueBorder}
          type="url"
          disabled={!isProgrammer}
          placeholder="https://github.com/usuario/repo/pull/42"
          value={form.url_repositorio}
          onChange={(e) => setForm(f => ({ ...f, url_repositorio: e.target.value }))}
        />
        {form.url_repositorio && (
          <a href={form.url_repositorio} target="_blank" rel="noreferrer"
             className="github-badge mt-1 w-fit text-xs">
            <ExternalLinkIcon size={11} /> Abrir PR/Repo
          </a>
        )}
      </div>

      {/* Resultado / Pruebas */}
      <div className="form-group">
        <label className="form-label">Resultados de la Implementación y Pruebas <span className="required">*</span></label>
        <textarea
          className="form-textarea"
          style={blueBorder}
          rows={4}
          disabled={!isProgrammer}
          placeholder="Describe los resultados obtenidos, pruebas realizadas y evidencias de éxito..."
          value={form.resultado_impl}
          onChange={(e) => setForm(f => ({ ...f, resultado_impl: e.target.value }))}
        />
      </div>

      {/* Zona de Evidencias */}
      <div className="form-group">
        <label className="form-label">
          <UploadCloudIcon size={12} className="inline mr-1" />
          Evidencias de Implementación
        </label>

        {isProgrammer && (
          <div
            className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadCloudIcon size={28} style={{ margin:'0 auto 0.5rem', opacity: 0.6 }} />
            <p className="font-medium">{uploading ? 'Subiendo archivos...' : 'Arrastra evidencias aquí o haz clic'}</p>
            <p className="text-xs mt-1">PNG, JPG, PDF, ZIP — máx. 10 MB</p>
            <input ref={fileInputRef} type="file" multiple hidden onChange={(e) => handleFiles(e.target.files)} />
          </div>
        )}

        {/* Lista de evidencias */}
        {evidencias.length > 0 && (
          <div className="flex flex-col gap-2 mt-3">
            {evidencias.map((f, i) => (
              <a key={i} href={f.url} target="_blank" rel="noreferrer"
                 className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10">
                <FileIcon size={13} className="text-blue-400" />
                <span className="flex-1 truncate">{f.originalname}</span>
                <span className="text-white/30">{(f.size/1024).toFixed(1)} KB</span>
                <ExternalLinkIcon size={11} className="text-white/30" />
              </a>
            ))}
          </div>
        )}
      </div>

      {isProgrammer && (
        <div className="flex justify-end">
          <button type="submit" className="btn btn-blue" disabled={saving}>
            <SaveIcon size={15} />
            {saving ? 'Guardando...' : 'Guardar Resultados'}
          </button>
        </div>
      )}
    </form>
  );
}

