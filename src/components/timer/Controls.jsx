import { Play, Pause, RotateCcw, PictureInPicture2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTimer } from '../../context/TimerContext';

export function Controls({ compact = false }) {
  const { isActive, toggleTimer, resetTimer, toggleMiniMode, isTransitioning } = useTimer();
  return <div className={`timer-controls ${compact ? 'timer-controls--compact' : ''}`}>
    <motion.button className="start-button" onClick={toggleTimer} disabled={isTransitioning} whileTap={{ scale: 0.97 }} aria-label={isActive ? 'Pausar temporizador' : 'Iniciar temporizador'}>{isActive ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}<span>{isActive ? 'Pausar' : 'Comenzar'}</span></motion.button>
    <button className="control-circle" onClick={resetTimer} aria-label="Reiniciar temporizador" title="Reiniciar"><RotateCcw size={18} strokeWidth={1.6} /></button>
    {!compact && <button className="control-circle" onClick={toggleMiniMode} aria-label="Abrir modo mini desde el temporizador" title="Modo mini"><PictureInPicture2 size={18} strokeWidth={1.6} /></button>}
  </div>;
}
