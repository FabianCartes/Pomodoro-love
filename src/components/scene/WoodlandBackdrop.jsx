import { memo, useRef } from 'react';
import { useMotionPreference } from '../../animation/useMotionPreference';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { LivingCanopy, LivingUnderstory } from './LivingBotanicals';
import './WoodlandBackdrop.css';

gsap.registerPlugin(useGSAP);
const ASSETS = `${import.meta.env.BASE_URL}assets/woodland/`;

export const WoodlandBackdrop = memo(function WoodlandBackdrop({ animationsEnabled = true }) {
  const scope = useRef(null);
  const reducedMotion = useMotionPreference();
  const moving = animationsEnabled && !reducedMotion;

  useGSAP(() => {
    if (!moving) return;
    gsap.utils.toArray('.woodland-drifting-leaf').forEach((leaf, index) => {
      gsap.fromTo(leaf, { y: -70, x: -30, rotation: -60, opacity: 0 }, {
        keyframes: [
          { opacity: .7, duration: 1 },
          { x: 65 + index * 12, y: 180 + index * 30, rotation: 80, duration: 9 + index, ease: 'sine.inOut' },
          { opacity: 0, y: 250 + index * 30, duration: 2 },
        ], repeat: -1, delay: index * 2.8, repeatDelay: 3 + index,
      });
    });
  }, { scope, dependencies: [moving], revertOnUpdate: true });

  return <div ref={scope} className={`woodland-world ${!moving ? 'woodland-world--still' : ''}`} aria-hidden="true">
    <img className="woodland-world-base" src={`${ASSETS}living-backplate.webp`} alt="" fetchPriority="high" draggable="false" />
    <LivingCanopy moving={moving} />
    <LivingUnderstory moving={moving} />
    <div className="woodland-leaf-fall">{Array.from({ length: 5 }, (_, index) => <svg key={index} className="woodland-drifting-leaf" style={{ left: `${13 + index * 19}%`, top: `${8 + index % 3 * 7}%` }} width="23" height="33" viewBox="0 0 23 33"><path d="M3 28C-3 13 8 3 20 2 21 18 14 30 3 28Z" fill={index % 2 ? '#b5ad63' : '#91a369'} stroke="#667546" strokeWidth="1.3" /><path d="M3 31 17 7" fill="none" stroke="#667546" strokeWidth="1" /></svg>)}</div>
  </div>;
});
