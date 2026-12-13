/** Write the shared snapshot to the StudySessionState/Default view model. */
export function applyRiveStudySnapshot(viewModel, snapshot) {
  if (!viewModel) throw new Error('The Rive artboard has no default StudySessionState view model.');

  const fields = [
    ['number', 'progress', snapshot.progress],
    ['number', 'cycle', snapshot.cycle ?? 0],
    ['boolean', 'isRunning', snapshot.isRunning],
    ['boolean', 'isBreak', snapshot.phase === 'break'],
    ['boolean', 'motionAllowed', snapshot.motionAllowed],
    ['boolean', 'isTransitioning', snapshot.isTransitioning],
    ['string', 'phase', snapshot.phase],
  ];

  // Validate the whole contract before writing, so a mismatched file fails
  // clearly instead of silently leaving a partly synchronized scene.
  const properties = fields.map(([type, name, value]) => {
    const property = viewModel[type](name);
    if (!property) throw new Error(`The Rive view model is missing ${type} property "${name}".`);
    return [property, value];
  });
  for (const [property, value] of properties) property.value = value;
}
