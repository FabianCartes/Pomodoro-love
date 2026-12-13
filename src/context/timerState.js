const TRANSITION_MS = 3500;
const MODES = ['study', 'timer', 'stopwatch'];
const CYCLES = ['2', '3', '4', 'infinity'];

export const createTimerState = () => ({
  mode: 'study',
  elapsedTime: 0,
  baseElapsedTime: 0,
  startedAt: null,
  deadline: null,
  remainingMs: 15 * 60 * 1000,
  timeRemaining: 15 * 60,
  initialTime: 15 * 60,
  studyConfig: { studyTime: 15 * 60, breakTime: 5 * 60 },
  timerConfig: { duration: 5 * 60 },
  currentPhase: 'study',
  currentCycle: 1,
  maxCycles: 'infinity',
  isActive: false,
  isTransitioning: false,
  transitionMessage: '',
  transitionEndsAt: null,
});

const withDuration = (state, seconds) => ({
  ...state,
  timeRemaining: seconds,
  initialTime: seconds,
  remainingMs: seconds * 1000,
  deadline: null,
});

const reset = (state, mode = state.mode) => {
  const next = {
    ...state,
    mode,
    isActive: false,
    isTransitioning: false,
    transitionMessage: '',
    transitionEndsAt: null,
    startedAt: null,
    deadline: null,
  };
  if (mode === 'stopwatch') return { ...next, elapsedTime: 0, baseElapsedTime: 0 };
  if (mode === 'timer') return withDuration(next, state.timerConfig.duration);
  return withDuration({ ...next, currentPhase: 'study', currentCycle: 1 }, state.studyConfig.studyTime);
};

const tick = (state, now) => {
  if (!state.isActive) return state;
  if (state.mode === 'stopwatch') {
    return { ...state, elapsedTime: state.baseElapsedTime + Math.max(0, now - state.startedAt) };
  }

  const remainingMs = Math.max(0, state.deadline - now);
  const next = { ...state, remainingMs, timeRemaining: Math.ceil(remainingMs / 1000) };
  if (remainingMs > 0) return next.timeRemaining === state.timeRemaining ? state : next;
  if (state.mode === 'timer') return { ...next, isActive: false, deadline: null };

  const completed = state.currentPhase === 'break'
    && state.maxCycles !== 'infinity'
    && state.currentCycle >= Number(state.maxCycles);
  return {
    ...next,
    isActive: false,
    deadline: null,
    isTransitioning: true,
    transitionEndsAt: now + TRANSITION_MS,
    transitionMessage: state.currentPhase === 'study'
      ? 'Hora de un descanso gatuno.'
      : completed ? '¡Sesión completada!' : '¡Volvemos a nuestra órbita!',
  };
};

const boundedMinutes = (value, maximum) => {
  if (value === '' || value == null || !Number.isFinite(Number(value))) return null;
  return Math.min(maximum, Math.max(1, Math.round(Number(value)))) * 60;
};

export const timerReducer = (state, action) => {
  switch (action.type) {
    case 'tick':
      return tick(state, action.now);
    case 'toggle': {
      // Transitions own the clock until the next phase begins.
      if (state.isTransitioning) return state;
      if (state.isActive) {
        const next = tick(state, action.now);
        return {
          ...next,
          isActive: false,
          startedAt: null,
          deadline: null,
          remainingMs: state.mode === 'stopwatch' ? next.remainingMs : Math.max(0, state.deadline - action.now),
          baseElapsedTime: next.elapsedTime,
        };
      }
      if (state.mode === 'stopwatch') {
        return { ...state, isActive: true, startedAt: action.now, baseElapsedTime: state.elapsedTime };
      }
      const next = state.remainingMs > 0 ? state : withDuration(state, state.initialTime);
      return { ...next, isActive: true, deadline: action.now + next.remainingMs };
    }
    case 'reset':
      return reset(state);
    case 'changeMode':
      return MODES.includes(action.mode) ? reset(state, action.mode) : state;
    case 'finishTransition': {
      if (!state.isTransitioning || action.expectedEnd !== state.transitionEndsAt) return state;
      const isBreak = state.currentPhase === 'study';
      const completed = !isBreak && state.maxCycles !== 'infinity'
        && state.currentCycle >= Number(state.maxCycles);
      const duration = isBreak ? state.studyConfig.breakTime : state.studyConfig.studyTime;
      return {
        ...withDuration(state, duration),
        currentPhase: isBreak ? 'break' : 'study',
        currentCycle: isBreak ? state.currentCycle : completed ? 1 : state.currentCycle + 1,
        isTransitioning: false,
        transitionMessage: '',
        transitionEndsAt: null,
        isActive: !completed,
        deadline: completed ? null : action.now + duration * 1000,
      };
    }
    case 'studyConfig': {
      const studyTime = boundedMinutes(action.studyMinutes, 180);
      const breakTime = boundedMinutes(action.breakMinutes, 60);
      if (studyTime === null || breakTime === null) return state;
      const next = { ...state, studyConfig: { studyTime, breakTime } };
      return state.mode === 'study' && !state.isActive && !state.isTransitioning
        ? withDuration(next, state.currentPhase === 'study' ? studyTime : breakTime)
        : next;
    }
    case 'timerConfig': {
      if (action.minutes === '' || action.minutes == null || !Number.isFinite(Number(action.minutes))) return state;
      const duration = Math.min(180 * 60, Math.max(1, Math.round(Number(action.minutes) * 60)));
      const next = { ...state, timerConfig: { duration } };
      return state.mode === 'timer' && !state.isActive ? withDuration(next, duration) : next;
    }
    case 'maxCycles': {
      const value = typeof action.value === 'function' ? action.value(state.maxCycles) : action.value;
      return CYCLES.includes(String(value)) ? { ...state, maxCycles: String(value) } : state;
    }
    default:
      return state;
  }
};
