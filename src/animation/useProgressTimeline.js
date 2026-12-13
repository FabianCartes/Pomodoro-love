import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

/**
 * Prepares a paused GSAP timeline and seeks it to each timer snapshot.
 * build(timeline) should be stable (useCallback) and add finite, purely visual
 * tweens to that timeline. Selectors are scoped to the supplied React ref.
 * There is no autonomous playback or smoothing: pause, reset, reduced motion
 * and background-tab catch-up all render the latest authoritative pose.
 * Decorative loops, if added later, need a separate motionAllowed/isRunning gate.
 */
export function useProgressTimeline({ scope, build, snapshot }) {
  const timelineRef = useRef(null);

  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true });
    build(timeline);
    timeline.pause();
    timelineRef.current = timeline;
    return () => { timelineRef.current = null; };
  }, { scope, dependencies: [build], revertOnUpdate: true });

  useGSAP(() => {
    // Suppress callbacks: the visual timeline cannot trigger timer transitions.
    timelineRef.current?.pause().progress(snapshot.progress, true);
  }, {
    scope,
    dependencies: [build, snapshot.progress, snapshot.phase, snapshot.cycle, snapshot.isRunning, snapshot.motionAllowed],
  });
}
