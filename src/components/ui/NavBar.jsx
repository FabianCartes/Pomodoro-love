import { motion } from 'framer-motion';
import { useTimer } from '../../context/TimerContext';

export function NavBar() {
  const { mode, changeMode } = useTimer();
  const tabs = [{ id: 'study', name: 'Plan de estudio' }, { id: 'timer', name: 'Temporizador' }, { id: 'stopwatch', name: 'Cronómetro' }];
  return <nav className="mode-nav" aria-label="Modos del temporizador">{tabs.map(({ id, name }) => <button key={id} className={`mode-tab ${mode === id ? 'is-selected' : ''}`} onClick={() => changeMode(id)} aria-pressed={mode === id}><span>{name}</span>{mode === id && <motion.span layoutId="mode-line" className="mode-line" transition={{ type: 'spring', stiffness: 340, damping: 32 }} />}</button>)}</nav>;
}
