import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Alignment, Fit, Layout, RuntimeLoader, useRive } from '@rive-app/react-webgl2';
import wasmUrl from '@rive-app/webgl2/rive.wasm?url';
import wasmFallbackUrl from '@rive-app/webgl2/rive_fallback.wasm?url';
import { applyRiveStudySnapshot } from './riveStudyBindings';
import gsap from 'gsap';

// Vite serves both binaries from this installation, matching the JS runtime.
RuntimeLoader.setWasmUrl(wasmUrl);
RuntimeLoader.setWasmFallbackUrl(wasmFallbackUrl);

const defaultSource = `${import.meta.env.BASE_URL}animations/study-companion.riv`;
/**
 * Give the parent a height and pass the read-only useTimerAnimationState snapshot.
 * A composite artboard can be selected if it exposes the same view-model fields.
 * Each surface owns its instance/canvas; the React runtime owns its render loop,
 * resize observer and cleanup. No animation event ever writes to the timer.
 */
export function RiveStudyScene({
  snapshot,
  src = defaultSource,
  artboard = 'StudyCompanion',
  stateMachine = 'StudySession',
  fit = Fit.Contain,
  alignment = Alignment.Center,
  fallback = null,
  className,
  style,
  onError,
  onReady,
}) {
  // useRive reads these options at creation; changing the file or artboard must
  // dispose the previous instance instead of keeping its old bindings alive.
  return <RiveStudySceneInstance
    key={JSON.stringify([src, artboard, stateMachine, fit, alignment])}
    src={src}
    artboard={artboard}
    stateMachine={stateMachine}
    fit={fit}
    alignment={alignment}
    snapshot={snapshot}
    fallback={fallback}
    className={className}
    style={style}
    onError={onError}
    onReady={onReady}
  />;
}

function RiveStudySceneInstance({
  src, artboard, stateMachine, fit, alignment,
  snapshot, fallback, className, style, onError, onReady,
}) {
  const latest = useRef({ snapshot, onError, onReady });
  const mounted = useRef(false);
  const failed = useRef(false);
  const previousSample = useRef(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);
  const [layout] = useState(() => new Layout({ fit, alignment }));

  useLayoutEffect(() => {
    latest.current = { snapshot, onError, onReady };
  }, [snapshot, onError, onReady]);

  useLayoutEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const fail = useCallback((reason) => {
    if (!mounted.current || failed.current) return;
    failed.current = true;
    // LoadError is a Rive event whose data contains the runtime's actual cause.
    const detail = typeof reason === 'string' ? reason : reason?.data;
    const nextError = reason instanceof Error
      ? reason
      : new Error(typeof detail === 'string' ? detail : 'No se pudo cargar la escena Rive.');
    setError(nextError);
    latest.current.onError?.(nextError);
  }, []);

  const { rive, RiveComponent } = useRive({
    src,
    artboard,
    stateMachine,
    layout,
    autoBind: true,
    autoplay: true,
    shouldDisableRiveListeners: true,
    shouldDisableGamepad: true,
    automaticallyHandleEvents: false,
    enableRiveAssetCDN: false,
    onLoadError: fail,
    onRiveReady(instance) {
      if (!mounted.current || failed.current) return;
      try {
        if (!instance.contents.artboards?.some((entry) => entry.name === artboard)) {
          throw new Error(`El archivo Rive no contiene el artboard "${artboard}".`);
        }
        if (!instance.stateMachineNames.includes(stateMachine)) {
          throw new Error(`El artboard Rive no contiene la máquina "${stateMachine}".`);
        }
        // Called before the first state-machine advance, unlike binding hooks.
        applyRiveStudySnapshot(instance.viewModelInstance, latest.current.snapshot);
        instance.bind();
        setReady(true);
        latest.current.onReady?.(instance);
      } catch (reason) {
        fail(reason);
      }
    },
  });

  useLayoutEffect(() => {
    if (!rive || error) return;
    let interpolation;
    try {
      const now = performance.now();
      const previous = previousSample.current;
      const property = rive.viewModelInstance.number('progress');
      const sameSession = previous && previous.snapshot.mode === snapshot.mode
        && previous.snapshot.phase === snapshot.phase && previous.snapshot.cycle === snapshot.cycle;
      const canInterpolate = sameSession && snapshot.motionAllowed && snapshot.isRunning
        && !snapshot.isTransitioning && snapshot.progress >= previous.snapshot.progress
        && snapshot.progress - previous.snapshot.progress < .08;
      // Smooth only the visual pose between observed timer samples. Reset,
      // pause and phase/mode changes seek exactly; this never advances time.
      applyRiveStudySnapshot(rive.viewModelInstance, canInterpolate ? { ...snapshot, progress: property.value } : snapshot);
      if (canInterpolate) interpolation = gsap.to(property, {
        value: snapshot.progress, duration: Math.min(1, Math.max(.08, (now - previous.at) / 1000)), ease: 'none',
      });
      previousSample.current = { at: now, snapshot };
    } catch (reason) {
      fail(reason);
    }
    return () => interpolation?.kill();
  }, [rive, snapshot, error, fail]);

  // Keep the machine running so bindings also apply while the timer is paused
  // or motion is off. RML binds pose to progress and uses motionAllowed and
  // isTransitioning to select Still; isRunning/isBreak select its other moods.
  // Calling pause() would freeze bindings and prevent reset/progress updates.
  // useRive suspends offscreen rendering; the runtime handles page visibility.
  return <div
    className={className}
    style={{ position: 'relative', width: '100%', height: '100%', background: 'transparent', ...style }}
    data-rive-status={error ? 'error' : ready ? 'ready' : 'loading'}
    data-rive-artboard={artboard}
    data-rive-progress={snapshot.progress}
    data-rive-phase={snapshot.phase}
    data-rive-motion={snapshot.motionAllowed ? 'allowed' : 'reduced'}
  >
    {(!ready || error) && fallback}
    {error && <p className="rive-scene-status" role="status" style={{ position: 'absolute', insetInline: 12, bottom: 8, margin: 0, textAlign: 'center', fontSize: 12 }}>
      La escena animada no está disponible. El temporizador sigue funcionando.
    </p>}
    {!error && <RiveComponent
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'transparent', pointerEvents: 'none', visibility: ready ? 'visible' : 'hidden' }}
      aria-hidden="true"
      tabIndex={-1}
    />}
  </div>;
}
