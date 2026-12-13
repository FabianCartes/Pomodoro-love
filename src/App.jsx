import { useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { Leaf, Moon, PictureInPicture2, Sprout, Sun, Waves } from 'lucide-react';
import { TimerProvider, useTimer } from './context/TimerContext';
import { NavBar } from './components/ui/NavBar';
import { MiniPlayer } from './components/ui/MiniPlayer';
import { SplashScreen } from './components/ui/SplashScreen';
import { TimerDisplay } from './components/timer/TimerDisplay';
import { Controls } from './components/timer/Controls';
import { ConfigPanel } from './components/timer/ConfigPanel';
import { CottageGarden } from './components/scene/CottageGarden';
import { WoodlandBackdrop } from './components/scene/WoodlandBackdrop';
import { WoodlandProgress } from './components/scene/WoodlandProgress';
import { ForestTransition } from './components/scene/ForestTransition';
import { getGardenState } from './components/scene/gardenProgress';
import { getTransitionCopy } from './components/ui/cottageCopy';
import './App.css';
import './WoodlandRefinements.css';

function Brand() {
  return <span className="wordmark"><Sprout className="brand-sprig" size={34} strokeWidth={1.2} /><span>pomodoro love</span></span>;
}

function Workspace() {
  const timer = useTimer();
  const [isDark, setIsDark] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const isBreak = timer.mode === 'study' && timer.currentPhase === 'break';
  const progress = Math.max(0, Math.min(1, timer.progressPercentage / 100));
  const garden = getGardenState(progress, { isBreak, mode: timer.mode });
  const quiet = timer.mode === 'study' && !timer.animationsEnabled;
  const displayedSeconds = timer.mode === 'stopwatch' ? Math.floor(timer.elapsedTime / 1000) : timer.timeRemaining;

  useEffect(() => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    return () => { delete document.documentElement.dataset.theme; };
  }, [isDark]);

  useEffect(() => {
    if (!(isBreak || timer.isTransitioning || showSplash)) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isBreak, timer.isTransitioning, showSplash]);

  useEffect(() => {
    const time = `${Math.floor(displayedSeconds / 60).toString().padStart(2, '0')}:${(displayedSeconds % 60).toString().padStart(2, '0')}`;
    document.title = timer.isActive ? `${time} · ${isBreak ? 'Descanso' : 'Enfoque'} — Pomodoro Love` : 'Pomodoro Love — Tu rincón de enfoque';
  }, [displayedSeconds, timer.isActive, isBreak]);

  return <MotionConfig reducedMotion={timer.animationsEnabled ? 'user' : 'always'}>
    <div className={`woodland-page ${!timer.animationsEnabled ? 'is-still' : ''}`}>
      <WoodlandBackdrop animationsEnabled={timer.animationsEnabled && !isBreak && !timer.isTransitioning && !showSplash} />
    <div className="studio">
      <header className="site-header" inert={isBreak || timer.isTransitioning || showSplash}>
        <a href="#inicio" aria-label="Pomodoro Love, inicio"><Brand /></a>
        <div className="header-actions">
          <button className="mini-header-button" onClick={timer.toggleMiniMode} title="Abrir modo mini" aria-label="Abrir modo mini" aria-pressed={timer.isMiniMode}><span>Modo mini</span><span className="header-toggle" aria-hidden="true" /></button>
          <button className="icon-button motion-toggle" onClick={() => timer.setAnimationsEnabled(!timer.animationsEnabled)} aria-label={timer.animationsEnabled ? 'Desactivar animaciones' : 'Activar animaciones'} aria-pressed={timer.animationsEnabled} title={timer.animationsEnabled ? 'Desactivar animaciones' : 'Activar animaciones'}><Waves size={21} strokeWidth={1.5} /></button>
          <button className="icon-button theme-button" onClick={() => setIsDark(!isDark)} title={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'} aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}>{isDark ? <Sun size={22} strokeWidth={1.5} /> : <Moon size={22} fill="currentColor" strokeWidth={1} />}</button>
        </div>
      </header>

      <main id="inicio" className="main-content" inert={isBreak || timer.isTransitioning || showSplash}>
        <section className={`focus-workspace ${quiet ? 'focus-workspace--quiet' : ''}`} aria-label="Estudio de enfoque">
          <div className="intro"><h1>Un ratito para ti,<br /><em>un bosque por descubrir.</em></h1></div>
          <div className="study-tableau">
            {!quiet && !isBreak && <div className="garden-stage"><CottageGarden progress={progress} active={timer.isActive} cycle={timer.currentCycle} isTransitioning={timer.isTransitioning} mode={timer.mode} embedded animationsEnabled={timer.animationsEnabled} /></div>}
            <div className="timer-column">
              <NavBar />
              <div className="timer-content">
                <div className="session-status"><span className={`status-dot ${timer.isActive ? 'status-dot--active' : ''}`} /><span>{timer.mode === 'stopwatch' ? 'A TU RITMO, SIN PRISAS' : timer.mode === 'timer' ? 'UN MOMENTO PARA CONCENTRARTE' : 'TIEMPO DE ENFOQUE'}</span></div>
                <TimerDisplay />
                <Controls />
                <p className="timer-footnote">A tu ritmo. Todo lo demás puede esperar.</p>
              </div>
            </div>
          </div>
          <WoodlandProgress progress={progress} garden={garden} mode={timer.mode} />
        </section>

        <section className="configuration-strip" aria-label="Configuración del temporizador"><ConfigPanel /></section>
        <section className="session-strip" aria-label="Resumen de la sesión">
          <div className="strip-stats"><span>{timer.mode === 'study' ? `${timer.studyConfig.studyTime / 60} min de enfoque` : timer.mode === 'timer' ? `${Math.round(timer.timerConfig.duration / 60 * 100) / 100} min a tu medida` : 'Tiempo sin límites'}</span><span>{timer.mode === 'study' ? `${timer.studyConfig.breakTime / 60} min de descanso` : 'A tu propio ritmo'}</span></div>
          <p>Cada pequeño momento hace crecer algo bonito.</p>
        </section>
      </main>

      <footer className="site-footer" inert={isBreak || timer.isTransitioning || showSplash}><Leaf size={12} strokeWidth={1.3} /><span>Un pequeño refugio para tus grandes ideas.</span></footer>
      <MiniPlayer isDark={isDark} />
      <AnimatePresence>{timer.isTransitioning && <ForestTransition animationsEnabled={timer.animationsEnabled}>{getTransitionCopy(timer)}</ForestTransition>}</AnimatePresence>
      <AnimatePresence>{isBreak && !timer.isTransitioning && <motion.section className={`rest-overlay ${!timer.animationsEnabled ? 'rest-overlay--still' : ''}`} aria-label="Descanso" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <WoodlandBackdrop animationsEnabled={timer.animationsEnabled} />
        {timer.animationsEnabled && <div className="rest-garden"><CottageGarden progress={1} active={timer.isActive} cycle={timer.currentCycle} isBreak mode="study" animationsEnabled={timer.animationsEnabled} /></div>}
        <div className="rest-header"><Brand /><span className="eyebrow">EL ARTE DE TOMARSE UNA PAUSA</span><button className="icon-button" aria-label="Abrir modo mini durante el descanso" onClick={timer.toggleMiniMode}><PictureInPicture2 size={21} /></button></div>
        <div className="rest-content">
          <span className="eyebrow"><Leaf size={14} /> TIEMPO DE DESCANSAR</span>
          <h2>El bosque también<br /><em>se toma un respiro.</em></h2>
          <p className="rest-description">Suelta los hombros. Respira. Este ratito es para ti.</p>
          <div className="rest-still-life"><div className="breathing-orbit" aria-hidden="true"><span /><span /></div><Leaf size={40} strokeWidth={1} /></div>
          <TimerDisplay /><Controls />
          <p className="rest-next">{timer.maxCycles !== 'infinity' && timer.currentCycle >= Number(timer.maxCycles) ? 'Al terminar este descanso, habrás completado tu sesión.' : 'Tu próxima sesión comenzará automáticamente.'}</p>
        </div>
      </motion.section>}</AnimatePresence>
      <AnimatePresence>{showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}</AnimatePresence>
    </div>
    </div>
  </MotionConfig>;
}

export default function App() {
  return <TimerProvider><Workspace /></TimerProvider>;
}
