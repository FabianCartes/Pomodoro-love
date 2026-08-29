import React, { useEffect, useState } from 'react';
import { useTimer } from '../../context/TimerContext';
import { Play, Pause, RotateCcw, Maximize2, ExternalLink, PawPrint, Sun, Rocket } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChromaKeyImage } from '../scene/ChromaKeyImage';
import { ChromaKeyVideo } from '../scene/ChromaKeyVideo';
import { createPortal } from 'react-dom';

const MINI_SPEED_LINES = Array.from({ length: 14 }).map(() => ({
  left: `${Math.random() * 100}%`,
  top: `-${Math.random() * 100}%`,
  height: `${Math.random() * 30 + 15}px`,
  animationDuration: `${Math.random() * 0.4 + 0.25}s`,
  animationDelay: `${Math.random() * 1}s`,
  opacity: Math.random() * 0.5 + 0.2
}));

const MINI_FIRE_PARTICLES = Array.from({ length: 10 }).map(() => ({
  left: `${50 + (Math.random() * 30 - 15)}%`,
  animationDuration: `${0.2 + Math.random() * 0.25}s`,
  animationDelay: `${Math.random() * 0.25}s`
}));

const SPACE_STARS = Array.from({ length: 55 }).map((_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  size: Math.random() * 2.5 + 1,
  color: ['#ffffff', '#ffd900', '#00ffea', '#ff00ea', '#ff8800', '#23ff4b', '#70a5ff'][Math.floor(Math.random() * 7)],
  duration: `${(Math.random() * 2 + 1.2).toFixed(1)}s`,
  delay: `${(Math.random() * 2).toFixed(1)}s`,
}));

