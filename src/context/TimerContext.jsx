import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

const TimerContext = createContext(null);

export const TimerProvider = ({ children }) => {
  const [mode, setMode] = useState('study'); // 'stopwatch', 'timer', 'study'
  
  // Stopwatch state
  const [elapsedTime, setElapsedTime] = useState(0);
  
  // Timer & Study state
  const [timeRemaining, setTimeRemaining] = useState(15 * 60); 
  const [initialTime, setInitialTime] = useState(15 * 60); // To calculate percentage
  
  // Study specific state
  const [studyConfig, setStudyConfig] = useState({ studyTime: 15 * 60, breakTime: 5 * 60 });
  const [timerConfig, setTimerConfig] = useState({ duration: 5 * 60 });
  const [currentPhase, setCurrentPhase] = useState('study'); // 'study', 'break'
  const [currentCycle, setCurrentCycle] = useState(1);
  const [maxCycles, setMaxCycles] = useState('infinity'); // 2, 3, 4, 'infinity'
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef(null);
  const transitionTimeoutRef = useRef(null);

  // User preferences
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [isMiniMode, setIsMiniMode] = useState(false);

  // Transition state
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionMessage, setTransitionMessage] = useState('');

  const clearTransition = () => {
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }
    setIsTransitioning(false);
  };

  const isHandlingEndRef = useRef(false);

  useEffect(() => {
    if (isActive) {
      const tickRate = mode === 'stopwatch' ? 10 : 1000;
      
      intervalRef.current = setInterval(() => {
        if (mode === 'stopwatch') {
          setElapsedTime((prev) => prev + 10);
        } else {
          setTimeRemaining((prev) => {
            if (prev <= 1) {
              clearInterval(intervalRef.current);
              if (!isHandlingEndRef.current) {
                isHandlingEndRef.current = true;
                setTimeout(() => handleTimerEnd(), 0);
              }
              return 0;
            }
            return prev - 1;
          });
        }
      }, tickRate);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isActive, mode, currentPhase]);

  const handleTimerEnd = () => {
    isHandlingEndRef.current = false;
    if (transitionTimeoutRef.current) {
      clearTimeout(transitionTimeoutRef.current);
      transitionTimeoutRef.current = null;
    }

    if (mode === 'timer') {
      setIsActive(false);
    } else if (mode === 'study') {
      if (currentPhase === 'study') {
        setIsActive(false); // Pause timer during transition
        setIsTransitioning(true);
        setTransitionMessage('¡Preparando Recreo Espacial! 🚀');

        transitionTimeoutRef.current = setTimeout(() => {
          setIsTransitioning(false);
          setCurrentPhase('break');
          setTimeRemaining(studyConfig.breakTime);
          setInitialTime(studyConfig.breakTime);
          setIsActive(true); // Auto-resume break
        }, 3500);
      } else {
        // Break ended -> Go back to study
        const nextCycle = currentCycle + 1;
        const reachedMax = maxCycles !== 'infinity' && currentCycle >= parseInt(maxCycles, 10);

        setIsActive(false);
        setIsTransitioning(true);
        setTransitionMessage(reachedMax ? '¡Misión Completada! 🌟' : '¡De Vuelta a la Misión! 🛸');

        transitionTimeoutRef.current = setTimeout(() => {
          setIsTransitioning(false);
          setCurrentPhase('study');
          setTimeRemaining(studyConfig.studyTime);
          setInitialTime(studyConfig.studyTime);
          if (reachedMax) {
            setCurrentCycle(1);
          } else {
            setCurrentCycle(nextCycle);
            setIsActive(true); // Auto-resume study
          }
        }, 3500);
      }
    }
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    clearTransition();
    setIsActive(false);
    if (mode === 'stopwatch') {
      setElapsedTime(0);
    } else if (mode === 'timer') {
      setTimeRemaining(timerConfig.duration);
      setInitialTime(timerConfig.duration);
    } else if (mode === 'study') {
      setCurrentPhase('study');
      setCurrentCycle(1);
      setTimeRemaining(studyConfig.studyTime);
      setInitialTime(studyConfig.studyTime);
    }
  };

  const changeMode = (newMode) => {
    clearTransition();
    setIsActive(false);
    setMode(newMode);
    if (newMode === 'stopwatch') {
      setElapsedTime(0);
    } else if (newMode === 'timer') {
      setTimeRemaining(timerConfig.duration);
      setInitialTime(timerConfig.duration);
    } else if (newMode === 'study') {
      setCurrentPhase('study');
      setCurrentCycle(1);
      setTimeRemaining(studyConfig.studyTime);
      setInitialTime(studyConfig.studyTime);
    }
  };

  const updateStudyConfig = (studyMinutes, breakMinutes) => {
    const sTime = Math.max(1, studyMinutes) * 60;
    const bTime = Math.max(1, breakMinutes) * 60;
    setStudyConfig({ studyTime: sTime, breakTime: bTime });
    if (mode === 'study' && !isActive) {
      if (currentPhase === 'study') {
         setTimeRemaining(sTime);
         setInitialTime(sTime);
      } else {
         setTimeRemaining(bTime);
         setInitialTime(bTime);
      }
    }
  };

  const updateTimerConfig = (minutes) => {
    const totalSeconds = Math.max(1, Math.round(minutes * 60));
    setTimerConfig({ duration: totalSeconds });
    if (mode === 'timer' && !isActive) {
      setTimeRemaining(totalSeconds);
      setInitialTime(totalSeconds);
    }
  };

  const toggleMiniMode = () => setIsMiniMode((prev) => !prev);

  // Percentage for progressive animations
  const progressPercentage = mode === 'stopwatch' 
    ? 0 // Stopwatch doesn't have a definitive end for percentage usually
    : ((initialTime - timeRemaining) / initialTime) * 100;

  return (
    <TimerContext.Provider
      value={{
        mode,
        changeMode,
        elapsedTime,
        timeRemaining,
        initialTime,
        isActive,
        toggleTimer,
        resetTimer,
        currentPhase,
        currentCycle,
        maxCycles,
        setMaxCycles,
        studyConfig,
        updateStudyConfig,
        timerConfig,
        updateTimerConfig,
        progressPercentage,
        isTransitioning,
        transitionMessage,
        animationsEnabled,
        setAnimationsEnabled,
        isMiniMode,
        setIsMiniMode,
        toggleMiniMode
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export const useTimer = () => useContext(TimerContext);
