
import React, { useEffect, useState, useRef } from 'react';
import { BENZENE_SVG, NITRO_GROUP_SVG, BROMO_GROUP_SVG, DIENE_SVG } from '../constants';
import { ReactionStep } from '../types';

interface MoleculeCanvasProps {
  baseType: string;
  substituents: string[];
  isAnimating: boolean;
  currentStep?: ReactionStep;
  stepIndex: number;
  is3D: boolean;
}

const MoleculeCanvas: React.FC<MoleculeCanvasProps> = ({ baseType, substituents, isAnimating, currentStep, stepIndex, is3D }) => {
  const [arrowProgress, setArrowProgress] = useState(0);
  const [rotation, setRotation] = useState({ x: 22, y: -12 });
  const [isDragging, setIsDragging] = useState(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Trigger arrow animation on step change
  useEffect(() => {
    setArrowProgress(0);
    if (currentStep) {
      // Reduced delay before starting the transition
      const timer = setTimeout(() => setArrowProgress(1), 20);
      return () => clearTimeout(timer);
    }
  }, [stepIndex, currentStep]);

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    if (!is3D) return;
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    lastMousePos.current = { x: clientX, y: clientY };
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDragging || !is3D) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

    const deltaX = clientX - lastMousePos.current.x;
    const deltaY = clientY - lastMousePos.current.y;

    setRotation(prev => ({
      x: prev.x - deltaY * 0.4,
      y: prev.y + deltaX * 0.4
    }));

    lastMousePos.current = { x: clientX, y: clientY };
  };

  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    const handleGlobalUp = () => setIsDragging(false);
    window.addEventListener('mouseup', handleGlobalUp);
    window.addEventListener('touchend', handleGlobalUp);
    return () => {
      window.removeEventListener('mouseup', handleGlobalUp);
      window.removeEventListener('touchend', handleGlobalUp);
    };
  }, []);

  const resetRotation = () => setRotation({ x: 22, y: -12 });

  const renderOrbitalLobe = (cx: number, cy: number, color: string, phase: 'top' | 'bottom') => {
    const zOffset = phase === 'top' ? 25 : -25;
    return (
      <g transform={`translate(${cx}, ${cy})`} className="opacity-30">
        <ellipse 
          rx="7" ry="12" 
          fill={color} 
          className="animate-pulse"
          style={{ 
            transform: `translateZ(${zOffset}px)`, 
            filter: 'blur(5px)',
            transition: 'all 0.3s ease-in-out' // Snappier orbital transitions
          }} 
        />
      </g>
    );
  };

  const renderCurlyArrow = (from: { x: number, y: number }, to: { x: number, y: number }, key: number) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    const curveMagnitude = Math.min(dist * 0.5, 30);
    const midX = from.x + dx / 2 - (dy / dist) * curveMagnitude;
    const midY = from.y + dy / 2 + (dx / dist) * curveMagnitude;
    const path = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
    
    return (
      <g key={`${key}-${stepIndex}`}>
        <defs>
          <filter id={`glow-${key}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        <g transform={`translate(${from.x}, ${from.y})`}>
          <circle r="4" className="fill-cyan-400/40 animate-ping" />
          <circle r="2.5" className="fill-cyan-300 shadow-[0_0_10px_#22d3ee]" />
        </g>

        <g transform={`translate(${to.x}, ${to.y})`}>
          <circle r="5" className="fill-none stroke-purple-500/20 stroke-dashed animate-[spin_5s_linear_infinite]" strokeDasharray="3,2" />
          <circle r="1.5" className="fill-purple-400 opacity-60" />
        </g>

        <path
          d={path}
          fill="none"
          stroke="#a855f7"
          strokeWidth="4"
          strokeLinecap="round"
          strokeOpacity={arrowProgress * 0.15}
          className="transition-opacity duration-300" // Faster fade
        />
        
        <path
          d={path}
          fill="none"
          stroke="url(#arrowGradient)"
          strokeWidth="2.5"
          strokeDasharray="200"
          strokeDashoffset={200 - arrowProgress * 200}
          strokeLinecap="round"
          style={{ 
            transition: 'stroke-dashoffset 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', // Snappier movement
            filter: `url(#glow-${key})`
          }}
          markerEnd={`url(#arrowhead)`}
        />

        {arrowProgress === 1 && (
          <g transform={`translate(${to.x}, ${to.y})`}>
             <circle r="0" className="fill-white/40">
               <animate attributeName="r" from="0" to="20" dur="0.4s" fill="freeze" />
               <animate attributeName="opacity" from="1" to="0" dur="0.4s" fill="freeze" />
             </circle>
             <circle r="2" className="fill-cyan-400 animate-pulse shadow-[0_0_15px_#22d3ee]" />
          </g>
        )}
      </g>
    );
  };

  const isPericyclic = baseType.toLowerCase().includes('diene') || baseType.toLowerCase().includes('cyclopentadiene');

  return (
    <div 
      className={`relative w-96 h-96 mx-auto transition-all duration-400 perspective-[1200px] ${
        isAnimating ? 'scale-110 blur-[1px]' : 'scale-100 blur-0'
      } ${is3D ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
      ref={containerRef}
    >
      {is3D && (
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-3 pointer-events-none z-50">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-black text-cyan-400/80 uppercase tracking-[0.5em] drop-shadow-lg">Quantum Field Orbiting</span>
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping"></div>
          </div>
          <button 
            onClick={(e) => { e.stopPropagation(); resetRotation(); }} 
            className="pointer-events-auto bg-black/60 backdrop-blur-xl hover:bg-white/10 border border-cyan-500/30 rounded-full w-12 h-12 flex items-center justify-center transition-all group shadow-[0_0_30px_rgba(34,211,238,0.2)]"
            title="Reset View"
          >
            <i className="fa-solid fa-atom text-sm text-cyan-400 group-hover:rotate-180 transition-transform duration-700"></i>
          </button>
        </div>
      )}

      <div 
        className="w-full h-full relative transform-style-3d transition-transform duration-400 ease-out"
        style={{ transform: is3D ? `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` : 'none' }}
      >
        <div className="absolute inset-0 bg-cyan-500/5 rounded-full blur-[100px] opacity-10 transform-translate-z-[-120px] animate-pulse"></div>
        <div className="absolute inset-0 bg-purple-500/5 rounded-full blur-[120px] opacity-10 transform-translate-z-[120px] animate-[pulse_4s_infinite]"></div>

        {baseType.toLowerCase() === 'benzene' && (
          <g className="absolute inset-0 pointer-events-none transform-translate-z-[-30px]">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              <circle cx="50" cy="50" r="30" fill="none" stroke="#22d3ee" strokeWidth="12" strokeOpacity="0.03" className="animate-pulse" />
              {[10, 30, 70, 90, 70, 30].map((y, i) => {
                const x = [50, 85, 85, 50, 15, 15][i];
                return (
                  <React.Fragment key={i}>
                    {renderOrbitalLobe(x, y, i % 2 === 0 ? '#22d3ee' : '#a855f7', 'top')}
                    {renderOrbitalLobe(x, y, i % 2 === 0 ? '#a855f7' : '#22d3ee', 'bottom')}
                  </React.Fragment>
                );
              })}
            </svg>
          </g>
        )}

        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full pointer-events-none z-40 transform-translate-z-[70px]">
          <defs>
            <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
            <marker id="arrowhead" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
              <path d="M 0 0 L 10 4 L 0 8 C 1 4 1 4 0 0" fill="#d946ef" />
            </marker>
          </defs>
          {currentStep?.arrows?.map((arrow, idx) => renderCurlyArrow(arrow.from, arrow.to, idx))}
        </svg>

        <div className={`absolute inset-0 flex items-center justify-center p-10 transform-translate-z-[0px] transition-all duration-400 ${isAnimating ? 'scale-90 opacity-40 blur-sm' : 'scale-100 opacity-100'}`}>
          {baseType.toLowerCase() === 'benzene' ? (
            <div className="relative w-full h-full">
               <div className={`transition-all duration-400 ${stepIndex % 2 === 0 ? 'scale-100 rotate-0' : 'scale-[1.04] rotate-1'}`}>
                  {BENZENE_SVG}
               </div>
               <div className="absolute inset-0">
                {substituents.map((s, idx) => (
                  <div key={idx} className="absolute inset-0 transition-all duration-400 transform-translate-z-[40px]"
                    style={{ 
                      transform: stepIndex > 0 ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0)', 
                      opacity: stepIndex > 0 ? 1 : 0 
                    }}>
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {s.toLowerCase().includes('nitro') && NITRO_GROUP_SVG}
                      {s.toLowerCase().includes('bromo') && BROMO_GROUP_SVG}
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          ) : isPericyclic ? (
            <div className="relative w-72 h-72 flex items-center justify-center bg-cyan-950/30 border border-cyan-500/40 rounded-full shadow-[0_0_80px_rgba(34,211,238,0.25)] backdrop-blur-2xl animate-pulse">
               {DIENE_SVG}
               <div className="absolute -top-8 bg-gradient-to-r from-purple-700 via-blue-600 to-cyan-500 text-[11px] font-black px-6 py-2 rounded-full uppercase tracking-widest shadow-3xl border border-white/10 italic">Suprafacial Symmetry Active</div>
            </div>
          ) : (
             <div className="flex flex-col items-center justify-center w-72 h-72 rounded-full bg-gradient-to-br from-cyan-950/80 via-black to-purple-950/60 border border-white/10 shadow-inner group overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.4),transparent)] opacity-30 group-hover:opacity-60 transition-opacity"></div>
                <div className="relative z-10 flex flex-col items-center">
                  <span className="text-9xl text-cyan-400 font-black mb-2 drop-shadow-[0_0_40px_rgba(34,211,238,0.6)] transition-transform group-hover:scale-110 duration-700">⌬</span>
                  <span className="text-[14px] uppercase tracking-[0.6em] text-cyan-50 font-black drop-shadow-2xl">{baseType}</span>
                </div>
             </div>
          )}
        </div>

        <div className="absolute inset-0 border border-cyan-500/5 rounded-full transform-translate-z-[-80px] scale-150 animate-spin [animation-duration:20s] opacity-20"></div>
        <div className="absolute inset-0 border border-purple-500/5 rounded-full transform-translate-z-[80px] scale-130 animate-reverse-spin [animation-duration:30s] opacity-15"></div>
      </div>
    </div>
  );
};

export default MoleculeCanvas;