export const MiniPlayer = ({ isDark, onToggleTheme }) => {
  const { 
    mode, 
    timeRemaining, 
    elapsedTime, 
    currentPhase, 
    currentCycle, 
    maxCycles, 
    isActive, 
    toggleTimer, 
    resetTimer, 
    progressPercentage,
    isTransitioning,
    transitionMessage,
    isMiniMode,
    setIsMiniMode
  } = useTimer();

  const [pipWindow, setPipWindow] = useState(null);
  const [isPipSupported, setIsPipSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'documentPictureInPicture' in window) {
      setIsPipSupported(true);
    }
  }, []);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const displayTime = mode === 'stopwatch' ? Math.floor(elapsedTime / 1000) : timeRemaining;
  const milliseconds = mode === 'stopwatch' ? Math.floor((elapsedTime % 1000) / 10) : 0;
  
  // Normalized progress (0 to 1) and integer percentage (0 to 100)
  const progressRatio = progressPercentage ? Math.max(0, Math.min(1, progressPercentage / 100)) : 0;
  const progressPercent = Math.max(0, Math.min(100, Math.round(progressPercentage || 0)));

  // Curve Math for Rocket Cat in Mini format
  const bottomPos = 6 + (progressRatio * 68); // Starts at 6% from bottom, ends at 74%
  const rightPos = 6 + (Math.pow(progressRatio, 1.5) * 58); // Starts at 6% from right, ends at 64%
  const scale = 0.45 + (progressRatio * 0.35); // Scale from 0.45 to 0.8
  const rotation = -30 + (progressRatio * 15);

  // Request Native OS Picture-in-Picture window
  const openOSPiP = async () => {
    if (!('documentPictureInPicture' in window)) {
      setIsMiniMode(true);
      return;
    }

    try {
      if (pipWindow) {
        pipWindow.close();
        setPipWindow(null);
        return;
      }

      const win = await window.documentPictureInPicture.requestWindow({
        width: 340,
        height: 360,
      });

      // 1. Enforce strict full-height resets for html, body and root containers
      const baseResetStyle = win.document.createElement('style');
      baseResetStyle.textContent = `
        *, *::before, *::after {
          box-sizing: border-box;
        }
        html, body {
          width: 100% !important;
          height: 100% !important;
          min-height: 100vh !important;
          margin: 0 !important;
          padding: 0 !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          background-color: ${isDark ? '#0d0b14' : '#fff9f5'} !important;
          font-family: 'Nunito', 'Quicksand', sans-serif !important;
          user-select: none !important;
        }
        body > div {
          width: 100% !important;
          height: 100% !important;
          flex: 1 1 auto !important;
          display: flex !important;
          flex-direction: column !important;
        }
      `;
      win.document.head.appendChild(baseResetStyle);

      // 2. Copy all style tags and link stylesheets from parent document
      document.querySelectorAll('style, link[rel="stylesheet"], link[rel="preconnect"]').forEach((el) => {
        try {
          win.document.head.appendChild(el.cloneNode(true));
        } catch (e) {
          console.warn("Could not copy link/style:", e);
        }
      });

      // 3. Copy CSS rules from document stylesheets
      [...document.styleSheets].forEach((styleSheet) => {
        try {
          if (!styleSheet.href && styleSheet.cssRules) {
            const style = win.document.createElement('style');
            [...styleSheet.cssRules].forEach((rule) => {
              style.appendChild(win.document.createTextNode(rule.cssText));
            });
            win.document.head.appendChild(style);
          }
        } catch (e) {
          console.warn("PiP style copy:", e);
        }
      });

      win.document.documentElement.className = document.documentElement.className;
      win.document.body.className = `font-sans select-none ${isDark ? 'text-white' : 'text-gray-900'}`;

      win.addEventListener('pagehide', () => {
        setPipWindow(null);
      });

      setPipWindow(win);
      setIsMiniMode(false);
    } catch (err) {
      console.warn("Failed to open OS PiP window:", err);
      setIsMiniMode(true);
    }
  };

  const closeOSPiP = () => {
    if (pipWindow) {
      pipWindow.close();
      setPipWindow(null);
    }
  };

  const renderContent = (isFloatingOS = false) => {
    const isBreak = mode === 'study' && currentPhase === 'break';

    return (
      <div 
        className={`w-full h-full relative flex flex-col justify-between overflow-hidden transition-colors duration-500 ${
          isFloatingOS 
            ? (isDark ? 'bg-[#0f0c1a] text-white rounded-none min-h-screen' : 'bg-[#fff5ee] text-cat-dark rounded-none min-h-screen') 
            : (isDark ? 'bg-black/90 border border-white/20 text-white rounded-[2rem] shadow-2xl' : 'bg-white/95 border border-white/70 text-cat-dark backdrop-blur-xl rounded-[2rem] shadow-2xl')
        }`}
        style={{ 
          fontFamily: "'Nunito', 'Quicksand', sans-serif",
          width: '100%',
          height: '100%',
          minHeight: isFloatingOS ? '100vh' : '100%'
        }}
      >
        {/* ========================================================================= */}
        {/* 1. SCENE CONTENT (FULL BLEED BEHIND CONTROLS) */}
        {/* ========================================================================= */}
        
        {/* CASE A: SPACE BREAK - FULL BLEED GALAXY + TWINKLING STARS + DANCING CAT */}
        {isBreak ? (
          <div className="absolute inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#060012] via-[#110526] to-[#030008] flex flex-col items-center justify-center">
            {/* Colorful Galaxy Nebula Glows */}
            <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-purple-600/25 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-56 h-56 rounded-full bg-indigo-600/25 blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 left-1/4 w-32 h-32 rounded-full bg-pink-500/15 blur-2xl pointer-events-none" />

            {/* Twinkling Starfield across 100% of the widget */}
            {SPACE_STARS.map((star) => (
              <div
                key={`mini-star-${star.id}`}
                className="absolute rounded-full pointer-events-none animate-twinkle"
                style={{
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  backgroundColor: star.color,
                  boxShadow: star.size > 2 ? `0 0 6px 1px ${star.color}` : 'none',
                  '--twinkle-duration': star.duration,
                  '--twinkle-delay': star.delay
                }}
              />
            ))}

            {/* Space Break Dancing Cat */}
            <div className="relative z-10 w-36 h-36 flex items-center justify-center drop-shadow-[0_0_25px_rgba(255,255,255,0.3)]">
              <ChromaKeyVideo src="/assets/cat-green.mp4" className="w-full h-full scale-125" />
            </div>

            {/* Glowing Space Break Timer Countdown */}
            <div 
              className="relative z-10 font-mono text-3xl font-black text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.7)] mt-[-8px]"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {formatTime(displayTime)}
            </div>
          </div>
        ) : mode === 'study' ? (
          /* CASE B: STUDY MODE - EXACT PROGRESSIVE SCENE IN MINIATURE (NO NUMBER TIMER, ONLY PERCENTAGE) */
          <div className={`absolute inset-0 z-0 overflow-hidden ${isDark ? 'bg-black/30' : 'bg-white/30'}`}>
            
            {/* Top Space Shadow */}
            <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-black/80 via-black/30 to-transparent z-0 pointer-events-none" />

            {/* Surface Floor with Craters */}
            <div className={`absolute bottom-0 left-0 w-full h-16 z-0 ${isFloatingOS ? 'rounded-none' : 'rounded-b-[2rem]'} ${isDark ? 'bg-cat-brown' : 'bg-[#e5a07c]'} shadow-[inset_0_5px_10px_rgba(0,0,0,0.2)]`}>
              <div className="w-full h-1 bg-black/10 absolute top-0" />
              <div className="absolute top-3 left-6 w-5 h-2 rounded-full bg-black/10" />
              <div className="absolute top-6 right-10 w-7 h-2.5 rounded-full bg-black/10" />
              <div className="absolute top-8 left-1/3 w-4 h-1.5 rounded-full bg-black/10" />
            </div>

            {/* Speed Lines */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-40">
              {MINI_SPEED_LINES.map((style, i) => (
                <div
                  key={`mini-line-${i}`}
                  className="absolute w-[1.5px] bg-white rounded-full animate-fast-fall"
                  style={style}
                />
              ))}
            </div>

            {/* Giant Center Watermark Percentage ONLY (No numerical countdown timer) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
              <span className={`text-6xl font-black font-mono tracking-tighter drop-shadow-md ${isDark ? 'text-white/25' : 'text-cat-dark/15'}`}>
                {progressPercent}%
              </span>
            </div>

            {/* Smoke Trail */}
            {Array.from({ length: 16 }).map((_, i) => {
              const puffP = i / 16;
              if (progressRatio < puffP) return null;
              const pBottom = 6 + (puffP * 68);
              const pRight = 6 + (Math.pow(puffP, 1.5) * 58);
              const age = progressRatio - puffP;
              const opacity = Math.max(0, 0.4 - (age * 1.5));
              const puffScale = 0.4 + (age * 2.5);

              return (
                <div
                  key={`mini-puff-${i}`}
                  className="absolute w-8 h-8 rounded-full bg-white blur-sm pointer-events-none z-0"
                  style={{
                    bottom: `calc(${pBottom}% + 15px)`,
                    right: `calc(${pRight}% + 15px)`,
                    transform: `scale(${puffScale})`,
                    opacity: opacity,
                    transition: 'opacity 0.2s linear, transform 0.2s linear'
                  }}
                />
              );
            })}

            {/* Ascending Rocket Cat */}
            <div
              className="absolute w-24 h-24 flex items-center justify-center z-10"
              style={{
                bottom: `${bottomPos}%`,
                right: `${rightPos}%`,
                transform: `scale(${scale}) rotate(${rotation}deg)`,
                transition: 'bottom 1s linear, right 1s linear, transform 1s linear'
              }}
            >
              <motion.div
                animate={{
                  y: [0, -2, 2, 0],
                  x: [0, 1.5, -1.5, 0]
                }}
                transition={{
                  duration: 0.3,
                  repeat: Infinity,
                  repeatType: 'loop',
                  ease: 'linear'
                }}
                className="relative w-full h-full drop-shadow-[0_8px_20px_rgba(255,100,0,0.7)]"
              >
                {/* Fire exhaust particles */}
                <div className="absolute bottom-[10%] left-[25%] right-[25%] h-8 flex justify-center overflow-visible pointer-events-none z-0">
                  {MINI_FIRE_PARTICLES.map((style, i) => (
                    <div
                      key={`mini-fire-${i}`}
                      className="absolute w-2 h-2 bg-yellow-400 rounded-full mix-blend-screen"
                      style={{
                        top: '0px',
                        boxShadow: '0 0 6px 3px rgba(255,100,0,0.8)',
                        animation: `fast-fall ${style.animationDuration} linear infinite`,
                        animationDelay: style.animationDelay,
                        left: style.left
                      }}
                    />
                  ))}
                </div>

                <div className="relative w-full h-full z-10 rotate-[35deg] origin-center -translate-x-2">
                  <ChromaKeyImage src="/assets/gato-cohete.png" className="w-full h-full scale-110" />
                </div>
              </motion.div>
            </div>

          </div>
        ) : (
          /* CASE C: TIMER / STOPWATCH - Clean Circular View */
          <div className="absolute inset-0 z-0 flex flex-col items-center justify-center">
            <div className="font-mono text-4xl font-black tracking-tight flex items-baseline drop-shadow-md" style={{ fontVariantNumeric: 'tabular-nums' }}>
              {formatTime(displayTime)}
              {mode === 'stopwatch' && (
                <span className="text-xl text-orange-400 opacity-80 ml-1">
                  .{milliseconds.toString().padStart(2, '0')}
                </span>
              )}
            </div>
            <span className="text-xs font-bold opacity-60 mt-1">
              {isActive ? 'en progreso...' : 'en pausa'}
            </span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* 2. FLOATING HEADER OVERLAY */}
        {/* ========================================================================= */}
        <div className="relative z-20 flex items-center justify-between p-3 pointer-events-auto">
          {/* Phase Badge */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md shadow-md text-xs font-bold ${
            isBreak 
              ? 'bg-black/50 border border-white/20 text-white' 
              : (isDark ? 'bg-black/40 border border-white/10 text-cat-cream' : 'bg-white/70 border border-white/50 text-cat-dark')
          }`}>
            <PawPrint size={14} className={isBreak ? 'text-cyan-300' : (isDark ? 'text-cat-purple' : 'text-cat-accent')} />
            <span className="tracking-wide uppercase">
              {mode === 'study' 
                ? (isBreak ? '🌌 Recreo Espacial' : `🚀 Estudio (C${currentCycle}${maxCycles !== 'infinity' ? '/' + maxCycles : ''})`) 
                : (mode === 'timer' ? '⏱️ Temporizador' : '⏱️ Cronómetro')
              }
            </span>
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1">
            {!isFloatingOS && isPipSupported && (
              <button
                onClick={openOSPiP}
                title="Abrir ventana flotante (siempre encima)"
                aria-label="Abrir en ventana flotante PiP"
                className="p-1.5 rounded-xl backdrop-blur-md bg-black/30 hover:bg-black/50 border border-white/10 text-white shadow transition-all active:scale-95"
              >
                <ExternalLink size={14} />
              </button>
            )}

            <button
              onClick={() => {
                if (isFloatingOS) {
                  closeOSPiP();
                } else {
                  setIsMiniMode(false);
                }
              }}
              title="Restaurar pantalla completa"
              aria-label="Restaurar pantalla completa"
              className="p-1.5 rounded-xl backdrop-blur-md bg-black/30 hover:bg-black/50 border border-white/10 text-white shadow transition-all active:scale-95"
            >
              <Maximize2 size={14} />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. FLOATING FOOTER MICRO-CONTROLS */}
        {/* ========================================================================= */}
        <div className="relative z-20 flex items-center justify-center gap-3 p-3 pointer-events-auto">
          <button
            onClick={toggleTimer}
            aria-label={isActive ? 'Pausar temporizador' : 'Iniciar temporizador'}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl font-bold text-xs active:scale-95 transition-all ${
              isBreak
                ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_15px_rgba(147,51,234,0.6)] hover:brightness-110'
                : 'bg-cat-accent text-white shadow-lg hover:brightness-105'
            }`}
          >
            {isActive ? <Pause size={14} /> : <Play size={14} className="fill-current" />}
            <span>{isActive ? 'Pausar' : 'Iniciar'}</span>
          </button>

          <button
            onClick={resetTimer}
            aria-label="Reiniciar temporizador"
            className={`p-2 rounded-xl backdrop-blur-md shadow border transition-all active:scale-95 ${
              isBreak || isDark 
                ? 'bg-black/40 border-white/20 text-white hover:bg-black/60' 
                : 'bg-white/70 border-white/60 text-cat-brown hover:bg-white'
            }`}
          >
            <RotateCcw size={14} />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* 4. TRANSITION BANNER OVERLAY (STUDY <-> BREAK) */}
        {/* ========================================================================= */}
        <AnimatePresence>
          {isTransitioning && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md p-4 text-center"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.15, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-4xl mb-2 drop-shadow-md"
              >
                {currentPhase === 'study' ? '🌌' : '🚀'}
              </motion.div>
              <motion.h4 
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-lg font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cat-peach via-pink-400 to-cyan-300 drop-shadow-[0_0_12px_rgba(255,176,133,0.8)] px-2"
              >
                {transitionMessage}
              </motion.h4>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    );
  };

  return (
    <>
      {/* 1. In-App Floating Docked Mini-Player Widget */}
      <AnimatePresence>
        {isMiniMode && !pipWindow && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="fixed bottom-6 right-6 z-50 w-72 h-80 sm:w-80 sm:h-88 shadow-2xl"
          >
            {renderContent(false)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Portal to Native OS Picture-in-Picture Window when active */}
      {pipWindow && createPortal(renderContent(true), pipWindow.document.body)}
    </>
  );
};
