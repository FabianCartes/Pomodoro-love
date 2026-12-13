import { memo, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { useMotionPreference } from '../../animation/useMotionPreference';
import { paintCanopy, paintCurtain, paintMeadow, paintUnderstory } from '../../animation/botanicalPainter';

/** One render surface per layer, with cached individual leaves and articulated
 * stems. No per-frame DOM writes or stretching of a flattened illustration. */
export const BotanicalCanvas = memo(function BotanicalCanvas({ kind, progress = 0, active = false, moving = true, mirror = false, className = '' }) {
  const canvas = useRef(null);
  const pose = useRef({ value: progress });
  const draw = useRef(() => {});
  const lastSample = useRef(null);
  const reduced = useMotionPreference();
  const animate = moving && !reduced;

  useLayoutEffect(() => {
    const element = canvas.current;
    const ctx = element.getContext('2d');
    let width = 1, height = 1, ratio = 1;
    const render = () => {
      const time = animate ? gsap.ticker.time : 0;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
      ctx.lineCap='round';ctx.lineJoin='round';
      if(kind==='meadow') {ctx.scale(width/700,height/500);paintMeadow(ctx,time,pose.current.value);element.dataset.growthPose=pose.current.value.toFixed(5);}
      if(kind==='canopy')paintCanopy(ctx,time,width);
      if(kind==='understory')paintUnderstory(ctx,time,width);
      if(kind==='curtain'){const scale=height/600;ctx.scale(scale,scale);if(mirror)ctx.translate(width/scale-280,0);paintCurtain(ctx,time,mirror);}
    };
    draw.current=render;
    const resize=()=>{
      width=element.clientWidth;height=element.clientHeight;
      ratio=Math.min(window.devicePixelRatio||1,1.75);
      element.width=Math.max(1,Math.round(width*ratio));element.height=Math.max(1,Math.round(height*ratio));render();
    };
    const observer=new ResizeObserver(resize);observer.observe(element);resize();
    // Slow, distant foliage needs fewer repaints than the growing foreground.
    // Keep the character/growth layer on every frame and leave GSAP's global
    // ticker untouched, including timers and interface transitions.
    let previousDraw=-1;
    const tick=()=>{
      const now=gsap.ticker.time;
      if((kind==='canopy'||kind==='understory')&&now-previousDraw<1/30)return;
      previousDraw=now;render();
    };
    if(animate)gsap.ticker.add(tick);
    return()=>{observer.disconnect();gsap.ticker.remove(tick);draw.current=()=>{};};
  },[animate,kind,mirror]);

  useLayoutEffect(()=>{
    const now=performance.now();const previous=lastSample.current;
    const interpolate=animate&&active&&previous&&progress>=previous.progress&&progress-previous.progress<.08;
    const duration=previous?Math.min(1,Math.max(.08,(now-previous.at)/1000)):0;
    let tween;
    if(interpolate)tween=gsap.to(pose.current,{value:progress,duration,ease:'none'});
    else{pose.current.value=progress;draw.current();}
    lastSample.current={at:now,progress};
    return()=>tween?.kill();
  },[progress,active,animate]);

  return <canvas ref={canvas} className={className} data-botanical-layer={kind} data-growth={kind==='meadow'?progress:undefined} data-motion={animate?'active':'still'} aria-hidden="true" />;
});
