import { lazy, memo, Suspense, useMemo, useRef } from 'react';
import { useMotionPreference } from '../../animation/useMotionPreference';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { getGardenState, shouldCelebrateGarden } from './gardenProgress';
import { LivingMeadow, MossyLog } from './LivingBotanicals';
import './CottageGarden.css';

gsap.registerPlugin(useGSAP);
const ASSETS = `${import.meta.env.BASE_URL}assets/woodland/`;
const RiveStudyScene = lazy(() => import('../../animation/RiveStudyScene').then((module) => ({ default: module.RiveStudyScene })));

function Butterfly({ index }) {
  return <div className={`forest-butterfly forest-butterfly--${index}`}><svg viewBox="0 0 56 44" fill="none" aria-hidden="true">
    <g className="forest-butterfly-wing forest-butterfly-wing--left"><path d="M27 23C8 22 1 9 7 3 14-3 23 9 27 23ZM26 23C10 17 6 32 13 38 22 42 27 30 27 23Z" fill={index % 2 ? '#dca557' : '#a5a2bf'} stroke="#65513e" strokeWidth="2.4" /><path d="m11 8 7 7m-3 15 5-4" stroke="#f8e9bb" strokeWidth="4" strokeLinecap="round" /></g>
    <g className="forest-butterfly-wing forest-butterfly-wing--right"><path d="M29 23C48 22 55 9 49 3 42-3 33 9 29 23ZM30 23C46 17 50 32 43 38 34 42 29 30 29 23Z" fill={index % 2 ? '#dca557' : '#a5a2bf'} stroke="#65513e" strokeWidth="2.4" /><path d="m45 8-7 7m3 15-5-4" stroke="#f8e9bb" strokeWidth="4" strokeLinecap="round" /></g>
    <path d="M28 12v23m0-21-5-9m5 9 5-9" stroke="#65513e" strokeWidth="3" strokeLinecap="round" />
  </svg></div>;
}

export const CottageGarden = memo(function CottageGarden({
  progress = 0, active = false, isBreak = false, mode = 'study', cycle = 1, isTransitioning = false,
  animationsEnabled = true, compact = false, embedded = false, className = '',
}) {
  const scope = useRef(null);
  const previous = useRef(null);
  const reducedMotion = useMotionPreference();
  const motionAllowed = animationsEnabled && !reducedMotion;
  const garden = getGardenState(progress, { isBreak, mode });
  const poster = `${ASSETS}companion-stage-${Math.floor(garden.growth * 4) * 25}.png`;
  const snapshot = useMemo(() => ({
    mode, phase: isBreak ? 'break' : mode === 'study' ? 'study' : mode,
    cycle, progress: garden.growth, isRunning: active && !isTransitioning,
    isTransitioning, motionAllowed,
  }), [mode, isBreak, cycle, garden.growth, active, isTransitioning, motionAllowed]);

  useGSAP(() => {
    if (!motionAllowed) return;
    gsap.utils.toArray('.forest-butterfly').forEach((butterfly, index) => {
      gsap.timeline({ repeat: -1, delay: index * 1.4 })
        .to(butterfly, { x: -40, y: -25, rotation: -11, duration: 4 + index, ease: 'sine.inOut' })
        .to(butterfly, { x: 55, y: -58, rotation: 16, duration: 5 + index, ease: 'sine.inOut' })
        .to(butterfly, { x: 0, y: 0, rotation: 0, duration: 5, ease: 'sine.inOut' });
    });
    gsap.to('.forest-butterfly-wing', { scaleX: .3, duration: .38, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .07 });
    gsap.utils.toArray('.forest-firefly').forEach((mote, index) => {
      gsap.fromTo(mote, { x: -8, y: 7, opacity: .15, scale: .6 }, {
        x: 15 + index % 3 * 5, y: -18 - index % 4 * 6, opacity: .9, scale: 1,
        duration: 2.8 + index % 4, delay: index * .3, repeat: -1, yoyo: true, ease: 'sine.inOut',
      });
    });
    gsap.to('.forest-sunbeam', { opacity: .65, rotation: 4, xPercent: 3, duration: 9, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  }, { scope, dependencies: [motionAllowed], revertOnUpdate: true });

  useGSAP(() => {
    const current = { progress, active, isBreak, mode, motionAllowed };
    if (shouldCelebrateGarden(previous.current, current)) {
      gsap.fromTo('.forest-celebration i', { y: 30, x: 0, opacity: 0, scale: .2 }, {
        keyframes: [{ opacity: 1, scale: 1, duration: .4 }, { y: -120, x: (index) => index % 2 ? 50 : -50, opacity: 0, duration: 2.8 }], stagger: .06, ease: 'sine.out',
      });
    }
    if (!motionAllowed || garden.growth < 1) gsap.set('.forest-celebration i', { opacity: 0 });
    previous.current = current;
  }, { scope, dependencies: [progress, active, isBreak, mode, motionAllowed, garden.growth], revertOnUpdate: true });

  const label = mode === 'stopwatch'
    ? 'Un gato y sus amigos del bosque. Cronómetro sin meta de duración.'
    : isBreak ? 'El bosque está completo y sus personajes descansan.'
      : `El bosque crece contigo: ${Math.round(garden.progress * 100)} por ciento. ${garden.stageLabel}.`;

  return <div ref={scope} className={`cottage-garden woodland-scene ${embedded ? 'cottage-garden--embedded' : ''} ${compact ? 'cottage-garden--compact' : ''} ${!motionAllowed ? 'cottage-garden--still' : ''} ${className}`} role="img" aria-label={label}
    data-progress={garden.hasProgress ? garden.progress.toFixed(4) : 'untimed'} data-bloom-count={garden.bloomCount} data-motion={motionAllowed ? 'active' : 'still'}>
    {!embedded && <img className="forest-backdrop" src={`${ASSETS}living-backplate.webp`} alt="" draggable="false" />}
    <div className="forest-sunbeam" aria-hidden="true" />
    <div className="forest-diorama">
      <MossyLog />
      <div className="woodland-rive"><Suspense fallback={<div className="forest-poster"><img src={poster} alt="" /></div>}><RiveStudyScene snapshot={snapshot} fallback={<div className="forest-poster"><img src={poster} alt="" /></div>} /></Suspense></div>
      <LivingMeadow progress={garden.growth} active={active && !isTransitioning} moving={motionAllowed} />
    </div>
    <div className="forest-ambient" aria-hidden="true">
      <Butterfly index={1} />{!compact && <Butterfly index={2} />}
      {Array.from({ length: compact ? 5 : 13 }, (_, index) => <i className="forest-firefly" key={index} style={{ left: `${11 + index * 31 % 81}%`, top: `${16 + index * 17 % 61}%`, '--firefly-delay': `${index * .4}s` }} />)}
    </div>
    <div className="forest-emergence" aria-hidden="true" style={{ opacity: Math.max(0, (garden.growth - .68) / .32) }}><span /><span /><span /></div>
    <div className="forest-celebration" aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <i key={index} style={{ left: `${18 + index * 19 % 72}%`, top: `${34 + index % 4 * 9}%` }} />)}</div>
  </div>;
});
