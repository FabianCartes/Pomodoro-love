const BRANCH = 'M10 45C58 14 91 67 153 42S240 22 297 42 385 60 443 40 519 29 578 44 671 59 724 39 814 28 865 43 934 56 990 34';

function Milestone({ index, grown }) {
  const stroke = '#66513e';
  return <g className={`woodland-milestone ${grown ? 'is-grown' : ''}`} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {index === 0 && <><path d="M-8 3C-20-6-6-22 6-25 16-8 8 6-8 3Z" fill="#b99c63" /><path d="m-8 7 13-25" fill="none" /></>}
    {index === 1 && <><path d="M0 6V-15" fill="none" /><path d="M0-6C-18-4-23-20-23-24-5-25 0-18 0-6ZM0-12C5-28 20-29 25-27 24-12 11-8 0-12Z" fill="#9eae6b" /></>}
    {index === 2 && <><path d="M-5-8-8 6Q0 12 8 6L4-8" fill="#f4ddb0" /><path d="M-22-9Q-18-31 0-31 19-30 23-9Q0-3-22-9Z" fill="#cc8153" /><path d="m-11-17 4-3m13-3 3 3" stroke="#f7e7be" strokeWidth="5" /></>}
    {index === 3 && <><path d="M0 8V-7" fill="none" /><path d="M0-29C-11-43-25-27-15-17-31-10-18 7-5-2 4 13 22 1 15-12 32-19 17-37 7-28 4-38-7-38 0-29Z" fill="#f8e5ab" /><circle cx="0" cy="-15" r="6" fill="#dca84d" /></>}
    {index === 4 && <><path d="M-1-27C-16-40-22-27-10-17M2-27C16-40 23-27 11-17" fill="#e2c995" /><ellipse cy="-12" rx="7" ry="12" fill="#d7a63e" /><path d="M-5-15H5M-4-9H4" /><circle cy="-29" r="5" fill="#66513e" /><path d="m-2-34-4-6m8 6 4-6" /></>}
  </g>;
}

export function WoodlandProgress({ progress, garden, mode }) {
  const hasGoal = mode !== 'stopwatch';
  return <div className={`woodland-progress ${!hasGoal ? 'woodland-progress--untimed' : ''}`}>
    <span className="woodland-progress-label">{hasGoal ? garden.stageLabel : 'Disfruta del bosque, sin prisas'}</span>
    <div className="woodland-progress-route" role={hasGoal ? 'progressbar' : undefined} aria-label="Progreso de la sesión" aria-valuemin={0} aria-valuemax={100} aria-valuenow={hasGoal ? Math.round(progress * 100) : undefined}>
      <svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
        <path d={BRANCH} fill="none" stroke="#7f6847" strokeWidth="5" pathLength="1" />
        <path d={BRANCH} className="woodland-branch-fill" fill="none" stroke="#98a159" strokeWidth="4" pathLength="1" strokeDasharray="1" strokeDashoffset={hasGoal ? 1 - progress : 1} />
      </svg>
      {[0, .25, .5, .75, 1].map((point, index) => <svg className="woodland-route-marker" key={point} viewBox="-35 -55 70 75" style={{ left: `${2 + point * 95}%` }} aria-hidden="true"><Milestone index={index} grown={hasGoal && progress >= point} /></svg>)}
    </div>
    <span className="scene-percent">{hasGoal ? `${Math.round(progress * 100)} %` : '∞'}</span>
  </div>;
}
