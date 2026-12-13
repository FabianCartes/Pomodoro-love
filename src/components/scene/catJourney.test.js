import test from 'node:test';
import assert from 'node:assert/strict';
import { getJourneyState, JOURNEY_PATH, JOURNEY_STOPS } from './catJourney.js';

test('journey clamps invalid progress and lands exactly at its endpoints', () => {
  for (const value of [NaN, Infinity, -Infinity, undefined, null, '0.5', -3]) {
    const state = getJourneyState(value);
    assert.equal(state.progress, 0);
    assert.equal(state.x, 18);
    assert.equal(state.y, 80);
  }
  const end = getJourneyState(5);
  assert.equal(end.progress, 1);
  assert.equal(end.x, 82);
  assert.equal(end.y, 35);
});

test('journey follows the intended curved route and ascends after departure', () => {
  const halfway = getJourneyState(0.5);
  assert.equal(halfway.x, 50.375);
  assert.equal(halfway.y, 60.5);
  let previousY = getJourneyState(0.1).y;
  for (let step = 11; step <= 100; step += 1) {
    const state = getJourneyState(step / 100);
    assert.ok(state.y < previousY, 'the route rises after its initial departure arc');
    assert.ok(state.angle >= -12 && state.angle <= 12, 'the cat keeps a gentle tilt');
    previousY = state.y;
  }
});

test('stars and stage labels change only at the four study checkpoints', () => {
  assert.equal(getJourneyState(0.2499).collectedStars, 0);
  assert.equal(getJourneyState(0.25).stageLabel, 'Entre nubes');
  assert.equal(getJourneyState(0.4999).collectedStars, 1);
  assert.equal(getJourneyState(0.5).stageLabel, 'Cazando estrellas');
  assert.equal(getJourneyState(0.7499).collectedStars, 2);
  assert.equal(getJourneyState(0.75).stageLabel, 'Casi en órbita');
  assert.equal(getJourneyState(0.9999).collectedStars, 3);
  const completed = getJourneyState(1);
  assert.equal(completed.stageIndex, 4);
  assert.equal(completed.collectedStars, 4);
  assert.equal(completed.stageLabel, '¡Hasta la luna!');
});

test('route drawing and checkpoint positions use the same journey geometry', () => {
  assert.equal(JOURNEY_PATH, 'M 18 80 C 83 84, 18 39, 82 35');
  assert.equal(JOURNEY_STOPS.length, 5);
  assert.deepEqual(JOURNEY_STOPS[0], { p: 0, x: 18, y: 80 });
  assert.deepEqual(JOURNEY_STOPS[2], { p: 0.5, x: 50.375, y: 60.5 });
  assert.deepEqual(JOURNEY_STOPS[4], { p: 1, x: 82, y: 35 });
  for (const stop of JOURNEY_STOPS) {
    const state = getJourneyState(stop.p);
    assert.equal(state.x, stop.x);
    assert.equal(state.y, stop.y);
  }
});

test('route fill tracks the cat along the curve rather than assuming constant speed', () => {
  assert.equal(getJourneyState(0).routeProgress, 0);
  assert.equal(getJourneyState(1).routeProgress, 1);
  assert.ok(Math.abs(getJourneyState(0.25).routeProgress - 0.319) < 0.003);
  assert.ok(Math.abs(getJourneyState(0.75).routeProgress - 0.674) < 0.003);
  let previous = 0;
  for (let step = 1; step <= 100; step += 1) {
    const route = getJourneyState(step / 100).routeProgress;
    assert.ok(route > previous && route <= 1);
    previous = route;
  }
});
