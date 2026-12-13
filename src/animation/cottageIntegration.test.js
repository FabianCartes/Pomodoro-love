import test from 'node:test';
import assert from 'node:assert/strict';
import { createTimerState, timerReducer } from '../context/timerState.js';
import { getTimerAnimationState } from './timerAnimationState.js';
import { getGardenState } from '../components/scene/gardenProgress.js';

const START = Date.UTC(2026, 0, 1);
const dispatch = (state, type, payload = {}) => timerReducer(state, { type, ...payload });

function startStudy(minutes, breakMinutes = 5) {
  const configured = dispatch(createTimerState(), 'studyConfig', {
    studyMinutes: minutes,
    breakMinutes,
  });
  return dispatch(configured, 'toggle', { now: START });
}

// TimerContext exposes this displayed-phase percentage with the reducer state.
// All time changes below go through the real reducer; no visual clock is used.
function sceneFor(state, { animationsEnabled = true, reducedMotion = false } = {}) {
  const progressPercentage = state.mode === 'stopwatch' || !state.initialTime
    ? 0
    : ((state.initialTime - state.timeRemaining) / state.initialTime) * 100;
  const snapshot = getTimerAnimationState({
    ...state,
    progressPercentage,
    animationsEnabled,
  }, { reducedMotion });
  return {
    snapshot,
    garden: getGardenState(snapshot.progress, {
      mode: snapshot.mode,
      isBreak: snapshot.phase === 'break',
    }),
  };
}

const checkpointPoses = [0.25, 0.5, 0.75].map((progress) => getGardenState(progress));
for (const minutes of [15, 25, 45, 60, 180]) {
  test(`${minutes}-minute study reaches the same garden at 25%, 50% and 75%`, () => {
    let state = startStudy(minutes);
    assert.equal(sceneFor(state).garden.growth, 0);
    for (const [index, fraction] of [0.25, 0.5, 0.75].entries()) {
      state = dispatch(state, 'tick', { now: START + minutes * 60_000 * fraction });
      const { snapshot, garden } = sceneFor(state);
      assert.equal(snapshot.durationSeconds, minutes * 60);
      assert.equal(snapshot.progress, fraction);
      assert.equal(snapshot.isRunning, true);
      assert.equal(garden.bloomCount, index + 1);
      assert.deepEqual(garden, checkpointPoses[index]);
    }
  });
}

test('pausing freezes the garden, resuming excludes idle time, and reset restores its start', () => {
  let state = startStudy(15);
  state = dispatch(state, 'tick', { now: START + 225_000 });
  const beforePause = sceneFor(state).garden;
  state = dispatch(state, 'toggle', { now: START + 225_250 });
  assert.equal(state.remainingMs, 674_750);
  assert.equal(sceneFor(state).snapshot.isRunning, false);
  assert.deepEqual(sceneFor(state).garden, beforePause);

  // A tick while paused cannot grow the garden, even after a long absence.
  state = dispatch(state, 'tick', { now: START + 2_000_000 });
  assert.deepEqual(sceneFor(state).garden, beforePause);
  state = dispatch(state, 'toggle', { now: START + 2_000_000 });
  state = dispatch(state, 'tick', { now: state.deadline - 450_000 });
  assert.equal(sceneFor(state).snapshot.progress, 0.5);
  assert.equal(sceneFor(state).garden.bloomCount, 2);

  state = dispatch(state, 'reset');
  assert.equal(state.isActive, false);
  assert.equal(state.timeRemaining, 900);
  assert.equal(sceneFor(state).garden.growth, 0);
  assert.equal(sceneFor(state).garden.bloomCount, 0);
});

