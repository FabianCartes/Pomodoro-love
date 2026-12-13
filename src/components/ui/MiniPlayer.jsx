import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Sprout, Maximize2, X } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';
import { TimerDisplay } from '../timer/TimerDisplay';
import { Controls } from '../timer/Controls';
import { CottageGarden } from '../scene/CottageGarden';
import { getTransitionCopy } from './cottageCopy';

export function MiniPlayer({ isDark }) {
  const timer = useTimer();
  const [pipWindow, setPipWindow] = useState(null);
  const [error, setError] = useState('');
  const pipRef = useRef(null);
  const isBreak = timer.mode === 'study' && timer.currentPhase === 'break';
  const supportsPip = typeof window !== 'undefined' && 'documentPictureInPicture' in window;

  useEffect(() => () => { pipRef.current?.close(); }, []);
  useEffect(() => {
    if (pipWindow) pipWindow.document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  }, [pipWindow, isDark]);
  useEffect(() => {
    if (!timer.isMiniMode && pipWindow) {
      pipWindow.close();
      pipRef.current = null;
      setPipWindow(null);
    }
  }, [timer.isMiniMode, pipWindow]);

  const openPip = async () => {
    setError('');
    try {
      const win = await window.documentPictureInPicture.requestWindow({ width: 340, height: 410 });
      document.querySelectorAll('style, link[rel="stylesheet"]').forEach((element) => win.document.head.appendChild(element.cloneNode(true)));
      win.document.title = 'Pomodoro Love — Tu momento';
      win.document.documentElement.lang = 'es';
      win.document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
      win.document.body.className = 'pip-body';
      win.addEventListener('pagehide', () => { pipRef.current = null; setPipWindow(null); timer.setIsMiniMode(false); }, { once: true });
      pipRef.current = win;
      setPipWindow(win);
    } catch {
      setError('No se pudo abrir la ventana. Tu modo mini sigue disponible aquí.');
    }
  };

  const content = (native = false) => <section className={`mini-player ${native ? 'mini-player--native' : ''} ${!timer.animationsEnabled ? 'is-still' : ''}`} aria-label="Modo mini">
    <div className="mini-header"><span><Sprout size={16} />pomodoro love</span><div>{!native && supportsPip && <button className="icon-button" onClick={openPip} title="Ventana siempre visible" aria-label="Abrir ventana flotante PiP"><ExternalLink size={15} /></button>}<button className="icon-button" onClick={() => timer.setIsMiniMode(false)} aria-label="Cerrar modo mini" title="Volver al estudio">{native ? <Maximize2 size={16} /> : <X size={16} />}</button></div></div>
    <div className="mini-scene">{timer.animationsEnabled && <CottageGarden progress={timer.progressPercentage / 100} isBreak={isBreak} active={timer.isActive} cycle={timer.currentCycle} isTransitioning={timer.isTransitioning} mode={timer.mode} compact animationsEnabled={timer.animationsEnabled} />}<span className="mini-phase">{timer.mode === 'study' ? `${isBreak ? 'Respira' : 'Enfoque'} · Ciclo ${timer.currentCycle}${timer.maxCycles === 'infinity' ? '' : '/' + timer.maxCycles}` : timer.mode === 'timer' ? 'A tu medida' : 'A tu ritmo'}</span></div>
    <div className="mini-timer"><TimerDisplay compact /><Controls compact />{error && <p className="pip-error" role="status">{error}</p>}</div>
    {timer.isTransitioning && <div className="mini-transition" role="status"><Sprout size={27} /><p>{getTransitionCopy(timer)}</p></div>}
  </section>;

  return <><AnimatePresence>{timer.isMiniMode && !pipWindow && <motion.div className="mini-dock" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24, scale: 0.96 }}>{content()}</motion.div>}</AnimatePresence>{pipWindow && createPortal(content(true), pipWindow.document.body)}</>;
}
