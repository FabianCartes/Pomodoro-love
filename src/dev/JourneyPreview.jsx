import { useEffect, useRef, useState } from 'react';
import { CottageGarden } from '../components/scene/CottageGarden';
import { getGardenState } from '../components/scene/gardenProgress';
import { ForestTransition } from '../components/scene/ForestTransition';
import { AnimatePresence } from 'framer-motion';
import '../index.css';
import './JourneyPreview.css';
import '../App.css';

export default function JourneyPreview() {
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [dark, setDark] = useState(false);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const [isBreak, setIsBreak] = useState(false);
  const [selection, setSelection] = useState(0);
  const [transition, setTransition] = useState(null);
  const position = useRef(0);
  const garden = getGardenState(progress, { isBreak });
  useEffect(() => { document.documentElement.dataset.theme = dark ? 'dark' : 'light'; }, [dark]);
  useEffect(() => {
    if (!transition) return undefined;
    const timeout = setTimeout(() => { setIsBreak(transition === 'break'); setTransition(null); }, 3500);
    return () => clearTimeout(timeout);
  }, [transition]);
  useEffect(() => {
    if (!playing) return undefined;
    const initial = position.current;
    const started = performance.now();
    const interval = setInterval(() => {
      position.current = Math.min(1, initial + (performance.now() - started) / 20000);
      setProgress(position.current);
      if (position.current >= 1) setPlaying(false);
    }, 100);
    return () => clearInterval(interval);
  }, [playing]);
  const choose = (value) => {
    setPlaying(false);
    setIsBreak(false);
    position.current = value;
    setProgress(value);
    // A manual checkpoint is an inspection, never a completion celebration.
    setSelection((previous) => previous + 1);
  };
  const play = () => {
    setIsBreak(false);
    if (!playing && position.current >= 1) { position.current = 0; setProgress(0); }
    setPlaying(!playing);
  };
  const sceneProps = { progress, active: playing, isBreak, mode: 'study', animationsEnabled: motionEnabled };

  return <main className="garden-preview">
    <header className="garden-preview-header">
      <a href="/">← Volver a Pomodoro Love</a>
      <button onClick={() => setDark(!dark)}>{dark ? 'Tema claro' : 'Tema nocturno'}</button>
    </header>
    <div className="garden-preview-intro">
      <div><span className="garden-preview-eyebrow">ESTUDIO DE MOVIMIENTO</span><h1>Un pequeño bosque,<br /><em>muchas pequeñas historias.</em></h1></div>
      <p>Un bosque que cobra vida con tu enfoque.<br />Esta vista recorre un ciclo completo en 20 segundos y no modifica el temporizador de la página principal.</p>
    </div>
    <div className="garden-preview-controls">
      <button className="garden-preview-play" onClick={play}>{playing ? 'Pausar recorrido' : progress > 0 && progress < 1 ? 'Continuar recorrido' : 'Ver crecer el bosque (20 s)'}</button>
      <button className="garden-preview-reset" onClick={() => choose(0)}>Reiniciar</button>
      <button className="garden-preview-reset" onClick={() => { setPlaying(false); setTransition('break'); }}>Ver transición a descanso</button>
      <button className="garden-preview-reset" onClick={() => { setPlaying(false); setTransition('study'); }}>Ver vuelta al estudio</button>
      <div className="garden-preview-checkpoints" role="group" aria-label="Etapas del bosque">
        {[0, .25, .5, .75, 1].map((value) => <button key={value}
          className={!isBreak && Math.abs(progress - value) < .001 ? 'is-selected' : ''}
          aria-pressed={!isBreak && Math.abs(progress - value) < .001}
          onClick={() => choose(value)} aria-label={`Ver avance del ${value * 100} por ciento`}
        >{value * 100}%</button>)}
      </div>
      <div className="garden-preview-options">
        <label><input type="checkbox" checked={motionEnabled} onChange={(event) => setMotionEnabled(event.target.checked)} />Movimiento ambiental</label>
        <label><input type="checkbox" checked={isBreak} onChange={(event) => { setPlaying(false); setIsBreak(event.target.checked); }} />Descanso</label>
      </div>
    </div>
    <div className="garden-preview-layout">
      <aside className="garden-preview-aside">
        <div className="garden-preview-state"><span className="garden-preview-eyebrow">{isBreak ? 'MOMENTO DE DESCANSO' : playing ? 'EL BOSQUE ESTÁ CRECIENDO' : 'UN INSTANTE DEL BOSQUE'}</span><h2>{garden.stageLabel}</h2><p>{garden.bloomCount} de 4 etapas descubiertas</p></div>
        <section className="garden-preview-mini" aria-label="Vista mini del bosque">
          <div className="garden-preview-mini-stage"><CottageGarden key={`mini-${selection}`} {...sceneProps} compact /></div>
          <div className="garden-preview-mini-caption"><span>El mismo instante, en mini</span><strong>{Math.round(garden.progress * 100)} %</strong></div>
        </section>
        <p className="garden-preview-note">Durante el descanso, el bosque mantiene todo lo descubierto. Desactivar el movimiento conserva el crecimiento alcanzado.</p>
      </aside>
      <section className="garden-preview-main" aria-label="Vista previa de la animación progresiva">
        <div className="garden-preview-stage"><CottageGarden key={`main-${selection}`} {...sceneProps} /></div>
        <div className="garden-preview-caption"><span>{garden.stageLabel}</span><div className="garden-preview-track" role="progressbar" aria-label="Crecimiento del bosque" aria-valuenow={Math.round(garden.progress * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ transform: `scaleX(${garden.progress})` }} /></div><strong>{Math.round(garden.progress * 100)} %</strong></div>
      </section>
    </div>
    <footer className="garden-preview-footer"><span>Previsualización independiente · 0 → 100 % en 20 s</span><em>Las cosas bonitas necesitan tiempo.</em></footer>
    <AnimatePresence>{transition && <ForestTransition animationsEnabled={motionEnabled}>{transition === 'break' ? 'El bosque se llenó de vida. Es hora de descansar.' : 'Volvemos a nuestro bosque.'}</ForestTransition>}</AnimatePresence>
  </main>;
}

