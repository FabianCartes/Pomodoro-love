import React from 'react';
import { Play, Pause, Square, RotateCcw, PictureInPicture2 } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';
import { motion } from 'framer-motion';

export const Controls = ({ isDark }) => {
  const { isActive, toggleTimer, resetTimer, mode, toggleMiniMode } = useTimer();

  if (mode !== 'study') {
    return (
      <div className="flex items-center justify-center space-x-3 sm:space-x-4 mt-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTimer}
          aria-label={isActive ? 'Pausar temporizador' : 'Iniciar temporizador'}
          className={`flex items-center gap-2 px-7 sm:px-8 py-3 rounded-full font-bold text-white shadow-lg transition-all ${
            isActive ? 'bg-red-500 hover:bg-red-600' : 'bg-gradient-to-r from-[#ff8c5a] to-[#ff6b81] hover:shadow-xl'
          }`}
        >
          {isActive ? <Pause size={20} aria-hidden="true" /> : <Play size={20} className="fill-current" aria-hidden="true" />}
          <span>{isActive ? 'Pausar' : 'Iniciar'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={resetTimer}
          aria-label="Reiniciar temporizador"
          className={`flex items-center gap-2 px-5 sm:px-6 py-3 rounded-full font-bold border-2 transition-all ${
            isDark 
              ? 'border-white/20 text-white hover:bg-white/10' 
              : 'border-[#ffecd2] text-[#ff8c5a] hover:bg-[#fff9f2]'
          }`}
        >
          <RotateCcw size={20} aria-hidden="true" />
          <span>Reiniciar</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleMiniMode}
          title="Modo Mini / Ventana Flotante (PiP)"
          aria-label="Activar modo mini o ventana flotante"
          className={`p-3 rounded-full border-2 transition-all ${
            isDark 
              ? 'border-white/20 text-white/80 hover:bg-white/10 hover:text-white' 
              : 'border-[#ffecd2] text-[#ff8c5a] hover:bg-[#fff9f2]'
          }`}
        >
          <PictureInPicture2 size={20} aria-hidden="true" />
        </motion.button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center space-x-5 mt-2">
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleTimer}
        aria-label={isActive ? 'Pausar tiempo de estudio' : 'Iniciar tiempo de estudio'}
        className="w-16 h-16 rounded-full bg-cat-accent text-white flex items-center justify-center shadow-lg hover:bg-opacity-90 transition-colors"
      >
        {isActive ? <Pause size={28} aria-hidden="true" /> : <Play size={28} className="ml-1" aria-hidden="true" />}
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={resetTimer}
        aria-label="Reiniciar tiempo de estudio"
        className="w-12 h-12 rounded-full bg-cat-pink text-cat-brown flex items-center justify-center shadow hover:bg-opacity-80 transition-colors"
      >
        <Square size={20} aria-hidden="true" />
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleMiniMode}
        title="Modo Mini / Ventana Flotante (PiP)"
        aria-label="Activar modo mini o ventana flotante"
        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center shadow transition-colors ${
          isDark 
            ? 'border-white/20 text-white/80 hover:bg-white/10 hover:text-white' 
            : 'border-white/60 bg-white/40 text-cat-brown hover:bg-white/80'
        }`}
      >
        <PictureInPicture2 size={20} aria-hidden="true" />
      </motion.button>
    </div>
  );
};
