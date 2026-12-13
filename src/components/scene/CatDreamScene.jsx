import { memo, useId, useState } from 'react';
import './CatDreamScene.css';
import { JourneyRoute } from './JourneyRoute';
import { getJourneyState } from './catJourney';
import './CatJourney.css';

const STARS = Array.from({ length: 26 }, (_, i) => ({
  x: 5 + ((i * 37 + 11) % 90),
  y: 9 + ((i * 23 + 7) % 78),
  size: i % 4 === 0 ? 13 : i % 3 === 0 ? 8 : 4,
  delay: `${(i * 0.63).toFixed(2)}s`,
  duration: `${3.3 + (i % 5) * 0.7}s`,
}));

function Sparkle({ className = '', style }) {
  return <svg className={className} style={style} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 1.5C12.9 9.1 14.9 11.1 22.5 12 14.9 12.9 12.9 14.9 12 22.5 11.1 14.9 9.1 12.9 1.5 12 9.1 11.1 11.1 9.1 12 1.5Z" fill="currentColor" /></svg>;
}

function Paw({ className = '', style }) {
  return <svg className={className} style={style} viewBox="0 0 30 30" aria-hidden="true"><ellipse cx="8" cy="10" rx="3.1" ry="4.3" transform="rotate(-24 8 10)" /><ellipse cx="15" cy="7" rx="3" ry="4.2" /><ellipse cx="22" cy="10" rx="3.1" ry="4.3" transform="rotate(24 22 10)" /><path d="M7 22C6 18 10 16 12 13 13.6 11 16.5 11 18 13 20 16 24 18 23 22 22 26 18 24.5 15 24 12 24.5 8 26 7 22Z" /></svg>;
}

