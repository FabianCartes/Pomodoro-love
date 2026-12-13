import { useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';
import { useGSAP } from '@gsap/react';
import { LivingCanopy, LivingCurtain } from './LivingBotanicals';
import { useMotionPreference } from '../../animation/useMotionPreference';
import './ForestTransition.css';

gsap.registerPlugin(MorphSVGPlugin, useGSAP);

/** The real timer still owns the 3.5-second transition. This is presentation only. */
export function ForestTransition({ children, animationsEnabled = true }) {
  const scope = useRef(null);
  const reduced = useMotionPreference();
  const moving = animationsEnabled && !reduced;
  useGSAP(() => {
    if (!moving) return;
    const score = gsap.timeline();
    score.from('.forest-curtain--left', { xPercent: -78, rotation: -30, duration: 1.15, ease: 'power2.out' }, 0)
      .from('.forest-curtain--right', { xPercent: 78, rotation: 30, duration: 1.25, ease: 'power2.out' }, .08)
      .from('.transition-canopy', { yPercent: -45, duration: 1.2, ease: 'power2.out' }, 0)
      .from('.phase-transition-content', { y: 14, opacity: 0, duration: .8, ease: 'sine.out' }, .3)
      .to('.transition-seed', { morphSVG: 'M0 12C-41-5-41-46-8-65 22-45 31-7 0 12Z', duration: 1.55, ease: 'sine.inOut' }, .45)
      .fromTo('.transition-vein', { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 1.6, ease: 'sine.inOut' }, .7)
      .fromTo('.transition-twig', { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 2.6, ease: 'sine.inOut' }, .3)
      .to('.forest-curtain--left', { rotation: -4, duration: 1.4, ease: 'sine.inOut' }, 1.6)
      .to('.forest-curtain--right', { rotation: 5, duration: 1.4, ease: 'sine.inOut' }, 1.6);
  }, { scope, dependencies: [moving], revertOnUpdate: true });

  return <motion.div ref={scope} className="phase-transition forest-transition" role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: moving ? .45 : 0 }}>
    <LivingCanopy moving={moving} className="transition-canopy" />
    <div className="forest-curtain forest-curtain--left" aria-hidden="true"><LivingCurtain moving={moving} /></div>
    <div className="forest-curtain forest-curtain--right" aria-hidden="true"><LivingCurtain moving={moving} mirror /></div>
    <div className="phase-transition-content">
      <svg className="transition-growing-leaf" viewBox="-65 -85 130 130" aria-hidden="true">
        <path className="transition-seed" d="M0 12C-18 9-22-13-5-26 13-19 17 3 0 12Z" fill="#a8b579" stroke="#61734b" strokeWidth="2" />
        <path className="transition-vein" d="M0 31Q-13-17-8-53M-9-13-24-25M-9-24 5-36" stroke="#68784d" strokeWidth="2" fill="none" pathLength="1" strokeDasharray="1" strokeDashoffset={moving ? 1 : 0} strokeLinecap="round" />
      </svg>
      <span className="eyebrow">CADA MOMENTO TIENE SU ESTACIÓN</span>
      <h2>{children}</h2>
      <svg className="transition-growing-twig" viewBox="0 0 240 35" aria-hidden="true"><path className="transition-twig" d="M5 25C50 5 70 33 115 17S190 28 234 9" fill="none" stroke="#8b9b65" strokeWidth="2.5" pathLength="1" strokeDasharray="1" strokeDashoffset={moving ? 1 : 0} strokeLinecap="round" /></svg>
    </div>
  </motion.div>;
}
