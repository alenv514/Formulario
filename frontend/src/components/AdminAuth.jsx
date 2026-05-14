import { useState } from 'react';
import { LockIcon, ShieldIcon } from 'lucide-react';

export function AdminLoginModal({ onSuccess, onClose }) {
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    // Store token in sessionStorage so axios interceptor picks it up
    sessionStorage.setItem('admin_token', password);
    // Quick health-check to validate
    try {
      const res = await fetch('/api/rfcs', { headers: { 'x-admin-token': password } });
      if (res.ok) {
        onSuccess(password);
      } else {
        sessionStorage.removeItem('admin_token');
        setError('Contraseña de administrador incorrecta.');
      }
    } catch {
      setError('Error de conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-fade-in">
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-full bg-purple-500/15 flex items-center justify-center">
            <ShieldIcon size={26} className="text-purple-400" />
          </div>
          <h2 className="text-xl font-bold">Acceso Admin / Docente</h2>
          <p className="text-sm text-center" style={{ color: 'rgba(255,255,255,0.5)' }}>
            Esta sección requiere credenciales de administrador (CAB).
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="form-group">
            <label className="form-label">
              <LockIcon size={12} style={{ display: 'inline', marginRight: 4 }} />
              Contraseña Admin
            </label>
            <input
              type="password"
              className={`form-input ${error ? 'error' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoFocus
              required
            />
            {error && <span className="error-msg">{error}</span>}
          </div>

          <div className="flex gap-3 mt-2">
            <button type="button" className="btn btn-ghost flex-1" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary flex-1" disabled={loading}
              style={{ '--phase-color': '#a855f7' }}
            >
              {loading ? 'Verificando...' : 'Ingresar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function useAdminAuth() {
  const [isAdmin, setIsAdmin] = useState(() => !!sessionStorage.getItem('admin_token'));

  const login  = (token) => { sessionStorage.setItem('admin_token', token); setIsAdmin(true); };
  const logout = () => { sessionStorage.removeItem('admin_token'); setIsAdmin(false); };

  return { isAdmin, login, logout };
}
