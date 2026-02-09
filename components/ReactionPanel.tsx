
import React from 'react';
import { ReactionResult, SimSpeed } from '../types';

interface ReactionPanelProps {
  result: ReactionResult | null;
  loading: boolean;
  currentStepIndex: number;
  onStepSelect: (index: number) => void;
  speed: SimSpeed;
  setSpeed: (s: SimSpeed) => void;
  is3D: boolean;
  setIs3D: (v: boolean) => void;
}

const ReactionPanel: React.FC<ReactionPanelProps> = ({ 
  result, loading, currentStepIndex, onStepSelect, speed, setSpeed, is3D, setIs3D 
}) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-8 py-20 animate-pulse">
        <div className="relative">
          <div className="w-24 h-24 border border-cyan-500/20 rounded-full animate-ping"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-cyan-400 font-black tracking-widest uppercase text-[10px]">Solving Schrödinger Equation...</p>
          <p className="text-gray-600 text-[8px] mono uppercase">Frontier Orbital Mapping in progress</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-12 opacity-30">
        <div className="w-16 h-16 rounded-full border border-dashed border-gray-600 flex items-center justify-center mb-6">
          <i className="fa-solid fa-atom text-2xl"></i>
        </div>
        <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white mb-2">Quantum Engine Ready</h3>
        <p className="text-[10px] leading-relaxed max-w-[200px] mono">Unlock high-fidelity aromatic pathways with FMO theory analysis.</p>
      </div>
    );
  }

  const currentQuantum = result.steps[currentStepIndex]?.quantum;

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
           <div className="px-3 py-1 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-400 text-[9px] font-black uppercase tracking-[0.15em]">
              Quantum {result.complexity}
           </div>
        </div>
        <div className="flex bg-black/50 p-1 rounded-lg border border-white/5 space-x-1">
          <button onClick={() => setIs3D(true)} className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase transition-all ${is3D ? 'bg-purple-600 text-white' : 'text-gray-500'}`}>3D View</button>
          <button onClick={() => setIs3D(false)} className={`px-3 py-1 rounded-md text-[9px] font-bold uppercase transition-all ${!is3D ? 'bg-cyan-600 text-white' : 'text-gray-500'}`}>2D Map</button>
        </div>
      </div>

      {/* Quantum Analytics Section */}
      {currentQuantum && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="glass-panel p-4 rounded-xl border-l-2 border-cyan-500 flex flex-col justify-center">
            <span className="text-[8px] font-black text-gray-500 uppercase mb-1">E(HOMO)</span>
            <span className="text-lg font-mono font-bold text-cyan-400">{currentQuantum.homoEnergy.toFixed(2)} <span className="text-[10px]">eV</span></span>
          </div>
          <div className="glass-panel p-4 rounded-xl border-l-2 border-purple-500 flex flex-col justify-center">
            <span className="text-[8px] font-black text-gray-500 uppercase mb-1">E(LUMO)</span>
            <span className="text-lg font-mono font-bold text-purple-400">{currentQuantum.lumoEnergy.toFixed(2)} <span className="text-[10px]">eV</span></span>
          </div>
        </div>
      )}

      <div className="glass-panel p-5 rounded-2xl border-white/5 bg-gradient-to-br from-cyan-900/10 to-transparent">
        <div className="flex items-center space-x-2 mb-3">
          <i className="fa-solid fa-wave-square text-cyan-400 text-xs"></i>
          <h4 className="text-[10px] font-black text-white/70 uppercase tracking-widest">Quantum Overview</h4>
        </div>
        <p className="text-gray-300 text-[11px] leading-relaxed font-medium italic opacity-90">{result.quantumOverview}</p>
      </div>

      <div className="space-y-4">
        {result.steps.map((step, idx) => (
          <div 
            key={idx} 
            onClick={() => onStepSelect(idx)}
            className={`cursor-pointer glass-panel p-4 rounded-xl transition-all border-l-[3px] group relative ${
              currentStepIndex === idx 
              ? 'border-cyan-500 bg-cyan-500/10 scale-[1.02]' 
              : 'border-white/5 opacity-60'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[9px] font-mono font-bold ${currentStepIndex === idx ? 'text-cyan-400' : 'text-gray-600'}`}>
                PHASE_0{idx + 1}
              </span>
              <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">{step.quantum?.orbitalSymmetry}</span>
            </div>
            <h4 className={`font-bold text-[11px] uppercase tracking-wide mb-2 ${currentStepIndex === idx ? 'text-white' : 'text-gray-400'}`}>
              {step.title}
            </h4>
            
            {currentStepIndex === idx && (
              <div className="animate-slideDown space-y-4 pt-3 border-t border-white/5 mt-3">
                <p className="text-[10px] text-gray-400 leading-relaxed font-medium">{step.description}</p>
                <div className="p-3 bg-black/40 rounded-lg border border-purple-500/10">
                   <p className="text-[9px] font-mono text-purple-200/60 leading-tight">
                     <span className="text-purple-400 font-bold uppercase mr-1">FMO Note:</span>
                     {step.quantum?.wavefunctionNote}
                   </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="p-6 rounded-3xl bg-gradient-to-br from-purple-900/40 to-black border border-purple-500/20 shadow-2xl relative overflow-hidden group">
         <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.25em] mb-4 flex items-center">
            <i className="fa-solid fa-microchip mr-2 text-xs"></i> Electronic Logic
         </h4>
         <p className="text-xs text-purple-100/80 font-medium leading-relaxed italic">
           "{result.keyTakeaway}"
         </p>
      </div>
    </div>
  );
};

export default ReactionPanel;
