export const GARDEN_GROUPS = Object.freeze([
  { id: 'daisies', start: 0, end: 0.25, left: 12, width: 29, height: 44, bottom: -3, mirror: 1 },
  { id: 'meadow', start: 0.18, end: 0.5, left: 33, width: 25, height: 35, bottom: -5, mirror: -1 },
  { id: 'roses', start: 0.4, end: 0.75, left: 53, width: 27, height: 31, bottom: -7, mirror: 1 },
  { id: 'wildflowers', start: 0.64, end: 1, left: 80, width: 26, height: 40, bottom: -7, mirror: -1 },
]);

const STAGES = [
  'Un pequeño comienzo',
  'Despiertan los primeros brotes',
  'Llegan nuevos compañeros',
  'El bosque se llena de vida',
  'Un bosque lleno de pequeños logros',
];

export function clampGardenProgress(value) {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
}

/** A phase's pose, never another clock. Rest keeps the completed garden. */
export function getGardenState(progress = 0, { isBreak = false, mode = 'study' } = {}) {
  const isStopwatch = mode === 'stopwatch';
  const normalized = isStopwatch ? 0 : isBreak ? 1 : clampGardenProgress(progress);
  const bloomCount = Math.min(4, Math.floor(normalized * 4));
  return {
    progress: normalized,
    // A stopwatch has a calm, established garden, not a fictional completion.
    growth: isStopwatch ? 0.58 : normalized,
    hasProgress: !isStopwatch,
    bloomCount,
    stageLabel: isStopwatch ? 'Un momento entre hojas' : isBreak ? 'El bosque también descansa' : STAGES[bloomCount],
  };
}

/** Local reveal amount used by the four overlapping planting intervals. */
export function getPlantGrowth(progress, group) {
  return clampGardenProgress((clampGardenProgress(progress) - group.start) / (group.end - group.start));
}

export function shouldCelebrateGarden(previous, current) {
  return Boolean(previous
    && current.motionAllowed
    && !previous.isBreak && !current.isBreak
    && current.mode !== 'stopwatch' && previous.mode === current.mode
    && (previous.active || current.active)
    && clampGardenProgress(previous.progress) < 1
    && clampGardenProgress(current.progress) === 1);
}
