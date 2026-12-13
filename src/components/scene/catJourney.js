const START = { x: 18, y: 80 };
const CONTROL_ONE = { x: 83, y: 84 };
const CONTROL_TWO = { x: 18, y: 39 };
const FINISH = { x: 82, y: 35 };

const STAGE_LABELS = [
  'El viaje comienza',
  'Entre nubes',
  'Cazando estrellas',
  'Casi en órbita',
  '¡Hasta la luna!',
];

export const JOURNEY_PATH = 'M 18 80 C 83 84, 18 39, 82 35';

function curvePoint(progress) {
  const remaining = 1 - progress;
  const first = remaining ** 3;
  const second = 3 * remaining ** 2 * progress;
  const third = 3 * remaining * progress ** 2;
  const fourth = progress ** 3;
  return {
    x: first * START.x + second * CONTROL_ONE.x + third * CONTROL_TWO.x + fourth * FINISH.x,
    y: first * START.y + second * CONTROL_ONE.y + third * CONTROL_TWO.y + fourth * FINISH.y,
  };
}

const ARC_SAMPLES = 200;
const ARC_LENGTHS = [0];
let previousPoint = curvePoint(0);
for (let sample = 1; sample <= ARC_SAMPLES; sample += 1) {
  const point = curvePoint(sample / ARC_SAMPLES);
  ARC_LENGTHS.push(ARC_LENGTHS[sample - 1]
    + Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y));
  previousPoint = point;
}
const TOTAL_LENGTH = ARC_LENGTHS[ARC_SAMPLES];

function traveledRoute(progress) {
  const position = progress * ARC_SAMPLES;
  const sample = Math.min(ARC_SAMPLES - 1, Math.floor(position));
  const fraction = position - sample;
  return (ARC_LENGTHS[sample]
    + (ARC_LENGTHS[sample + 1] - ARC_LENGTHS[sample]) * fraction) / TOTAL_LENGTH;
}

export const JOURNEY_STOPS = [0, 0.25, 0.5, 0.75, 1].map((p) => ({
  p,
  ...curvePoint(p),
}));

export function getJourneyState(value) {
  const progress = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  const point = curvePoint(progress);
  const remaining = 1 - progress;
  const dx = 3 * remaining ** 2 * (CONTROL_ONE.x - START.x)
    + 6 * remaining * progress * (CONTROL_TWO.x - CONTROL_ONE.x)
    + 3 * progress ** 2 * (FINISH.x - CONTROL_TWO.x);
  const dy = 3 * remaining ** 2 * (CONTROL_ONE.y - START.y)
    + 6 * remaining * progress * (CONTROL_TWO.y - CONTROL_ONE.y)
    + 3 * progress ** 2 * (FINISH.y - CONTROL_TWO.y);
  const angle = Math.max(-12, Math.min(12, Math.atan2(dy, dx) * 180 / Math.PI));
  const stageIndex = Math.min(4, Math.floor(progress * 4));

  return {
    progress,
    routeProgress: traveledRoute(progress),
    ...point,
    angle,
    stageIndex,
    stageLabel: STAGE_LABELS[stageIndex],
    collectedStars: stageIndex,
  };
}
