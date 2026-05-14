import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { LayoutDashboardIcon, FilePlusIcon, LogOutIcon, UserIcon } from 'lucide-react';
import RfcDashboard from './components/RfcDashboard';
import RfcForm from './components/RfcForm';
import { useAuth } from './AuthContext';
import Login from './Login';

export default function App() {
  const [view,       setView]       = useState('dashboard'); // 'dashboard' | 'new' | 'edit'
  const [selectedUuid, setSelected] = useState(null);
  const { user, logout, role } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Toaster position="top-right" />
        <Login />
      </div>
    );
  }

  const goBack = () => { setView('dashboard'); setSelected(null); };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(13, 17, 23, 0.95)',
            backdropFilter: 'blur(10px)',
            color: '#f1f5f9',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '16px',
            fontSize: '0.875rem',
          },
        }}
      />

      <div className="min-h-screen flex flex-col">
        {/* Navbar Premium */}
        <header className="app-header">
          <div className="header-content">
            {/* Logo y Marca */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-purple-600 flex items-center justify-center text-lg shadow-lg">
                🔄
              </div>
              <div className="hidden md:block">
                <h1 className="font-bold text-sm leading-tight tracking-tight">RFC Manager</h1>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">ITIL Compliance</p>
              </div>
            </div>

            {/* Navegación Centrada */}
            <nav className="flex gap-1">
              <button
                className={`btn btn-ghost px-4 ${view === 'dashboard' ? 'text-blue-400 bg-blue-500/5 border-blue-500/20' : ''}`}
                onClick={goBack}
              >
                <LayoutDashboardIcon size={16} /> <span className="hidden sm:inline">Dashboard</span>
              </button>
              {role === 'SOLICITANTE' && (
                <button
                  className={`btn btn-ghost px-4 ${view === 'new' ? 'text-blue-400 bg-blue-500/5 border-blue-500/20' : ''}`}
                  onClick={() => { setSelected(null); setView('new'); }}
                >
                  <FilePlusIcon size={16} /> <span className="hidden sm:inline">Nuevo RFC</span>
                </button>
              )}
            </nav>

            {/* Usuario y Acciones */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 pl-4 border-l border-white/5">
                <div className="hidden lg:flex flex-col items-end">
                  <span className="text-[9px] uppercase tracking-wider text-white/30 font-black">{role}</span>
                  <span className="text-xs font-bold text-white/80">{user.nombre}</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center shadow-inner">
                  <UserIcon size={14} className="text-white" />
                </div>
              </div>

              <button onClick={logout} className="p-2 text-red-400/60 hover:text-red-400 transition-colors" title="Cerrar Sesión">
                <LogOutIcon size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Centered */}
        <div className="app-container">
          <main className="w-full">
            {view === 'dashboard' && (
              <RfcDashboard
                onNewRfc={() => { setSelected(null); setView('new'); }}
                onSelectRfc={(rfc) => { setSelected(rfc.uuid); setView('edit'); }}
              />
            )}
            {(view === 'new' || view === 'edit') && (
              <RfcForm
                rfcUuid={view === 'edit' ? selectedUuid : null}
                onBack={goBack}
              />
            )}
          </main>

          {/* Footer Minimalista */}
          <footer className="mt-auto py-8 text-center border-t border-white/5">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/20 font-bold">
              RFC Manager v1.2 · {role} View · UTA — {new Date().getFullYear()}
            </p>
          </footer>
        </div>
      </div>
    </>
  );
}



