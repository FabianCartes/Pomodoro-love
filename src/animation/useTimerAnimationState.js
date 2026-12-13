import { useReducedMotion } from 'framer-motion';
import { useTimer } from '../context/TimerContext';
import { getTimerAnimationState } from './timerAnimationState';

/** Use inside TimerProvider, including its mini-player portal. */
export function useTimerAnimationState() {
  const timer = useTimer();
  const reducedMotion = useReducedMotion();

  if (!timer) throw new Error('useTimerAnimationState must be used within TimerProvider.');
  return getTimerAnimationState(timer, { reducedMotion });
}
