/**
 * Read-only visual snapshot shared by future Rive and GSAP scenes.
 * Progress is 0..1 within the current phase, not the whole study plan.
 * Countdown values follow TimerContext's displayed-second updates; this helper
 * never creates a clock or advances a phase. A renderer may interpolate between
 * snapshots, but pause, reset and phase changes must seek to the latest snapshot.
 */
export function getTimerAnimationState(timer, { reducedMotion = false } = {}) {
  const isStopwatch = timer.mode === 'stopwatch';
  const durationSeconds = !isStopwatch && Number.isFinite(timer.initialTime)
    ? Math.max(0, timer.initialTime)
    : 0;
  const progress = durationSeconds > 0 && Number.isFinite(timer.progressPercentage)
    ? Math.min(1, Math.max(0, timer.progressPercentage / 100))
    : 0;
  const elapsedMs = isStopwatch
    ? (Number.isFinite(timer.elapsedTime) ? Math.max(0, timer.elapsedTime) : 0)
    : progress * durationSeconds * 1000;

  return {
    mode: timer.mode,
    // currentPhase can retain a previous study value in the other timer modes.
    phase: timer.mode === 'study'
      ? (timer.currentPhase === 'break' ? 'break' : 'study')
      : timer.mode,
    cycle: timer.mode === 'study' ? timer.currentCycle : null,
    durationSeconds,
    progress,
    elapsedMs,
    isRunning: Boolean(timer.isActive && !timer.isTransitioning),
    isTransitioning: Boolean(timer.isTransitioning),
    // Completion refers to this phase, including the transition overlay.
    isComplete: durationSeconds > 0 && progress === 1,
    // Render the current pose even when decorative movement is disabled.
    motionAllowed: Boolean(timer.animationsEnabled && !reducedMotion),
  };
}
