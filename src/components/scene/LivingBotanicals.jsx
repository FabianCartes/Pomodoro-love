import { BotanicalCanvas } from './BotanicalCanvas';
import './LivingBotanicals.css';

export function LivingMeadow(props) {
  return <BotanicalCanvas {...props} kind="meadow" className="living-meadow" />;
}

export function LivingCanopy({ moving = true, className = '' }) {
  return <div className={`living-canopy ${className}`} aria-hidden="true"><BotanicalCanvas kind="canopy" moving={moving} className="living-canopy-paint" /></div>;
}

export function LivingUnderstory({ moving = true }) {
  return <div className="living-understory" aria-hidden="true"><BotanicalCanvas kind="understory" moving={moving} className="living-understory-paint" /></div>;
}

export function LivingCurtain({ moving = true, mirror = false }) {
  return <BotanicalCanvas kind="curtain" moving={moving} mirror={mirror} className="living-curtain-paint" />;
}
export function MossyLog() {
  return <svg className="mossy-log" viewBox="0 0 700 500" aria-hidden="true">
    <ellipse cx="354" cy="468" rx="263" ry="23" fill="#465940" opacity=".17" />
    <path d="M93 403C149 383 208 394 257 384S358 384 420 388 517 386 577 396L610 445Q602 477 565 482L122 470Q84 451 93 403Z" fill="#98724f" stroke="#65513e" strokeWidth="3" />
    <path d="M101 421Q201 441 285 422T448 428 584 419M105 438Q183 450 229 444T340 445 480 448M155 459Q250 452 329 461T557 465" fill="none" stroke="#654e3b" strokeWidth="4" strokeLinecap="round" opacity=".65" />
    <path d="M131 411Q196 421 251 405M283 410Q353 399 398 411M440 408Q500 413 558 407M120 449l56 9m199-17 60 7m-180 4 42-3m167 11 53-4" fill="none" stroke="#d0a375" strokeWidth="3.8" strokeLinecap="round" />
    <ellipse cx="588" cy="436" rx="27" ry="43" fill="#c99d70" stroke="#65513e" strokeWidth="3" transform="rotate(-12 588 436)" />
    <ellipse cx="588" cy="436" rx="18" ry="33" fill="none" stroke="#99744f" strokeWidth="2.2" transform="rotate(-12 588 436)" />
    <path d="M587 415C566 415 575 456 592 458 607 454 602 424 586 425 575 430 589 448 594 441" fill="none" stroke="#98724f" strokeWidth="2" strokeLinecap="round" />
    <path d="M92 401Q121 384 151 393 172 381 196 392 222 379 245 386 270 377 294 382 323 377 344 385 375 379 396 387 425 381 446 388 471 381 493 389 526 381 551 390L578 396Q577 410 564 409L559 432Q549 445 542 424L539 407Q522 415 508 406L502 422Q493 429 490 407 466 415 449 406L441 432Q433 442 427 421L429 407Q409 416 393 405 370 413 353 403L347 416Q337 428 332 408 311 412 294 400 268 413 247 403L238 425Q230 439 223 420L225 405Q204 415 183 406 157 420 145 405L132 425Q121 434 117 412L93 416Z" fill="#9ca65e" stroke="#697947" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="m112 401 17-3m34 3 12-4m44 2 13-4m40-4 13-2m52 4 16-2m55 5 18-1m33 0 14-3m42 4 14-1m36 1 13 1" stroke="#cad083" strokeWidth="6" strokeLinecap="round" opacity=".8" />
    {/* Fixed contact shadows share the character artboard, so paws cannot drift off the log. */}
    <ellipse cx="318" cy="386" rx="78" ry="6" fill="#4b5533" opacity=".36" />
    <ellipse cx="201" cy="394" rx="25" ry="5" fill="#4b5533" opacity=".35" />
    <ellipse cx="483" cy="396" rx="32" ry="5" fill="#4b5533" opacity=".35" />
  </svg>;
}