test('study completion blooms fully, rest retains the flowers, and the next cycle starts afresh', () => {
  let state = startStudy(1, 1);
  state = dispatch(state, 'maxCycles', { value: '2' });
  state = dispatch(state, 'tick', { now: state.deadline });
  let view = sceneFor(state);
  assert.equal(view.snapshot.phase, 'study');
  assert.equal(view.snapshot.isComplete, true);
  assert.equal(view.snapshot.isTransitioning, true);
  assert.equal(view.garden.growth, 1);
  assert.equal(view.garden.bloomCount, 4);

  state = dispatch(state, 'finishTransition', {
    expectedEnd: state.transitionEndsAt,
    now: state.transitionEndsAt,
  });
  view = sceneFor(state);
  assert.equal(view.snapshot.phase, 'break');
  assert.equal(view.snapshot.progress, 0);
  assert.equal(view.snapshot.isRunning, true);
  assert.equal(view.garden.growth, 1, 'rest begins with the completed study garden');

  state = dispatch(state, 'tick', { now: state.deadline });
  view = sceneFor(state);
  assert.equal(view.snapshot.progress, 1);
  assert.equal(view.garden.bloomCount, 4);

  state = dispatch(state, 'finishTransition', {
    expectedEnd: state.transitionEndsAt,
    now: state.transitionEndsAt,
  });
  view = sceneFor(state);
  assert.equal(view.snapshot.phase, 'study');
  assert.equal(view.snapshot.cycle, 2);
  assert.equal(view.snapshot.progress, 0);
  assert.equal(view.garden.growth, 0);
  assert.equal(view.garden.bloomCount, 0);
});

test('a single delayed background tick catches the garden up to the actual deadline', () => {
  let state = startStudy(60);
  state = dispatch(state, 'tick', { now: START + 180_000 });
  assert.equal(sceneFor(state).snapshot.progress, 0.05);

  // No intermediate animation or timer frames occur before this returned tick.
  state = dispatch(state, 'tick', { now: START + 2_700_000 });
  const { snapshot, garden } = sceneFor(state);
  assert.equal(state.timeRemaining, 900);
  assert.equal(snapshot.progress, 0.75);
  assert.deepEqual(garden, checkpointPoses[2]);
});

test('reduced motion and the animation switch preserve the deadline-derived garden pose', () => {
  const state = dispatch(startStudy(45), 'tick', { now: START + 2_025_000 });
  const originalDeadline = state.deadline;
  const reference = sceneFor(state);
  assert.equal(reference.snapshot.progress, 0.75);

  for (const animationsEnabled of [true, false]) {
    for (const reducedMotion of [true, false]) {
      const { snapshot, garden } = sceneFor(state, { animationsEnabled, reducedMotion });
      assert.equal(snapshot.motionAllowed, animationsEnabled && !reducedMotion);
      assert.equal(snapshot.isRunning, true);
      assert.deepEqual(garden, reference.garden);
      assert.equal(state.deadline, originalDeadline);
    }
  }
});

test('standalone timer grows by percentage while the stopwatch never earns fictional progress', () => {
  let state = dispatch(createTimerState(), 'changeMode', { mode: 'timer' });
  state = dispatch(state, 'timerConfig', { minutes: 1 });
  state = dispatch(state, 'toggle', { now: START });
  state = dispatch(state, 'tick', { now: START + 30_000 });
  assert.deepEqual(sceneFor(state).garden, checkpointPoses[1]);
  state = dispatch(state, 'tick', { now: state.deadline });
  assert.equal(state.isTransitioning, false);
  assert.equal(sceneFor(state).garden.growth, 1);

  state = dispatch(state, 'changeMode', { mode: 'stopwatch' });
  state = dispatch(state, 'toggle', { now: START + 100_000 });
  const initialGarden = sceneFor(state).garden;
  state = dispatch(state, 'tick', { now: START + 3_700_000 });
  const { snapshot, garden } = sceneFor(state);
  assert.equal(snapshot.elapsedMs, 3_600_000);
  assert.equal(snapshot.progress, 0);
  assert.equal(garden.hasProgress, false);
  assert.equal(garden.bloomCount, 0);
  assert.deepEqual(garden, initialGarden);
});
