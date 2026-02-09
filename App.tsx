
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { LabMode, ReactionResult, SimSpeed, ReactionCategory } from './types';
import { REAGENTS } from './constants';
import { solveMechanism, getMoleculeFacts } from './services/geminiService';
import MoleculeCanvas from './components/MoleculeCanvas';
import ReactionPanel from './components/ReactionPanel';

const App: React.FC = () => {
  const [mode, setMode] = useState<LabMode>(LabMode.BENZENE_SPECIAL);
  const [selectedReactant, setSelectedReactant] = useState<string>('Benzene');
  const [selectedReagents, setSelectedReagents] = useState<string[]>([]);
  const [result, setResult] = useState<ReactionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [facts, setFacts] = useState<string>('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [speed, setSpeed] = useState<SimSpeed>('normal');
  const [is3D, setIs3D] = useState(true);
  const [autoPlay, setAutoPlay] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ReactionCategory | 'All'>('All');
  
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const fetchFacts = async () => {
      const info = await getMoleculeFacts(selectedReactant);
      setFacts(info);
    };
    fetchFacts();
  }, [selectedReactant]);

  useEffect(() => {
    if (autoPlay && result && currentStepIndex < result.steps.length - 1) {
      // Faster playback speeds
      const delay = speed === 'slow' ? 1200 : speed === 'normal' ? 400 : 100;
      timerRef.current = setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
      }, delay);
    } else if (currentStepIndex === (result?.steps.length ?? 0) - 1) {
      setAutoPlay(false);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [autoPlay, currentStepIndex, result, speed]);

  const handleSimulate = async () => {
    if (selectedReagents.length === 0) return;
    setLoading(true);
    setIsAnimating(true);
    setResult(null);
    setCurrentStepIndex(0);
    setAutoPlay(false);
    
    // Reduced pre-fetch UI delay
    setTimeout(async () => {
      const mechanism = await solveMechanism(selectedReactant, selectedReagents);
      setResult(mechanism);
      setLoading(false);
      setIsAnimating(false);
      if (speed !== 'instant' && mechanism) setAutoPlay(true);
    }, 200);
  };

  const toggleReagent = (id: string) => {
    setSelectedReagents(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  const filteredReagents = useMemo(() => {
    return activeCategory === 'All' ? REAGENTS : REAGENTS.filter(r => r.category === activeCategory);
  }, [activeCategory]);

  const getActiveSubstituents = () => {
    if (!result) return [];
    const subs: string[] = [];
    if (selectedReagents.some(r => r.includes('nitra'))) subs.push('Nitro');
    if (selectedReagents.some(r => r.includes('bromi'))) subs.push('Bromo');
    if (currentStepIndex < Math.floor(result.steps.length / 2)) return [];
    return subs;
  };

  const categories: (ReactionCategory | 'All')[] = ['All', 'EAS', 'Reductions', 'Oxidations', 'Nitrogen & Diazonium', 'Sidechain', 'Protection'];

  return (
    <div className="min-h-screen flex flex-col bg-[#000000] text-white selection:bg-cyan-500/30 font-['Space_Grotesk']">
      <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 glass-panel sticky top-0 z-50">
        <div className="flex items-center space-x-5">
          <div className="w-14 h-14 bg-gradient-to-br from-cyan-600 via-blue-700 to-purple-800 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.3)] border border-white/10 group">
             <i className="fa-solid fa-atom text-white text-3xl animate-spin-slow"></i>
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tighter leading-none uppercase italic italic-shadow">Quantum<span className="text-cyan-400">Solver</span></h1>
            <p className="text-[10px] text-cyan-500 uppercase font-mono tracking-[0.5em] font-black mt-1">Frontier Orbital Logic v6.0</p>
          </div>
        </div>
        
        <nav className="hidden md:flex items-center space-x-3 bg-white/5 p-2 rounded-2xl border border-white/10">
          {Object.values(LabMode).map((m) => (
            <button key={m} onClick={() => { setMode(m); setResult(null); setAutoPlay(false); }}
              className={`px-8 py-3 rounded-xl text-[11px] font-black transition-all uppercase tracking-widest ${mode === m ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-xl' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}>
              {m.replace('_', ' ')}
            </button>
          ))}
        </nav>

        <div className="hidden lg:flex items-center space-x-10">
           <div className="text-right">
             <div className="flex items-center justify-end space-x-3">
               <span className="text-[11px] text-cyan-400 font-mono font-black uppercase tracking-widest">FMO_GRID_STABLE</span>
               <div className="w-3 h-3 rounded-full bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,1)] animate-pulse"></div>
             </div>
             <p className="text-[9px] text-gray-700 uppercase font-black tracking-[0.3em] mt-1 italic">HPC Node: Gemini-3-Flash-QM</p>
           </div>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
        <div className="lg:col-span-3 border-r border-white/5 bg-[#020202] overflow-y-auto p-12 space-y-12 scrollbar-hide">
          <section>
            <div className="flex items-center space-x-3 mb-10">
              <div className="w-2 h-10 bg-cyan-500 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.6)]"></div>
              <h2 className="text-[14px] font-black text-white/50 uppercase tracking-[0.5em]">Quantum Target</h2>
            </div>
            <div className="space-y-12">
               <div className="space-y-5">
                 <label className="text-[11px] font-black text-gray-600 uppercase tracking-[0.3em]">Molecular template</label>
                 <select value={selectedReactant} onChange={(e) => { setSelectedReactant(e.target.value); setResult(null); setAutoPlay(false); }}
                   className="w-full bg-black border border-white/10 rounded-2xl p-5 text-sm focus:outline-none focus:border-cyan-500/60 appearance-none cursor-pointer transition-all font-bold shadow-inner">
                   <optgroup label="Aromatic Systems">
                     <option>Benzene</option>
                     <option>Toluene</option>
                     <option>Aniline</option>
                     <option>Phenol</option>
                     <option>Chlorobenzene</option>
                   </optgroup>
                   <optgroup label="Heterocyclic & Carbonyl">
                     <option>Pyridine</option>
                     <option>Furan</option>
                     <option>Acetophenone</option>
                     <option>Benzaldehyde</option>
                   </optgroup>
                 </select>
               </div>
               
               <div className="space-y-5">
                 <label className="text-[11px] font-black text-gray-600 uppercase tracking-[0.3em]">Reagent Matrix</label>
                 <div className="flex flex-wrap gap-2 mb-6">
                    {categories.map(cat => (
                      <button key={cat} onClick={() => setActiveCategory(cat)}
                        className={`text-[9px] font-black uppercase px-3 py-1.5 rounded-lg border transition-all ${activeCategory === cat ? 'bg-cyan-500 border-cyan-400 text-black' : 'bg-white/5 border-white/10 text-gray-500 hover:text-white'}`}>
                        {cat}
                      </button>
                    ))}
                 </div>
                 <div className="grid grid-cols-1 gap-3 max-h-[450px] overflow-y-auto pr-3 scrollbar-hide">
                    {filteredReagents.map((reagent) => (
                      <button key={reagent.id} onClick={() => { toggleReagent(reagent.id); setResult(null); setAutoPlay(false); }}
                        className={`text-left p-5 rounded-3xl border transition-all relative overflow-hidden group ${selectedReagents.includes(reagent.id) ? 'border-cyan-500/50 bg-cyan-500/10 text-white shadow-2xl' : 'border-white/5 bg-white/5 text-gray-500 hover:bg-white/10'}`}>
                        <p className="font-black tracking-tight mb-1 uppercase text-[11px]">{reagent.name}</p>
                        <p className={`text-[9px] font-mono tracking-tighter uppercase ${selectedReagents.includes(reagent.id) ? 'text-cyan-400' : 'text-gray-600'}`}>{reagent.action}</p>
                      </button>
                    ))}
                 </div>
               </div>

               <button onClick={handleSimulate} disabled={loading || selectedReagents.length === 0}
                  className="group relative w-full py-6 bg-gradient-to-r from-cyan-600 to-purple-800 rounded-3xl font-black text-white shadow-3xl overflow-hidden disabled:opacity-20 transition-all active:scale-[0.96]">
                 <span className="relative flex items-center justify-center space-x-4 uppercase tracking-[0.4em] text-[12px]">
                   <i className={`fa-solid ${loading ? 'fa-atom fa-spin' : 'fa-wave-square'} text-xl`}></i>
                   <span>{loading ? 'Solving QM...' : 'Compute Transition'}</span>
                 </span>
               </button>
            </div>
          </section>

          <section className="pt-14 border-t border-white/5">
            <h2 className="text-[12px] font-black text-gray-500 uppercase tracking-[0.4em] mb-8">Wavefunction Properties</h2>
            <div className="glass-panel p-8 rounded-[3rem] border-l-[4px] border-cyan-500/60 bg-gradient-to-br from-cyan-900/10 to-transparent relative shadow-inner overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-5"><i className="fa-solid fa-microscope text-5xl"></i></div>
               <div dangerouslySetInnerHTML={{ __html: facts.replace(/\n/g, '<br/>') }} className="text-[12px] text-gray-400 font-bold opacity-90 leading-relaxed italic" />
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 bg-[#000000] relative flex flex-col items-center justify-center overflow-hidden border-r border-white/5">
          <div className="absolute inset-0 pointer-events-none">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(6,182,212,0.1)_0%,_transparent_70%)] opacity-50"></div>
             <div className="absolute inset-0 opacity-[0.02]" style={{ backgroundImage: 'linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)', backgroundSize: '100px 100px' }}></div>
          </div>
          
          <div className="relative z-10 w-full max-w-3xl px-12 text-center">
            <MoleculeCanvas 
               baseType={selectedReactant} 
               substituents={getActiveSubstituents()}
               isAnimating={isAnimating}
               currentStep={result?.steps[currentStepIndex]}
               stepIndex={currentStepIndex}
               is3D={is3D}
            />
            
            <div className={`mt-24 transition-all duration-1000 transform ${isAnimating ? 'opacity-0 scale-90 translate-y-20' : 'opacity-100 translate-y-0'}`}>
              <div className="inline-flex items-center space-x-4 px-8 py-3 bg-black/80 border border-cyan-500/30 rounded-full text-[11px] font-black text-cyan-400 mb-10 uppercase tracking-[0.6em] shadow-2xl backdrop-blur-3xl">
                <span className="w-3 h-3 rounded-full bg-cyan-500 animate-pulse"></span>
                <span>Active Field: {selectedReactant}</span>
              </div>
              <h2 className="text-7xl font-black tracking-tighter mb-10 text-white italic">
                {selectedReactant}
                <span className="mx-8 text-white/10 font-thin not-italic">+</span>
                <span className="bg-clip-text text-transparent bg-gradient-to-br from-cyan-400 via-white to-purple-600">
                  {selectedReagents.length > 0 ? REAGENTS.find(r => r.id === selectedReagents[0])?.name : 'QM_IDLE'}
                </span>
              </h2>
            </div>

            {loading && (
              <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-3xl rounded-[6rem] border border-cyan-500/20 animate-fadeIn">
                 <div className="flex flex-col items-center space-y-12">
                    <div className="relative">
                      <div className="w-64 h-64 border border-cyan-500/10 rounded-full animate-ping"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <i className="fa-solid fa-atom text-6xl text-cyan-500 animate-spin-slow"></i>
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-cyan-400 text-[14px] font-black uppercase tracking-[1.2em] animate-pulse">Computing Matrix</p>
                    </div>
                 </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 bg-[#010101] overflow-y-auto p-14 scrollbar-hide relative border-l border-white/5">
          <header className="mb-14 flex items-center justify-between border-b border-white/10 pb-12">
            <div>
              <h2 className="text-5xl font-black text-white tracking-tighter italic uppercase">Analytics</h2>
              <p className="text-[11px] text-gray-600 uppercase font-mono mt-3 font-black tracking-[0.4em]">Schrödinger Step Visualizer</p>
            </div>
            <button onClick={() => setAutoPlay(!autoPlay)} disabled={!result}
              className={`w-16 h-16 flex items-center justify-center rounded-[2rem] border-2 transition-all ${autoPlay ? 'bg-purple-700 text-white border-purple-400 shadow-3xl scale-110' : 'bg-white/5 border-white/10 text-gray-500 hover:text-white'}`}>
              <i className={`fa-solid ${autoPlay ? 'fa-pause' : 'fa-play'} text-xl`}></i>
            </button>
          </header>

          <ReactionPanel result={result} loading={loading} currentStepIndex={currentStepIndex} onStepSelect={setCurrentStepIndex} speed={speed} setSpeed={setSpeed} is3D={is3D} setIs3D={setIs3D} />
        </div>
      </main>

      <footer className="h-16 border-t border-white/10 bg-black px-12 flex items-center justify-between text-[11px] font-mono text-gray-500 z-50">
        <div className="flex items-center space-x-16">
          <span className="flex items-center space-x-6">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,1)]"></span>
            </span>
            <span className="tracking-[0.6em] font-black text-white/90 uppercase">Quantum_Cloud_Linked</span>
          </span>
          <span className="hidden sm:inline opacity-30 font-black">SOLVER_ENGINE: v6.0-FMO</span>
        </div>
        <div className="flex items-center space-x-12">
          <span className="text-white/20 uppercase font-black tracking-[0.5em]">Gemini_3_Flash_Quantum_API</span>
        </div>
      </footer>
      
      <style>{`
        .animate-spin-slow { animation: spin 10s linear infinite; }
        .italic-shadow { text-shadow: 4px 4px 15px rgba(0,0,0,0.8); }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .animate-fadeIn { animation: fadeIn 0.8s ease-out; }
        .transform-style-3d { transform-style: preserve-3d; }
      `}</style>
    </div>
  );
};

export default App;
