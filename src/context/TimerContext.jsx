import React, { createContext, useContext, useEffect, useReducer, useState } from 'react';
import { createTimerState, timerReducer } from './timerState';

const TimerContext = createContext(null);

export const TimerProvider = ({ children }) => {
  const [state, dispatch] = useReducer(timerReducer, undefined, createTimerState);
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [isMiniMode, setIsMiniMode] = useState(false);

  // Intervals refresh the display; the deadline keeps background tabs accurate.
  useEffect(() => {
    if (!state.isActive) return undefined;
    const tick = () => dispatch({ type: 'tick', now: Date.now() });
    const interval = window.setInterval(tick, state.mode === 'stopwatch' ? 30 : 200);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('focus', tick);
    };
  }, [state.isActive, state.mode]);

  useEffect(() => {
    if (!state.isTransitioning) return undefined;
    const expectedEnd = state.transitionEndsAt;
    const timeout = window.setTimeout(() => {
      dispatch({ type: 'finishTransition', expectedEnd, now: Date.now() });
    }, Math.max(0, expectedEnd - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [state.isTransitioning, state.transitionEndsAt]);

  const toggleTimer = () => dispatch({ type: 'toggle', now: Date.now() });
  const resetTimer = () => dispatch({ type: 'reset' });
  const changeMode = (mode) => dispatch({ type: 'changeMode', mode });
  const updateStudyConfig = (studyMinutes, breakMinutes) => {
    dispatch({ type: 'studyConfig', studyMinutes, breakMinutes });
  };
  const updateTimerConfig = (minutes) => dispatch({ type: 'timerConfig', minutes });
  const setMaxCycles = (value) => dispatch({ type: 'maxCycles', value });
  const toggleMiniMode = () => setIsMiniMode((previous) => !previous);
  const progressPercentage = state.mode === 'stopwatch' || !state.initialTime
    ? 0
    : Math.max(0, Math.min(100, ((state.initialTime - state.timeRemaining) / state.initialTime) * 100));

  return (
    <TimerContext.Provider value={{
      mode: state.mode,
      changeMode,
      elapsedTime: state.elapsedTime,
      timeRemaining: state.timeRemaining,
      initialTime: state.initialTime,
      isActive: state.isActive,
      toggleTimer,
      resetTimer,
      currentPhase: state.currentPhase,
      currentCycle: state.currentCycle,
      maxCycles: state.maxCycles,
      setMaxCycles,
      studyConfig: state.studyConfig,
      updateStudyConfig,
      timerConfig: state.timerConfig,
      updateTimerConfig,
      progressPercentage,
      isTransitioning: state.isTransitioning,
      transitionMessage: state.transitionMessage,
      animationsEnabled,
      setAnimationsEnabled,
      isMiniMode,
      setIsMiniMode,
      toggleMiniMode,
    }}>
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => useContext(TimerContext);
