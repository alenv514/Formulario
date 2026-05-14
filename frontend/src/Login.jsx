import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { API_BASE_URL } from './api';
import { LockIcon, UserIcon, ShieldCheckIcon } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const resp = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await resp.json();
      if (data.success) {
        login(data.user);
      } else {
        setError(data.error || 'Credenciales inválidas');
      }
    } catch (err) {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full animate-fade-in">
      <div className="glass-panel w-full max-w-[420px] relative overflow-hidden">
        {/* Adorno decorativo */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl"></div>

        <div className="relative z-10">
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-3xl mb-4 shadow-xl shadow-blue-900/20 border border-white/10">
              🔄
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white/90">Portal de RFC</h2>
            <p className="text-sm text-white/40 font-medium">Gestión de Cambios ITIL</p>
          </div>

          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold mb-6 flex items-center gap-3">
              <span className="text-lg">⚠️</span> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-black flex items-center gap-2">
                <UserIcon size={12} /> Usuario
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  className="form-input pl-11"
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                  placeholder="Ej: solicitante, programador..."
                  required
                />
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-black flex items-center gap-2">
                <LockIcon size={12} /> Contraseña
              </label>
              <div className="relative">
                <input 
                  type="password" 
                  className="form-input pl-11"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="••••••••"
                  required
                />
                <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-full py-4 mt-2" 
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <ShieldCheckIcon size={18} />
                  <span>Acceder al Sistema</span>
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-[10px] uppercase tracking-widest text-white/20 font-bold">
              © {new Date().getFullYear()} UTA · Universidad Técnica de Ambato
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;



