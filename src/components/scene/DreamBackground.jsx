import { memo } from 'react';
import './DreamBackground.css';

const GLINTS = [
  [7, 16, 13, -2], [17, 38, 8, -7], [29, 8, 9, -4],
  [47, 27, 6, -1], [66, 9, 12, -5], [83, 24, 9, -8],
  [94, 12, 16, -3], [91, 57, 10, -6], [77, 79, 7, -1],
  [58, 93, 11, -9], [31, 85, 8, -5], [9, 73, 11, -4],
];

/** A quiet, compositor-animated backdrop shared by all timer modes. */
export const DreamBackground = memo(function DreamBackground({ animationsEnabled = true }) {
  return (
    <div className={`dream-background ${animationsEnabled ? '' : 'is-still'}`} aria-hidden="true">
      <div className="dream-background__wash" />
      <div className="dream-background__aurora dream-background__aurora--lavender" />
      <div className="dream-background__aurora dream-background__aurora--rose" />
      <div className="dream-background__aurora dream-background__aurora--peach" />
      <div className="dream-background__ribbon dream-background__ribbon--one" />
      <div className="dream-background__ribbon dream-background__ribbon--two" />

      <svg className="dream-background__constellations" viewBox="0 0 1440 1000" preserveAspectRatio="xMidYMid slice" fill="none">
        <g className="dream-background__constellation dream-background__constellation--left">
          <path d="M-24 305 37 251 92 275 115 200 164 161" />
          <circle cx="37" cy="251" r="2.4" /><circle cx="92" cy="275" r="2" />
          <circle cx="115" cy="200" r="2.8" /><circle cx="164" cy="161" r="2" />
        </g>
        <g className="dream-background__constellation dream-background__constellation--right">
          <path d="M1299 122 1358 166 1322 228 1388 271 1465 246" />
          <circle cx="1299" cy="122" r="2" /><circle cx="1358" cy="166" r="3" />
          <circle cx="1322" cy="228" r="2" /><circle cx="1388" cy="271" r="2.6" />
        </g>
        <path className="dream-background__orbit" d="M-165 720C154 410 562 373 994 526S1490 694 1650 380" />
      </svg>

      {GLINTS.map(([left, top, size, delay], index) => (
        <span
          className={`dream-background__glint ${index % 3 === 0 ? 'dream-background__glint--warm' : ''}`}
          key={index}
          style={{ left: `${left}%`, top: `${top}%`, '--glint-size': `${size}px`, '--glint-delay': `${delay}s` }}
        />
      ))}

      <div className="dream-background__cloud-bank dream-background__cloud-bank--far" />
      <div className="dream-background__cloud-bank dream-background__cloud-bank--near" />
      <div className="dream-background__grain" />
    </div>
  );
});
