import { useEffect, useState } from 'react';
import { PlusIcon, FilterIcon, RefreshCwIcon, FilePlusIcon, GitBranch, ArrowRightIcon } from 'lucide-react';
import api from '../api';
import { PHASES, PRIORIDAD_BADGE, TIPO_BADGE, VEREDICTO_BADGE } from '../constants';
import { useAuth } from '../AuthContext';

const FASE_LABELS = PHASES.reduce((acc, p) => ({ ...acc, [p.id]: p }), {});

export default function RfcDashboard({ onNewRfc, onSelectRfc }) {
  const [rfcs,    setRfcs]    = useState([]);
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState({ fase: '', tipo: '' });
  const { user, role } = useAuth();

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter.fase) params.fase = filter.fase;
      if (filter.tipo) params.tipo = filter.tipo;
      
      const [rfcRes, statRes] = await Promise.all([
        api.get('/rfcs', { params }),
        api.get('/stats'),
      ]);

      let filteredRfcs = rfcRes.data.data;
      if (role === 'SOLICITANTE') {
        filteredRfcs = filteredRfcs.filter(r => r.solicitante === user.nombre || r.solicitante === user.username);
      } else if (role === 'PROGRAMADOR') {
        filteredRfcs = filteredRfcs.filter(r => [2, 4, 5].includes(r.fase_actual));
      }

      setRfcs(filteredRfcs);
      setStats(statRes.data.data);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [filter]);

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total RFC',   value: stats.total,     color: '#3b82f6', icon: '📊' },
            { label: 'Aprobados',   value: stats.aprobados, color: '#10b981', icon: '✅' },
            { label: 'Rechazados',  value: stats.rechazados,color: '#ef4444', icon: '❌' },
            { label: 'En Proceso',  value: stats.total - stats.aprobados - stats.rechazados, color: '#f59e0b', icon: '⏳' },
          ].map(s => (
            <div key={s.label} className="glass-panel !p-6 flex flex-col gap-3 relative overflow-hidden group">
              <div className="absolute top-2 right-2 text-3xl opacity-10 group-hover:opacity-20 transition-opacity">{s.icon}</div>
              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{s.label}</span>
              <span className="text-4xl font-black" style={{ color: s.color }}>{s.value}</span>
              <div className="w-10 h-1 rounded-full" style={{ background: s.color, opacity: 0.4 }}></div>
            </div>
          ))}
        </div>
      )}

      <div className="glass-panel">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-bold tracking-tight text-white/90">Listado de RFC</h2>
            {(role === 'SOLICITANTE' || role === 'ADMIN') && (
              <button className="btn btn-primary" onClick={() => onNewRfc()}>
                <FilePlusIcon size={18} /> <span>Nuevo RFC</span>
              </button>
            )}
            {role === 'PROGRAMADOR' && (
              <div className="badge badge-blue flex items-center gap-2 py-2 px-4 border border-blue-500/20">
                <GitBranch size={14} /> Cola de Trabajo Técnica
              </div>
            )}
          </div>
          
          <div className="flex gap-3 items-center bg-white/5 p-1 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 px-3">
              <FilterIcon size={14} className="text-white/30" />
              <select
                className="bg-transparent border-none text-xs font-bold text-white/60 focus:ring-0 cursor-pointer"
                value={filter.fase}
                onChange={(e) => setFilter(f => ({ ...f, fase: e.target.value }))}
              >
                <option value="" className="bg-[#0f172a]">Fases</option>
                {PHASES.map(p => <option key={p.id} value={p.id} className="bg-[#0f172a]">Fase {p.id}</option>)}
              </select>
            </div>
            <div className="w-[1px] h-4 bg-white/10"></div>
            <select
              className="bg-transparent border-none text-xs font-bold text-white/60 focus:ring-0 cursor-pointer px-3"
              value={filter.tipo}
              onChange={(e) => setFilter(f => ({ ...f, tipo: e.target.value }))}
            >
              <option value="" className="bg-[#0f172a]">Tipos</option>
              {['Estándar','Normal','Emergencia'].map(t => <option key={t} className="bg-[#0f172a]">{t}</option>)}
            </select>
            <button className="p-2 hover:bg-white/5 rounded-xl transition-colors" onClick={load} title="Refrescar">
              <RefreshCwIcon size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-[400px] text-white/20 gap-4">
              <RefreshCwIcon size={40} className="animate-spin" />
              <span className="text-sm font-bold tracking-widest uppercase">Sincronizando...</span>
            </div>
          ) : rfcs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[400px] text-center gap-4">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-3xl">📭</div>
              <div>
                <p className="text-lg font-bold text-white/80">No se encontraron registros</p>
                <p className="text-sm text-white/40 mt-1">Ajusta los filtros o crea una nueva solicitud.</p>
              </div>
              <button className="btn btn-ghost mt-2" onClick={() => onNewRfc()}>
                Crear RFC ahora
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {rfcs.map(rfc => {
                const phase = FASE_LABELS[rfc.fase_actual];
                return (
                  <div 
                    key={rfc.uuid} 
                    onClick={() => onSelectRfc(rfc)}
                    className="group flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.06] hover:border-white/10 transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 font-mono text-xs font-bold border border-blue-500/20">
                      {rfc.id.split('-').pop()}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-sm text-white/90 truncate">{rfc.titulo}</h3>
                        <span className={`badge ${PRIORIDAD_BADGE[rfc.prioridad]}`}>{rfc.prioridad}</span>
                      </div>
                      <div className="flex items-center gap-4 text-[11px] text-white/40 font-medium">
                        <span className="flex items-center gap-1"><RefreshCwIcon size={10} /> {rfc.tipo_cambio}</span>
                        <span className="flex items-center gap-1">👤 {rfc.solicitante}</span>
                        <span className="hidden sm:inline">📅 {new Date(rfc.creado_en).toLocaleDateString('es-EC')}</span>
                      </div>
                    </div>

                    <div className="hidden md:flex flex-col items-end gap-1 px-4">
                      <span className="text-[10px] uppercase tracking-wider font-black opacity-30">Estado Actual</span>
                      <div className="flex items-center gap-2">
                         <span className="text-xs font-bold" style={{ color: phase?.color }}>{phase?.name}</span>
                         {rfc.veredicto && <span className={`badge ${VEREDICTO_BADGE[rfc.veredicto]} py-0.5`}>{rfc.veredicto}</span>}
                      </div>
                    </div>

                    <div className="p-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                      <ArrowRightIcon size={18} className="text-blue-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}



