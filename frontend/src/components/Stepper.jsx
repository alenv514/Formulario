import { PHASES } from '../constants';
import { 
  CheckIcon, 
  FileUp, 
  ClipboardList, 
  CheckCircle2, 
  FileCog, 
  FileSearch, 
  XCircle 
} from 'lucide-react';

const PHASE_ICONS = {
  1: FileUp,
  2: ClipboardList,
  3: CheckCircle2,
  4: FileCog,
  5: FileSearch,
  6: XCircle,
};

/**
 * PhaseBanner — barra superior con color de fase
 */
export function PhaseBanner({ phase, rfcId }) {
  const info = PHASES[phase - 1] || PHASES[0];
  const Icon = PHASE_ICONS[phase] || FileUp;
  return (
    <div className="p-4 rounded-2xl flex items-center gap-4 bg-white/5 border border-white/10 mb-6">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg" style={{ backgroundColor: info.color }}>
        <Icon size={20} />
      </div>
      <div className="flex flex-col">
        <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Fase {phase} de 6</span>
        <span className="font-bold text-white/90">{info.name}</span>
      </div>
      {rfcId && <span className="ml-auto text-[10px] font-mono bg-white/5 px-2 py-1 rounded-lg border border-white/10">{rfcId}</span>}
    </div>
  );
}

/**
 * Stepper — indicador visual con navegación
 */
export function Stepper({ currentPhase, maxPhase, onStepClick }) {
  return (
    <div className="flex justify-between items-center w-full max-w-4xl mx-auto px-4 overflow-x-auto gap-4">
      {PHASES.map((phase, idx) => {
        const stepNum  = idx + 1;
        const isDone   = stepNum < currentPhase;
        const isActive = stepNum === currentPhase;
        const canClick = stepNum <= maxPhase;
        const Icon     = PHASE_ICONS[phase.id] || FileUp;

        return (
          <div key={phase.id} className="flex items-center gap-2 flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-2 group">
              <button
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border-2 ${
                  isActive ? 'bg-blue-600 border-blue-400 scale-110 shadow-lg shadow-blue-600/20' : 
                  isDone   ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' :
                  canClick ? 'bg-white/5 border-white/20 text-white/40 hover:border-white/40' :
                  'bg-white/2 border-white/5 text-white/10'
                }`}
                onClick={() => canClick && onStepClick && onStepClick(stepNum)}
                disabled={!canClick}
                title={phase.name}
              >
                {isDone ? <CheckIcon size={18} /> : <Icon size={18} />}
              </button>
              <span className={`text-[8px] font-black uppercase tracking-tighter text-center whitespace-nowrap ${isActive ? 'text-white' : 'text-white/20'}`}>
                {phase.name.split(' ')[0]}
              </span>
            </div>
            {idx < PHASES.length - 1 && (
              <div className={`h-[1px] flex-1 min-w-[20px] transition-all ${isDone ? 'bg-emerald-500/50' : 'bg-white/5'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}