function MoonCatFallback({ id }) {
  return <svg className="dream-cat-fallback" viewBox="0 0 480 480" aria-hidden="true">
    <defs><linearGradient id={`${id}-moon`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e1d0fc" /><stop offset=".5" stopColor="#c4afe9" /><stop offset="1" stopColor="#a18bcf" /></linearGradient><radialGradient id={`${id}-fur`} cx=".4" cy=".3"><stop stopColor="#fffdf4" /><stop offset="1" stopColor="#e8dbe8" /></radialGradient></defs>
    <ellipse cx="244" cy="396" rx="118" ry="18" fill="#a18bcf" opacity=".15" />
    <path d="M316 62C200 63 113 155 126 261 139 373 272 424 350 336 208 359 158 164 316 62Z" fill={`url(#${id}-moon)`} />
    <path d="M316 62C205 77 136 163 147 255" fill="none" stroke="#f8edff" strokeWidth="5" opacity=".65" />
    <g className="dream-fallback-cat"><path d="M212 286C171 324 234 363 296 327 316 315 305 297 287 308" fill="none" stroke="#f7edf2" strokeWidth="30" strokeLinecap="round" /><ellipse cx="246" cy="277" rx="70" ry="66" fill={`url(#${id}-fur)`} /><path d="M186 217 180 150Q179 133 193 140L231 170M262 170 302 142Q316 132 313 151L305 219" fill={`url(#${id}-fur)`} /><path d="M192 182 190 153 214 175M282 175 302 153 301 185" fill="#edb5cb" /><ellipse cx="247" cy="210" rx="70" ry="54" fill={`url(#${id}-fur)`} /><path d="M204 211Q215 223 228 212M266 212Q278 223 290 211" stroke="#695373" strokeWidth="4" fill="none" strokeLinecap="round" /><path d="M239 226 248 231 256 225" fill="#d68f9f" /><path d="M248 230v6m0 0q-8 7-15 0m15 0q7 7 14-1" fill="none" stroke="#b77d98" strokeWidth="2.3" strokeLinecap="round" /><ellipse cx="203" cy="229" rx="12" ry="5" fill="#efb4c3" opacity=".55" /><ellipse cx="292" cy="228" rx="12" ry="5" fill="#efb4c3" opacity=".55" /><ellipse cx="215" cy="313" rx="24" ry="14" fill="#fff7ef" /><ellipse cx="270" cy="315" rx="24" ry="14" fill="#fff7ef" /><path d="m244 255 8 15 18 2-13 12 3 18-16-8-16 8 3-18-13-12 18-2Z" fill="#efc180" /></g>
  </svg>;
}

export const CatDreamScene = memo(function CatDreamScene({ progress = 0, active = false, isBreak = false, compact = false, animationsEnabled = true, journey = false, className = '' }) {
  const unique = useId().replace(/:/g, '');
  const id = `cat-dream-${unique}`;
  const [imageLoaded, setImageLoaded] = useState(false);
  const p = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const isJourney = journey && !isBreak;
  const journeyState = getJourneyState(p);
  const pointerMove = (event) => {
    if (!animationsEnabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--dream-x', `${(event.clientX - rect.left) / rect.width - 0.5}`);
    event.currentTarget.style.setProperty('--dream-y', `${(event.clientY - rect.top) / rect.height - 0.5}`);
  };
  const pointerLeave = (event) => {
    event.currentTarget.style.setProperty('--dream-x', '0');
    event.currentTarget.style.setProperty('--dream-y', '0');
  };

  return <div className={`cat-dream-scene ${animationsEnabled ? 'dream-motion' : 'dream-still'} ${active ? 'dream-active' : ''} ${isBreak ? 'dream-rest' : ''} ${compact ? 'dream-compact' : ''} ${isJourney ? 'dream-journey' : ''} ${className}`} style={{ '--dream-progress': p, '--journey-x': journeyState.x, '--journey-y': journeyState.y, '--journey-angle': `${journeyState.angle}deg` }} onPointerMove={pointerMove} onPointerLeave={pointerLeave} role="img" aria-label={isBreak ? 'Un gatito duerme en la luna entre nubes y estrellas' : isJourney ? `Viaje del gatito: ${Math.round(p * 100)} por ciento. ${journeyState.collectedStars} de 4 estrellas. ${journeyState.stageLabel}` : `Un gatito en su luna de enfoque: ${Math.round(p * 100)} por ciento completado`}>
    <div className="dream-aurora dream-aurora-one" aria-hidden="true" />
    <div className="dream-aurora dream-aurora-two" aria-hidden="true" />
    <div className="dream-grain" aria-hidden="true" />
    <div className="dream-orbit dream-orbit-one" aria-hidden="true"><span /></div>
    <div className="dream-orbit dream-orbit-two" aria-hidden="true"><span /></div>
    <div className="dream-orbit-dashes" aria-hidden="true" />
    <div className="dream-stars" aria-hidden="true">{STARS.map((star, i) => <Sparkle key={i} className={`dream-star ${star.size < 8 ? 'dream-star-dot' : ''}`} style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.size, height: star.size, '--twinkle-delay': star.delay, '--twinkle-duration': star.duration }} />)}</div>
    <div className="dream-shooting-star dream-shooting-star-one" aria-hidden="true" /><div className="dream-shooting-star dream-shooting-star-two" aria-hidden="true" />
    <div className="dream-cloud dream-cloud-back" aria-hidden="true"><span /><span /><span /><span /></div>
    <div className="dream-cloud dream-cloud-left" aria-hidden="true"><span /><span /><span /><span /></div>
    <div className="dream-cloud dream-cloud-right" aria-hidden="true"><span /><span /><span /><span /></div>
    <div className="dream-planet" aria-hidden="true"><span /></div>
    <div className="dream-paws" aria-hidden="true"><Paw className="dream-paw paw-one" /><Paw className="dream-paw paw-two" /><Paw className="dream-paw paw-three" /></div>
    {isJourney && <JourneyRoute progress={p} compact={compact} id={id} />}
    <div className="dream-kitten-position"><div className="dream-kitten-parallax"><div className="dream-kitten-float">
      <div className="dream-moon-glow" aria-hidden="true" />
      {!imageLoaded && <MoonCatFallback id={id} />}
      <img src="/assets/moon-kitten.png" alt="" className={`dream-kitten-image ${imageLoaded ? 'is-loaded' : ''}`} onLoad={() => setImageLoaded(true)} onError={() => setImageLoaded(false)} draggable="false" />
      {isJourney && active && <div className="journey-stardust" aria-hidden="true"><span>✦</span><span>✧</span><span>✦</span></div>}
    </div></div></div>
    <div className="dream-floating-charms" aria-hidden="true"><Sparkle className="dream-charm charm-one" /><Sparkle className="dream-charm charm-two" /><span className="dream-heart">♡</span></div>
    {isBreak && <div className="dream-zzz" aria-hidden="true"><span>z</span><span>z</span><span>z</span></div>}
    <svg className="dream-progress-constellation" viewBox="0 0 400 80" fill="none" aria-hidden="true"><path d="M20 64Q86 8 144 42T270 28 380 50" stroke="currentColor" strokeWidth="1" strokeDasharray="3 6" opacity=".3" /><path d="M20 64Q86 8 144 42T270 28 380 50" pathLength="1" stroke="currentColor" strokeWidth="1.8" strokeDasharray="1" strokeDashoffset={1 - p} className="dream-progress-path" />{[[20,64],[102,29],[190,46],[270,28],[380,50]].map(([x,y], i) => <circle key={i} cx={x} cy={y} r={p >= i / 4 ? 4 : 2} fill="currentColor" opacity={p >= i / 4 ? .95 : .3} />)}</svg>
    <div className="dream-horizon" aria-hidden="true" />
  </div>;
});
