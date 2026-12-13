// Presentation only; the timer's phase/transition rules are unchanged.
export function getTransitionCopy(timer) {
  if (timer.currentPhase === 'study') return 'El bosque se llenó de vida. Es hora de descansar.';
  if (timer.maxCycles !== 'infinity' && timer.currentCycle >= Number(timer.maxCycles)) return '¡Sesión completada!';
  return 'Volvemos a nuestro bosque.';
}
