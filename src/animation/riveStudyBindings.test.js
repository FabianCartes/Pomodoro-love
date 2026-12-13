import test from 'node:test';
import assert from 'node:assert/strict';
import { applyRiveStudySnapshot } from './riveStudyBindings.js';

function model() {
  const properties = {
    number: { progress: { value: 0 }, cycle: { value: 1 } },
    boolean: {
      isRunning: { value: false }, isBreak: { value: false },
      motionAllowed: { value: true }, isTransitioning: { value: false },
    },
    string: { phase: { value: 'study' } },
  };
  return {
    properties,
    instance: Object.fromEntries(Object.entries(properties).map(([type, fields]) => [type, (name) => fields[name] ?? null])),
  };
}

test('Rive receives progress, phase and playback flags without altering the timer snapshot', () => {
  const { instance, properties } = model();
  const snapshot = Object.freeze({
    progress: 0.75, cycle: 2, isRunning: false, phase: 'break',
    motionAllowed: false, isTransitioning: true,
  });
  applyRiveStudySnapshot(instance, snapshot);
  assert.equal(properties.number.progress.value, 0.75);
  assert.equal(properties.number.cycle.value, 2);
  assert.equal(properties.string.phase.value, 'break');
  assert.equal(properties.boolean.isBreak.value, true);
  assert.equal(properties.boolean.isRunning.value, false);
  assert.equal(properties.boolean.motionAllowed.value, false);
  assert.equal(properties.boolean.isTransitioning.value, true);

  applyRiveStudySnapshot(instance, { ...snapshot, progress: 0, cycle: null, phase: 'timer' });
  assert.equal(properties.number.progress.value, 0);
  assert.equal(properties.number.cycle.value, 0);
  assert.equal(properties.boolean.isBreak.value, false);
});

test('mismatched Rive contracts fail before any partial update', () => {
  const { instance, properties } = model();
  delete properties.string.phase;
  assert.throws(() => applyRiveStudySnapshot(instance, { progress: 0.75 }), /missing string property "phase"/);
  assert.equal(properties.number.progress.value, 0);
  assert.throws(() => applyRiveStudySnapshot(null, {}), /no default StudySessionState/);
});
