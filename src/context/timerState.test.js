import test from 'node:test';
import assert from 'node:assert/strict';
import { createTimerState, timerReducer } from './timerState.js';

const reduce = (state, type, rest = {}) => timerReducer(state, { type, ...rest });

test('countdown catches up after a throttled tab and pause preserves fractional seconds', () => {
  let state = reduce(createTimerState(), 'changeMode', { mode: 'timer' });
  state = reduce(state, 'toggle', { now: 1000 });
  state = reduce(state, 'tick', { now: 91450 });
  assert.equal(state.timeRemaining, 210);
  state = reduce(state, 'toggle', { now: 91500 });
  assert.equal(state.remainingMs, 209500);
  state = reduce(state, 'toggle', { now: 200000 });
  state = reduce(state, 'tick', { now: 409499 });
  assert.equal(state.timeRemaining, 1);
  state = reduce(state, 'tick', { now: 409500 });
  assert.equal(state.timeRemaining, 0);
  assert.equal(state.isActive, false);
});

test('stopwatch measures real elapsed time and excludes paused time', () => {
  let state = reduce(createTimerState(), 'changeMode', { mode: 'stopwatch' });
  state = reduce(state, 'toggle', { now: 1000 });
  state = reduce(state, 'toggle', { now: 5600 });
  assert.equal(state.elapsedTime, 4600);
  state = reduce(state, 'tick', { now: 9000 });
  assert.equal(state.elapsedTime, 4600);
  state = reduce(state, 'toggle', { now: 10000 });
  state = reduce(state, 'tick', { now: 11500 });
  assert.equal(state.elapsedTime, 6100);
});

test('pausing within the same displayed second retains the exact remainder', () => {
  let state = reduce(createTimerState(), 'toggle', { now: 0 });
  assert.equal(reduce(state, 'tick', { now: 100 }), state);
  state = reduce(state, 'toggle', { now: 250 });
  assert.equal(state.remainingMs, 899750);
  state = reduce(state, 'toggle', { now: 5000 });
  assert.equal(state.deadline, 904750);
});

test('study automatically alternates phases and stops after all selected cycles', () => {
  let state = reduce(createTimerState(), 'studyConfig', { studyMinutes: 1, breakMinutes: 1 });
  state = reduce(state, 'maxCycles', { value: '2' });
  state = reduce(state, 'toggle', { now: 0 });
  let now = 0;
  for (let phase = 0; phase < 4; phase += 1) {
    now += 60000;
    state = reduce(state, 'tick', { now });
    assert.equal(state.isTransitioning, true);
    assert.equal(state.isActive, false);
    now += 3500;
    state = reduce(state, 'finishTransition', { expectedEnd: state.transitionEndsAt, now });
    assert.equal(state.currentPhase, phase % 2 === 0 ? 'break' : 'study');
    assert.equal(state.isActive, phase < 3);
  }
  assert.equal(state.currentCycle, 1);
  assert.equal(state.timeRemaining, 60);
});

test('reset and mode changes invalidate pending transition callbacks', () => {
  let state = reduce(createTimerState(), 'toggle', { now: 0 });
  state = reduce(state, 'tick', { now: 900000 });
  const expectedEnd = state.transitionEndsAt;
  state = reduce(state, 'reset');
  state = reduce(state, 'finishTransition', { expectedEnd, now: 903500 });
  assert.equal(state.currentPhase, 'study');
  assert.equal(state.isActive, false);
  assert.equal(state.timeRemaining, 900);
  state = reduce(state, 'toggle', { now: 1000000 });
  state = reduce(state, 'tick', { now: 1900000 });
  const secondEnd = state.transitionEndsAt;
  state = reduce(state, 'changeMode', { mode: 'stopwatch' });
  state = reduce(state, 'finishTransition', { expectedEnd: secondEnd, now: 1903500 });
  assert.equal(state.mode, 'stopwatch');
  assert.equal(state.isActive, false);
});

test('invalid configuration is rejected and durations are bounded', () => {
  const original = createTimerState();
  assert.equal(reduce(original, 'studyConfig', { studyMinutes: NaN, breakMinutes: 5 }), original);
  assert.equal(reduce(original, 'timerConfig', { minutes: Infinity }), original);
  assert.equal(reduce(original, 'timerConfig', { minutes: '' }), original);
  const study = reduce(original, 'studyConfig', { studyMinutes: 999, breakMinutes: 999 });
  assert.equal(study.studyConfig.studyTime, 10800);
  assert.equal(study.studyConfig.breakTime, 3600);
  assert.equal(reduce(original, 'timerConfig', { minutes: 0.01 }).timerConfig.duration, 1);
});
