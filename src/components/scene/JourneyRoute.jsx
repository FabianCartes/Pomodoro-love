import { getJourneyState, JOURNEY_PATH, JOURNEY_STOPS } from './catJourney';

function JourneyStar() {
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5.1 10.9L37 15.6l-8.6 8.5L30.5 36 20 30.3 9.5 36l2.1-11.9L3 15.6l11.9-1.7Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>;
}

export function JourneyRoute({ progress, compact, id }) {
  const current = getJourneyState(progress);
  return <div className={`journey-world ${compact ? 'journey-world--compact' : ''}`} aria-hidden="true">
    <div className="journey-sky-reveal" style={{ opacity: current.progress }} />
    <div className="journey-destination" style={{ '--arrival': Math.max(0, (current.progress - .7) / .3) }}><span /><span /><svg viewBox="0 0 48 48"><path d="M32 6C14 3 4 19 11 34 18 49 40 43 43 29 24 40 13 16 32 6Z" fill="currentColor" /></svg></div>
    <svg className="journey-route" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs><linearGradient id={`${id}-route`} x1="0" y1="1" x2="1" y2="0"><stop stopColor="#deb7ef" /><stop offset=".45" stopColor="#eeb6d1" /><stop offset="1" stopColor="#f5d48e" /></linearGradient></defs>
      <path className="journey-route-shadow" d={JOURNEY_PATH} vectorEffect="non-scaling-stroke" />
      <path className="journey-route-guide" d={JOURNEY_PATH} vectorEffect="non-scaling-stroke" />
      <path className="journey-route-completed" d={JOURNEY_PATH} pathLength="1" stroke={`url(#${id}-route)`} strokeDasharray="1" strokeDashoffset={1 - current.routeProgress} />
    </svg>
    <div className="journey-trail">{Array.from({ length: 19 }, (_, index) => {
      const at = index / 19;
      const point = getJourneyState(at);
      return <span className="journey-trail-dot" key={index} style={{ left: `${point.x}%`, top: `${point.y}%`, opacity: Math.min(1, Math.max(0, (progress - at) * 15)) }} />;
    })}</div>
    <span className="journey-start-label" style={{ left: `${JOURNEY_STOPS[0].x}%`, top: `${JOURNEY_STOPS[0].y}%` }}>INICIO</span>
    {JOURNEY_STOPS.slice(1).map((stop, index) => {
      const reached = current.progress >= stop.p;
      const fill = Math.max(0, Math.min(1, (current.progress - stop.p + .25) * 4));
      return <div key={stop.p} className={`journey-stop ${reached ? 'is-reached' : ''} ${!reached && current.collectedStars === index ? 'is-next' : ''}`} style={{ left: `${stop.x}%`, top: `${stop.y}%`, '--stop-fill': `${fill * 360}deg` }}>
        <div className="journey-stop-ring"><JourneyStar /></div><span>{reached ? '✦' : `${Math.round(stop.p * 100)}%`}</span>
        {reached && <div className="journey-stop-burst"><i /><i /><i /><i /><i /><i /></div>}
      </div>;
    })}
    <div className="journey-rewards">{JOURNEY_STOPS.slice(1).map((stop, index) => <div key={stop.p} className={`journey-reward ${current.progress >= stop.p ? 'is-visible' : ''}`} style={{ '--reward-index': index }}><JourneyStar /></div>)}</div>
    {current.progress >= 1 && <div className="journey-finish-sparkle">✧ ✦ ✧</div>}
    {!compact && <div className="journey-collection"><span>ESTRELLAS RECOGIDAS</span><div>{[0,1,2,3].map(index => <span key={index} className={index < current.collectedStars ? 'is-collected' : ''}><JourneyStar /></span>)}<b>{current.collectedStars}/4</b></div></div>}
  </div>;
}
