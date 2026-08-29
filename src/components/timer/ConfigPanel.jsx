import React, { useState } from 'react';
import { useTimer } from '../../context/TimerContext';
import { Settings, Clock, RotateCcw, PawPrint, Hourglass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ConfigPanel = ({ isDark }) => {
  const { 
    mode, 
    updateStudyConfig, 
    setMaxCycles, 
    maxCycles, 
    studyConfig, 
    timerConfig,
    updateTimerConfig,
    animationsEnabled, 
    setAnimationsEnabled 
  } = useTimer();

  // Study mode custom state
  const [isStudyCustom, setIsStudyCustom] = useState(false);
  const [customStudy, setCustomStudy] = useState(String(Math.floor(studyConfig.studyTime / 60)));
  const [customBreak, setCustomBreak] = useState(String(Math.floor(studyConfig.breakTime / 60)));

  // Timer mode custom state
  const [isTimerCustom, setIsTimerCustom] = useState(false);
  const [customTimer, setCustomTimer] = useState(String(Math.floor((timerConfig?.duration || 300) / 60)));

  if (mode === 'stopwatch') return null;

  const textColor = isDark ? 'text-cat-cream' : 'text-cat-dark';
  const mutedText = isDark ? 'text-white/60' : 'text-black/50';
  const panelBg = isDark ? 'bg-black/40 border-white/10' : 'bg-white/30 border-white/40';

  // --- STUDY MODE CONFIG ---
  if (mode === 'study') {
    const isPreset15 = studyConfig.studyTime === 15 * 60 && studyConfig.breakTime === 5 * 60;
    const isPreset30 = studyConfig.studyTime === 30 * 60 && studyConfig.breakTime === 10 * 60;
    const activeTab = isStudyCustom ? 'custom' : (isPreset30 ? '30m' : (isPreset15 ? '15m' : 'custom'));

    const handleStudyChange = (val) => {
      setCustomStudy(val);
      const s = parseInt(val, 10);
      const b = parseInt(customBreak, 10) || 5;
      if (!isNaN(s) && s > 0) {
        updateStudyConfig(s, b);
      }
    };

    const handleBreakChange = (val) => {
      setCustomBreak(val);
      const s = parseInt(customStudy, 10) || 25;
      const b = parseInt(val, 10);
      if (!isNaN(b) && b > 0) {
        updateStudyConfig(s, b);
      }
    };

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full max-w-lg mx-auto rounded-[3rem] px-5 py-4 backdrop-blur-xl shadow-2xl border ${panelBg} relative overflow-hidden group`}
      >
        {/* Decorative gradient orb */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cat-pink opacity-20 blur-[50px] group-hover:opacity-40 transition-opacity duration-700 pointer-events-none" />

        <div className={`flex items-center justify-between mb-2 drop-shadow-sm ${textColor}`}>
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-xl ${isDark ? 'bg-white/10' : 'bg-black/5'}`}>
              <Settings size={18} className={isDark ? 'text-cat-cream' : 'text-cat-accent'} />
            </div>
            <h2 className="text-lg font-extrabold tracking-tight">Plan de Estudio</h2>
          </div>
          
          {/* Animation Toggle */}
          <button 
            onClick={() => setAnimationsEnabled(!animationsEnabled)}
            aria-label={animationsEnabled ? "Desactivar animaciones espaciales" : "Activar animaciones espaciales"}
            className={`p-2 rounded-xl transition-colors ${animationsEnabled ? (isDark ? 'bg-white/20 text-white' : 'bg-cat-accent/20 text-cat-accent') : (isDark ? 'bg-black/40 text-white/40' : 'bg-black/5 text-black/40')}`}
            title={animationsEnabled ? "Desactivar animaciones espaciales" : "Activar animaciones espaciales"}
          >
            {animationsEnabled ? <PawPrint size={16} aria-hidden="true" /> : <div className="relative"><PawPrint size={16} className="opacity-50" aria-hidden="true" /><div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-0.5 bg-current rotate-45" /></div></div>}
          </button>
        </div>
        
        <div className="space-y-2 relative z-10">
          
          {/* Animated Segmented Control for Presets */}
          <div className="space-y-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${mutedText} flex items-center gap-1`}>
              <Clock size={12} aria-hidden="true" /> Bloques de Tiempo
            </label>
            <div className="relative">
              {/* Presets Segmented Control */}
              <motion.div 
                role="group"
                aria-label="Preajustes de tiempo"
                className={`flex p-1 rounded-[1.25rem] backdrop-blur-sm shadow-md ${isDark ? 'bg-black/30 border border-white/10' : 'bg-white/40 border border-white/40'} relative`}
              >
                {[
                  { id: '15m', label: '15m / 5m', action: () => { setIsStudyCustom(false); updateStudyConfig(15, 5); } },
                  { id: '30m', label: '30m / 10m', action: () => { setIsStudyCustom(false); updateStudyConfig(30, 10); } },
                  { id: 'custom', label: 'Custom', action: () => setIsStudyCustom(true) }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={tab.action}
                    aria-pressed={activeTab === tab.id}
                    aria-label={`Seleccionar bloque ${tab.label}`}
                    className={`relative flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-300 z-10 ${
                      activeTab === tab.id 
                        ? (isDark ? 'text-gray-900' : 'text-cat-brown') 
                        : (isDark ? 'text-white/80 hover:bg-white/10' : 'text-cat-dark/80 hover:bg-white/30')
                    }`}
                  >
                    {activeTab === tab.id && (
                      <motion.div
                        layoutId="activeStudyTabIndicator"
                        className={`absolute inset-0 rounded-xl shadow-md -z-10 ${isDark ? 'bg-white/90 border border-white' : 'bg-white/90 border border-white/60'}`}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                    {tab.label}
                  </button>
                ))}
              </motion.div>

              {/* Custom Input Fields (Live instant updates without confirm button) */}
              <AnimatePresence>
                {isStudyCustom && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0, scale: 0.95 }}
                    animate={{ opacity: 1, height: 'auto', scale: 1 }}
                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                    className="grid grid-cols-2 gap-3 mt-2 overflow-hidden"
                  >
                    <div>
                      <label htmlFor="custom-study-input" className={`block text-[10px] font-bold mb-1 uppercase tracking-wider ${mutedText}`}>
                        Estudio (min)
                      </label>
                      <input 
                        id="custom-study-input"
                        type="number" 
                        min="1"
                        max="180"
                        aria-label="Minutos de estudio personalizados"
                        value={customStudy}
                        onChange={(e) => handleStudyChange(e.target.value)}
                        placeholder="25"
                        className={`w-full rounded-xl px-3 py-2 text-sm font-bold outline-none border-2 transition-all ${isDark ? 'bg-black/40 border-white/10 text-white focus:border-cat-accent' : 'bg-white/70 border-white text-cat-dark focus:border-cat-accent'}`}
                      />
                    </div>
                    <div>
                      <label htmlFor="custom-break-input" className={`block text-[10px] font-bold mb-1 uppercase tracking-wider ${mutedText}`}>
                        Recreo (min)
                      </label>
                      <input 
                        id="custom-break-input"
                        type="number" 
                        min="1"
                        max="60"
                        aria-label="Minutos de recreo personalizados"
                        value={customBreak}
                        onChange={(e) => handleBreakChange(e.target.value)}
                        placeholder="5"
                        className={`w-full rounded-xl px-3 py-2 text-sm font-bold outline-none border-2 transition-all ${isDark ? 'bg-black/40 border-white/10 text-white focus:border-cat-accent' : 'bg-white/70 border-white text-cat-dark focus:border-cat-accent'}`}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Cycle Config */}
          <div className="space-y-2 pt-2">
            <label className={`block text-xs font-bold uppercase tracking-wider ${mutedText} flex items-center gap-1`}>
              <RotateCcw size={12} aria-hidden="true" /> Ciclos de repetición
            </label>
            <div 
              role="group"
              aria-label="Seleccionar ciclos de repetición"
              className={`flex p-1 rounded-[1.25rem] backdrop-blur-sm shadow-md mt-3 ${isDark ? 'bg-black/30 border border-white/10' : 'bg-white/40 border border-white/40'} relative`}
            >
              {['2', '3', '4', 'infinity'].map(val => {
                const isSelected = maxCycles === val;
                const displayVal = val === 'infinity' ? '∞' : val;
                const accessibleLabel = val === 'infinity' ? 'Ciclos infinitos' : `${val} ciclos`;
                return (
                  <button
                    key={val}
                    onClick={() => setMaxCycles(val)}
                    aria-pressed={isSelected}
                    aria-label={accessibleLabel}
                    className={`relative flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-base font-bold transition-all duration-300 z-10 group ${
                      isSelected 
                        ? (isDark ? 'text-gray-900' : 'text-cat-brown') 
                        : (isDark ? 'text-white/80 hover:bg-white/10' : 'text-cat-dark/80 hover:bg-white/30')
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="activeCycleIndicator"
                        className={`absolute inset-0 rounded-xl shadow-md -z-10 ${isDark ? 'bg-white/90 border border-white' : 'bg-white/90 border border-white/60'}`}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      />
                    )}
                    <PawPrint 
                      size={18} 
                      strokeWidth={2.5}
                      aria-hidden="true"
                      className={`transition-transform duration-300 ${isSelected ? 'scale-110' : 'opacity-70 group-hover:scale-110'}`} 
                    />
                    <span>
                      {displayVal}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          
        </div>
      </motion.div>
    );
  }

  // --- TIMER MODE CONFIG ---
  if (mode === 'timer') {
    const currentMins = Math.floor((timerConfig?.duration || 300) / 60);
    const presets = [
      { id: '1m', label: '1m', mins: 1 },
      { id: '5m', label: '5m', mins: 5 },
      { id: '10m', label: '10m', mins: 10 },
      { id: '15m', label: '15m', mins: 15 },
      { id: '25m', label: '25m', mins: 25 },
      { id: 'custom', label: 'Custom' }
    ];

    const isCurrentInPresets = presets.some(p => p.mins === currentMins);
    const activeTab = isTimerCustom ? 'custom' : (isCurrentInPresets ? `${currentMins}m` : 'custom');

    const handleTimerChange = (val) => {
      setCustomTimer(val);
      const m = parseInt(val, 10);
      if (!isNaN(m) && m > 0) {
        updateTimerConfig(m);
      }
    };

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`w-full max-w-lg mx-auto rounded-[3rem] px-5 py-4 backdrop-blur-xl shadow-2xl border ${panelBg} relative overflow-hidden group`}
      >
        {/* Decorative gradient orb */}
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cat-peach opacity-20 blur-[50px] group-hover:opacity-40 transition-opacity duration-700 pointer-events-none" />

        <div className={`flex items-center justify-between mb-3 drop-shadow-sm ${textColor}`}>
          <div className="flex items-center gap-2">
            <div className={`p-1.5 rounded-xl ${isDark ? 'bg-white/10' : 'bg-black/5'}`}>
              <Hourglass size={18} className={isDark ? 'text-cat-cream' : 'text-cat-accent'} />
            </div>
            <h2 className="text-lg font-extrabold tracking-tight">Duración del Temporizador</h2>
          </div>
        </div>

        <div className="space-y-3 relative z-10">
          <div 
            role="group"
            aria-label="Seleccionar tiempo del temporizador"
            className={`flex p-1 rounded-[1.25rem] backdrop-blur-sm shadow-md ${isDark ? 'bg-black/30 border border-white/10' : 'bg-white/40 border border-white/40'} relative`}
          >
            {presets.map((preset) => {
              const isActive = activeTab === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => {
                    if (preset.id === 'custom') {
                      setIsTimerCustom(true);
                    } else {
                      setIsTimerCustom(false);
                      setCustomTimer(String(preset.mins));
                      updateTimerConfig(preset.mins);
                    }
                  }}
                  aria-pressed={isActive}
                  aria-label={`Fijar temporizador a ${preset.label}`}
                  className={`relative flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 z-10 ${
                    isActive 
                      ? (isDark ? 'text-gray-900' : 'text-cat-brown') 
                      : (isDark ? 'text-white/80 hover:bg-white/10' : 'text-cat-dark/80 hover:bg-white/30')
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeTimerTabIndicator"
                      className={`absolute inset-0 rounded-xl shadow-md -z-10 ${isDark ? 'bg-white/90 border border-white' : 'bg-white/90 border border-white/60'}`}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Custom Timer Input (Live instant updates without confirm button) */}
          <AnimatePresence>
            {isTimerCustom && (
              <motion.div 
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                className="mt-2 overflow-hidden"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label htmlFor="custom-timer-input" className={`block text-[10px] font-bold mb-1 uppercase tracking-wider ${mutedText}`}>
                      Tiempo Personalizado (minutos)
                    </label>
                    <input 
                      id="custom-timer-input"
                      type="number" 
                      min="1"
                      max="180"
                      aria-label="Minutos personalizados para el temporizador"
                      value={customTimer}
                      onChange={(e) => handleTimerChange(e.target.value)}
                      placeholder="10"
                      className={`w-full rounded-xl px-3 py-2 text-sm font-bold outline-none border-2 transition-all ${isDark ? 'bg-black/40 border-white/10 text-white focus:border-cat-accent' : 'bg-white/70 border-white text-cat-dark focus:border-cat-accent'}`}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  }

  return null;
};
