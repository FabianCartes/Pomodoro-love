import { useState } from 'react';
import { Infinity as InfinityIcon, Sprout } from 'lucide-react';
import { useTimer } from '../../context/TimerContext';

function normalizeMinutes(raw, max, fallback) {
  const number = Number(raw);
  return raw !== '' && Number.isFinite(number)
    ? Math.min(max, Math.max(1, Math.round(number)))
    : fallback;
}

export function ConfigPanel() {
  const {
    mode, isActive, isTransitioning, studyConfig, timerConfig,
    updateStudyConfig, updateTimerConfig, maxCycles, setMaxCycles,
    animationsEnabled, setAnimationsEnabled,
  } = useTimer();
  const [customStudyVisible, setCustomStudyVisible] = useState(false);
  const [customTimerVisible, setCustomTimerVisible] = useState(false);
  const [studyDraft, setStudyDraft] = useState(String(studyConfig.studyTime / 60));
  const [breakDraft, setBreakDraft] = useState(String(studyConfig.breakTime / 60));
  const [timerDraft, setTimerDraft] = useState(String(timerConfig.duration / 60));
  const durationLocked = isActive || isTransitioning;

  const commitStudyConfig = (studyMinutes, breakMinutes) => {
    if (studyMinutes * 60 !== studyConfig.studyTime || breakMinutes * 60 !== studyConfig.breakTime) {
      updateStudyConfig(studyMinutes, breakMinutes);
    }
  };

  const commitTimerConfig = (minutes) => {
    if (minutes * 60 !== timerConfig.duration) updateTimerConfig(minutes);
  };

  const changeStudy = (raw, isBreak = false) => {
    const setDraft = isBreak ? setBreakDraft : setStudyDraft;
    if (raw === '') { setDraft(''); return; }
    const value = normalizeMinutes(raw, isBreak ? 60 : 180, isBreak ? studyConfig.breakTime / 60 : studyConfig.studyTime / 60);
    setDraft(String(value));
    commitStudyConfig(isBreak ? studyConfig.studyTime / 60 : value, isBreak ? value : studyConfig.breakTime / 60);
  };

  const changeTimer = (raw) => {
    if (raw === '') { setTimerDraft(''); return; }
    const value = normalizeMinutes(raw, 180, timerConfig.duration / 60);
    setTimerDraft(String(value));
    commitTimerConfig(value);
  };

  if (mode === 'stopwatch') {
    return <div className="config-panel config-panel--stopwatch"><InfinityIcon size={26} strokeWidth={1.3} /><div><span className="config-heading">A TU PROPIO RITMO</span><p className="config-note">Sin límites ni cuenta regresiva. Solo tú y lo que quieres hacer.</p></div></div>;
  }

  const studyPreset = customStudyVisible ? 'custom'
    : studyConfig.studyTime === 900 && studyConfig.breakTime === 300 ? '15'
      : studyConfig.studyTime === 1800 && studyConfig.breakTime === 600 ? '30' : 'custom';
  const timerPreset = customTimerVisible ? 'custom' : String(timerConfig.duration / 60);

  return <div className="config-panel">
    <header className="config-header"><h2>A tu ritmo</h2></header>
    {mode === 'study' ? <>
      <div className="duration-config">
      <h3 className="config-heading">ENFOQUE / DESCANSO <span className="config-caption">· min</span></h3>
      <div className="preset-group" role="group" aria-label="Bloques de estudio y descanso">
        {[{ id: '15', label: '15 / 5', study: 15, rest: 5 }, { id: '30', label: '30 / 10', study: 30, rest: 10 }, { id: 'custom', label: 'A tu medida' }].map((preset) => <button key={preset.id} type="button" className={`preset-button ${studyPreset === preset.id ? 'is-selected' : ''}`} disabled={durationLocked} aria-pressed={studyPreset === preset.id} aria-label={preset.id === 'custom' ? 'Personalizar tiempos de estudio y descanso' : `${preset.study} minutos de estudio y ${preset.rest} de descanso`} onClick={() => {
          setCustomStudyVisible(preset.id === 'custom');
          if (preset.id === 'custom') {
            setStudyDraft(String(studyConfig.studyTime / 60));
            setBreakDraft(String(studyConfig.breakTime / 60));
          } else {
            updateStudyConfig(preset.study, preset.rest);
            setStudyDraft(String(preset.study));
            setBreakDraft(String(preset.rest));
          }
        }}>{preset.label}{preset.id !== 'custom' && <span className="preset-unit">min</span>}</button>)}
      </div>
      {studyPreset === 'custom' && <div className="custom-fields">
        <label htmlFor="custom-study-input">Enfoque (min)<input id="custom-study-input" type="number" inputMode="numeric" min="1" max="180" step="1" disabled={durationLocked} aria-label="Minutos de estudio personalizados" value={studyDraft} onChange={(event) => changeStudy(event.target.value)} onBlur={() => {
          const value = normalizeMinutes(studyDraft, 180, studyConfig.studyTime / 60);
          setStudyDraft(String(value));
          commitStudyConfig(value, studyConfig.breakTime / 60);
        }} /></label>
        <label htmlFor="custom-break-input">Descanso (min)<input id="custom-break-input" type="number" inputMode="numeric" min="1" max="60" step="1" disabled={durationLocked} aria-label="Minutos de descanso personalizados" value={breakDraft} onChange={(event) => changeStudy(event.target.value, true)} onBlur={() => {
          const value = normalizeMinutes(breakDraft, 60, studyConfig.breakTime / 60);
          setBreakDraft(String(value));
          commitStudyConfig(studyConfig.studyTime / 60, value);
        }} /></label>
      </div>}
      </div>
      <div className="cycles-config"><h3 className="config-heading">CICLOS</h3><div className="cycle-buttons" role="group" aria-label="Ciclos de repetición">{['2', '3', '4', 'infinity'].map((value) => <button type="button" key={value} className={`cycle-button ${maxCycles === value ? 'is-selected' : ''}`} onClick={() => setMaxCycles(value)} aria-pressed={maxCycles === value} aria-label={value === 'infinity' ? 'Ciclos infinitos' : `${value} ciclos`}>{value === 'infinity' ? <InfinityIcon size={16} /> : value}</button>)}</div></div>
      <div className="scene-option"><span className="config-caption"><Sprout size={16} strokeWidth={1.6} /> Bosque animado</span><button type="button" role="switch" aria-checked={animationsEnabled} aria-label="Bosque animado" className={`scene-switch ${animationsEnabled ? 'is-selected' : ''}`} onClick={() => setAnimationsEnabled(!animationsEnabled)}><span /></button></div>
    </> : <>
      <div className="duration-config duration-config--timer">
      <h3 className="config-heading">DURACIÓN EN MINUTOS</h3>
      <div className="preset-group preset-group--timer" role="group" aria-label="Duración del temporizador">{[1, 5, 10, 15, 25, 'custom'].map((value) => <button type="button" key={value} disabled={durationLocked} className={`preset-button ${timerPreset === String(value) ? 'is-selected' : ''}`} aria-pressed={timerPreset === String(value)} aria-label={value === 'custom' ? 'Personalizar duración del temporizador' : `Temporizador de ${value} ${value === 1 ? 'minuto' : 'minutos'}`} onClick={() => {
        setCustomTimerVisible(value === 'custom');
        if (value === 'custom') setTimerDraft(String(timerConfig.duration / 60));
        else { updateTimerConfig(value); setTimerDraft(String(value)); }
      }}>{value === 'custom' ? 'Otro' : <>{value}<span className="preset-unit">m</span></>}</button>)}</div>
      {(timerPreset === 'custom' || ![1, 5, 10, 15, 25].includes(timerConfig.duration / 60)) && <div className="custom-fields custom-fields--single"><label htmlFor="custom-timer-input">Tu tiempo (min)<input id="custom-timer-input" type="number" inputMode="numeric" min="1" max="180" step="1" disabled={durationLocked} aria-label="Minutos personalizados para el temporizador" value={timerDraft} onChange={(event) => changeTimer(event.target.value)} onBlur={() => {
        const value = normalizeMinutes(timerDraft, 180, timerConfig.duration / 60);
        setTimerDraft(String(value));
        commitTimerConfig(value);
      }} /></label></div>}
      <p className="config-note">Un intervalo a tu medida para una sola cosa.</p>
      </div>
    </>}
    {durationLocked && <p className="config-lock-note" role="status">Pausa el reloj para ajustar los tiempos.</p>}
  </div>;
}
