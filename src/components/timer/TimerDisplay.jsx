import { AnimatePresence, motion } from 'framer-motion';
import { useMotionPreference } from '../../animation/useMotionPreference';
import { useTimer } from '../../context/TimerContext';

export function formatTime(seconds) {
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
}

export function TimerDisplay({ compact = false }) {
  const { mode, timeRemaining, elapsedTime, isActive, currentPhase, currentCycle, maxCycles, animationsEnabled } = useTimer();
  const reduceMotion = useMotionPreference();
  const seconds = mode === 'stopwatch' ? Math.floor(elapsedTime / 1000) : timeRemaining;
  const text = formatTime(seconds);
  const animated = animationsEnabled && !reduceMotion;
  return <div className={`timer-display ${compact ? 'timer-display--compact' : ''}`}>
    <div className={`time-digits ${seconds >= 6000 ? 'time-digits--long' : ''} ${mode === 'stopwatch' ? 'time-digits--stopwatch' : ''}`} role="timer" aria-label={`${mode === 'stopwatch' ? 'Tiempo transcurrido' : 'Tiempo restante'}: ${text}`}>
      <span className="digits-group" aria-hidden="true">{text.split('').map((character, index) => <span key={text.length + '-' + index} className={`digit-slot ${character === ':' ? 'digit-colon' : ''}`}><AnimatePresence initial={false} mode="popLayout"><motion.span key={character} initial={animated ? { y: '65%', opacity: 0, filter: 'blur(3px)' } : false} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} exit={animated ? { y: '-65%', opacity: 0, filter: 'blur(3px)' } : { opacity: 0 }} transition={{ duration: animated ? .24 : 0, ease: 'easeOut' }}>{character}</motion.span></AnimatePresence></span>)}</span>
      {mode === 'stopwatch' && <span className="time-centiseconds" aria-hidden="true">.{Math.floor((elapsedTime % 1000) / 10).toString().padStart(2, '0')}</span>}
    </div>
    {!compact && <div className="time-description">{mode === 'study' ? <><span>{currentPhase === 'break' ? 'Tiempo de descanso' : 'Tiempo de enfoque'}</span><span className="description-separator">/</span><span>Ciclo {currentCycle} de {maxCycles === 'infinity' ? '∞' : maxCycles}</span></> : <span>{isActive ? 'Estás en tu momento.' : 'Todo comienza cuando tú quieras.'}</span>}</div>}
  </div>;
}
