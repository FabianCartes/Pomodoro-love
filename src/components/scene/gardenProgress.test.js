import test from 'node:test';
import assert from 'node:assert/strict';
import { GARDEN_GROUPS, getGardenState, getPlantGrowth, shouldCelebrateGarden } from './gardenProgress.js';

test('garden progress clamps bad timer values and keeps milestone boundaries exact', () => {
  for (const value of [NaN, Infinity, -Infinity, undefined, null, '0.5', -2]) {
    assert.equal(getGardenState(value).progress, 0);
  }
  assert.equal(getGardenState(2).progress, 1);
  for (let count = 1; count <= 4; count += 1) {
    assert.equal(getGardenState(count / 4 - 0.00001).bloomCount, count - 1);
    assert.equal(getGardenState(count / 4).bloomCount, count);
  }
});

test('each flower group grows continuously, finishing at its study checkpoint', () => {
  for (const [index, group] of GARDEN_GROUPS.entries()) {
    assert.equal(getPlantGrowth(group.start, group), 0);
    assert.ok(Math.abs(getPlantGrowth((group.start + group.end) / 2, group) - 0.5) < 1e-12);
    assert.equal(getPlantGrowth((index + 1) / 4, group), 1);
    let last = 0;
    for (let step = 0; step <= 100; step += 1) {
      const amount = getPlantGrowth(step / 100, group);
      assert.ok(amount >= last && amount <= 1);
      last = amount;
    }
  }
});

test('break retains a full garden and a new study phase starts again', () => {
  const resting = getGardenState(0, { isBreak: true });
  assert.equal(resting.progress, 1);
  assert.equal(resting.bloomCount, 4);
  assert.equal(getGardenState(0).growth, 0);
  assert.equal(getGardenState(0.5, { mode: 'timer' }).progress, 0.5);
});

test('stopwatch has a resting composition without a fictional percentage or achievement', () => {
  const state = getGardenState(0.99, { mode: 'stopwatch' });
  assert.equal(state.progress, 0);
  assert.equal(state.bloomCount, 0);
  assert.equal(state.hasProgress, false);
  assert.ok(state.growth > 0 && state.growth < 1);
});

test('completion celebrates the real crossing even when the final tick stops the clock', () => {
  const previous = { progress: 0.99, active: true, isBreak: false, mode: 'study' };
  const final = { progress: 1, active: false, isBreak: false, mode: 'study', motionAllowed: true };
  assert.equal(shouldCelebrateGarden(previous, final), true);
  assert.equal(shouldCelebrateGarden(null, final), false, 'opening a completed scene is not completion');
  assert.equal(shouldCelebrateGarden(final, final), false, 'a completed scene does not repeat its celebration');
  assert.equal(shouldCelebrateGarden(previous, { ...final, motionAllowed: false }), false);
  assert.equal(shouldCelebrateGarden(previous, { ...final, isBreak: true }), false);
  assert.equal(shouldCelebrateGarden(previous, { ...final, mode: 'timer' }), false);
  assert.equal(shouldCelebrateGarden({ ...previous, active: false }, final), false);
  assert.equal(shouldCelebrateGarden({ ...previous, mode: 'stopwatch' }, { ...final, mode: 'stopwatch' }), false);
});
