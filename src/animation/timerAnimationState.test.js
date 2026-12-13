import test from 'node:test';
import assert from 'node:assert/strict';
import { getTimerAnimationState } from './timerAnimationState.js';

const timer = (overrides = {}) => ({
  mode: 'study',
  currentPhase: 'study',
  currentCycle: 1,
  initialTime: 900,
  elapsedTime: 0,
  progressPercentage: 0,
  isActive: false,
  isTransitioning: false,
  animationsEnabled: true,
  ...overrides,
});

test('countdown snapshot follows current phase progress and duration', () => {
  const snapshot = getTimerAnimationState(timer({
    progressPercentage: 25,
    isActive: true,
    currentCycle: 2,
  }));
  assert.deepEqual(snapshot, {
    mode: 'study',
    phase: 'study',
    cycle: 2,
    durationSeconds: 900,
    progress: 0.25,
    elapsedMs: 225000,
    isRunning: true,
    isTransitioning: false,
    isComplete: false,
    motionAllowed: true,
  });
});

test('stopwatch and standalone timer ignore a residual study phase', () => {
  const stopwatch = getTimerAnimationState(timer({
    mode: 'stopwatch',
    currentPhase: 'break',
    elapsedTime: 12345,
    progressPercentage: 100,
    isActive: true,
  }));
  assert.equal(stopwatch.phase, 'stopwatch');
  assert.equal(stopwatch.cycle, null);
  assert.equal(stopwatch.durationSeconds, 0);
  assert.equal(stopwatch.progress, 0);
  assert.equal(stopwatch.elapsedMs, 12345);
  assert.equal(stopwatch.isComplete, false);

  const countdown = getTimerAnimationState(timer({
    mode: 'timer', currentPhase: 'break', initialTime: 60, progressPercentage: 50,
  }));
  assert.equal(countdown.phase, 'timer');
  assert.equal(countdown.cycle, null);
  assert.equal(countdown.progress, 0.5);
  assert.equal(countdown.elapsedMs, 30000);
});

test('pause, reset and delayed updates use snapshots without a second clock', () => {
  const input = timer({ progressPercentage: 40, isActive: true });
  Object.freeze(input);
  assert.equal(getTimerAnimationState(input).progress, 0.4);
  assert.equal(getTimerAnimationState(input).progress, 0.4);

  const paused = getTimerAnimationState({ ...input, isActive: false });
  assert.equal(paused.progress, 0.4);
  assert.equal(paused.isRunning, false);
  assert.equal(getTimerAnimationState(timer()).progress, 0);
  assert.equal(getTimerAnimationState({ ...input, progressPercentage: 92 }).progress, 0.92);
});

test('completion survives the transition and the next phase starts at zero', () => {
  const completed = getTimerAnimationState(timer({
    progressPercentage: 100, isTransitioning: true,
  }));
  assert.equal(completed.isComplete, true);
  assert.equal(completed.isRunning, false);
  assert.equal(completed.phase, 'study');

  const next = getTimerAnimationState(timer({
    currentPhase: 'break', initialTime: 300, isActive: true,
  }));
  assert.equal(next.phase, 'break');
  assert.equal(next.durationSeconds, 300);
  assert.equal(next.progress, 0);
  assert.equal(next.isComplete, false);
  assert.equal(next.isRunning, true);
});

test('motion preferences stop decoration while preserving progress and clock state', () => {
  for (const animationsEnabled of [true, false]) {
    for (const reducedMotion of [true, false]) {
      const snapshot = getTimerAnimationState(timer({
        animationsEnabled, isActive: true, progressPercentage: 75,
      }), { reducedMotion });
      assert.equal(snapshot.motionAllowed, animationsEnabled && !reducedMotion);
      assert.equal(snapshot.progress, 0.75);
      assert.equal(snapshot.isRunning, true);
    }
  }
});

test('invalid and out-of-range progress cannot produce unusable animation values', () => {
  assert.equal(getTimerAnimationState(timer({ progressPercentage: -20 })).progress, 0);
  assert.equal(getTimerAnimationState(timer({ progressPercentage: 120 })).progress, 1);
  for (const value of [NaN, Infinity, undefined]) {
    const invalidProgress = getTimerAnimationState(timer({ progressPercentage: value }));
    assert.equal(invalidProgress.progress, 0);
    assert.equal(invalidProgress.elapsedMs, 0);
    const invalidDuration = getTimerAnimationState(timer({ initialTime: value, progressPercentage: 100 }));
    assert.equal(invalidDuration.progress, 0);
    assert.equal(invalidDuration.isComplete, false);
  }
});
