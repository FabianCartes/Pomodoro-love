// Original vector botanical art, cached as small transparent brush sprites.
// The canvas composes articulated stems/leaves, never a flattened moving image.
const cache = new Map();
const clamp = (n) => Math.max(0, Math.min(1, n));
const ease = (n) => { const p = clamp(n); return p * p * (3 - 2 * p); };
const LEAVES = [
  'M0 0C-9-7-16-22-8-39 5-35 12-14 0 0Z',
  'M0 0C-11-6-20-17-16-30-7-29-7-39-1-43 9-36 8-30 14-27 15-13 6-4 0 0Z',
  'M0 0C-5-12-4-32 7-45 17-28 13-9 0 0Z',
];
export const MEADOW_PLANTS = [
  [85,452,-21,.9,'fern',.00],[113,442,-13,1.1,'flower',.02],[150,448,12,.77,'bell',.12],
  [65,470,-34,.65,'flower',.15],[198,464,25,.9,'fern',.10],[145,467,19,.78,'flower',.27],
  [566,443,18,1.08,'fern',.01],[603,453,14,1.12,'bell',.17],[644,461,25,.85,'flower',.24],
  [546,459,-15,.72,'flower',.33],[91,481,-12,.66,'bell',.35],[234,477,-21,.53,'flower',.39],
  [473,477,21,.68,'fern',.35],[523,482,-22,.65,'bell',.45],[315,484,-25,.55,'flower',.51],
  [374,485,22,.52,'fern',.43],[408,490,13,.54,'flower',.64],[276,487,-14,.4,'flower',.72],
  [674,483,28,.85,'fern',.46],[30,493,-34,.8,'fern',.55],[579,486,21,.57,'flower',.68],
  [195,491,-18,.46,'bell',.73],
];
const FERNS = [[62,478,-33,.9],[105,479,-19,.85],[157,480,24,.7],[215,487,-28,.64],[277,493,-22,.45],[366,491,30,.5],[445,489,22,.6],[514,483,-14,.8],[563,478,25,.9],[630,482,29,1],[676,489,37,.8]];
const FANS = [[29,484,-30,.9],[124,485,0,.75],[223,490,-12,.7],[380,491,10,.65],[492,488,4,.8],[605,489,15,.95],[691,489,27,.8]];
const radians = (degrees) => degrees * Math.PI / 180;
const wind = (time, seed, force = 1) => (Math.sin(time * .87 + seed * 1.31) * .041 + Math.sin(time * 1.43 + seed * .73) * .012) * force;
function stroke(ctx, path, color, width) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(new Path2D(path)); }

function sprite(kind, color, variant = 0) {
  const key = `${kind}-${color}-${variant % 3}`;
  if (cache.has(key)) return cache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 168;
  const c = canvas.getContext('2d');
  c.scale(2, 2); c.translate(32, 55); c.lineCap = 'round'; c.lineJoin = 'round';
  c.fillStyle = color;
  if (kind === 'leaf') {
    const p = new Path2D(LEAVES[variant % 3]); c.fill(p); c.strokeStyle = '#596347'; c.lineWidth = 1.2; c.stroke(p);
    stroke(c, 'M0-2Q-2-16-3-30', '#d4d29b', 1.1);
    c.globalAlpha = .22; stroke(c, 'm-5-15-4-5m10-2 4-5m-7-1-2-4', '#4d6344', 1.8);
    c.globalAlpha = .5; stroke(c, 'm-7-26 1-4m8 18 2-4', '#e1dca0', 2.5);
  } else if (kind === 'petal') {
    const p = new Path2D('M-2-2C-15-6-13-23-5-24 5-25 8-12 3-2Z');c.fill(p);c.strokeStyle='#a2946f';c.lineWidth=.8;c.stroke(p);
    c.globalAlpha=.7;stroke(c,'M0-5-4-17','#fff9de',1.3);
  } else if (kind === 'bell') {
    const p = new Path2D('M-7-7C-18-3-16 13-19 16L-10 13-3 21 3 14 11 17C7 5 5-6-7-7Z');c.fill(p);c.strokeStyle='#6a6353';c.lineWidth=1.2;c.stroke(p);
    stroke(c,'M-7-5Q-10 6-10 12M-4-4Q0 6 1 12','#e2d8ed',1.4);
    stroke(c,'m-7 18-1 4m8-6 1 4','#e9cf7d',1.5);
  }
  cache.set(key, canvas); return canvas;
}
function stamp(ctx, image, x, y, rotation, size = 1, alpha = 1) {
  if (size < .008 || alpha < .005) return;
  ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(size,size);ctx.globalAlpha *= alpha;
  ctx.drawImage(image,-32,-55,64,84);ctx.restore();
}
function leaf(ctx, x, y, angle, scale, variant, color, time, seed, growth = 1) {
  const g = ease(growth);
  stamp(ctx,sprite('leaf',color,variant),x,y,angle + wind(time,seed,.5) - (1-g)*.7,scale*g,g);
}
function fern(ctx, time, seed, color = '#7f9761', variant = 0, growth = 1) {
  ctx.save();
  for(let level=0;level<3;level++) {
    ctx.rotate(wind(time,seed+level*1.8,level?.85:.55));
    const extension=clamp(growth*3.2-level*.55);
    if(extension>0) { ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(-7*extension,-20*extension,0,-44*extension);ctx.strokeStyle='#62734c';ctx.lineWidth=2.3;ctx.stroke(); }
    for(let i=0;i<3;i++) {
      const unfolded=clamp(growth*4.3-level*.7-i*.13);
      leaf(ctx,-2+i,-8-i*12,radians(-64+i*6),.52-level*.08-i*.04,variant,color,time,seed+i+level,unfolded);
      leaf(ctx,-2+i,-8-i*12,radians(66-i*6),.48-level*.07-i*.04,variant+1,level%2?'#a4ac73':color,time,seed+i+level+4,unfolded);
    }
    ctx.translate(0,-43);ctx.rotate(radians(7));
  }
  leaf(ctx,0,0,0,.45,2,color,time,seed+9,clamp(growth*3-1));ctx.restore();
}
function blossom(ctx,time,seed,color,bell,growth=1) {
  ctx.save();ctx.rotate(wind(time,seed,1.7));
  if(bell) stamp(ctx,sprite('bell',color),0,0,0,ease(growth),ease(growth));
  else {
    for(let i=0;i<8;i++) {const g=ease((growth-i*.035)/.755);stamp(ctx,sprite('petal',color),0,0,radians(i*45)-(1-g)*.4,g,g);}
    const g=ease(growth*1.7);ctx.save();ctx.scale(g,g);ctx.beginPath();ctx.ellipse(0,0,7,6,0,0,Math.PI*2);ctx.fillStyle='#dfb75b';ctx.fill();ctx.strokeStyle='#927644';ctx.lineWidth=1;ctx.stroke();
    stroke(ctx,'m-3-2 1 1m4-2 1 2m-5 3 1 1m4-1 1-1','#947345',1.6);ctx.restore();
  }
  ctx.restore();
}
function stem(ctx,h,t) {
  if(t<=0)return;
  // Left segment of a subdivided cubic Bezier, so a stem draws rather than stretches.
  const a={x:-13*t,y:-h*.3*t};
  const b={x:-13+(12+13)*t,y:-h*.3+(-h*.65+h*.3)*t};
  const c={x:12*(1-t),y:-h*.65+(-h+h*.65)*t};
  const d={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t};
  const e={x:b.x+(c.x-b.x)*t,y:b.y+(c.y-b.y)*t};
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(a.x,a.y,d.x,d.y,d.x+(e.x-d.x)*t,d.y+(e.y-d.y)*t);ctx.strokeStyle='#718351';ctx.lineWidth=2.8;ctx.stroke();
}
function flower(ctx,time,seed,h,color,bell,local=1) {
  ctx.save();ctx.rotate(wind(time,seed,.75));
  stem(ctx,h,clamp(local/.15));
  leaf(ctx,-2,-h*.28,radians(-57),.65,1,'#8fa166',time,seed,clamp((local-.025)/.09));
  leaf(ctx,1,-h*.55,radians(56),.58,0,'#a3ad73',time,seed+2,clamp((local-.06)/.09));
  ctx.save();ctx.translate(0,-h);blossom(ctx,time,seed,color,bell,clamp((local-.13)/.12));ctx.restore();
  if(bell){ctx.save();ctx.translate(-4,-h*.7);ctx.rotate(.52);ctx.scale(.72,.72);blossom(ctx,time,seed+4,color,true,clamp((local-.10)/.1));ctx.restore();}
  ctx.restore();
}
function at(ctx, spec, draw) {ctx.save();ctx.translate(spec[0],spec[1]);ctx.rotate(radians(spec[2]));ctx.scale(spec[3],spec[3]);draw();ctx.restore();}
function atMeadow(ctx,spec,draw){at(ctx,[350+(spec[0]-350)*.76,...spec.slice(1)],draw);}
export function paintMeadow(ctx,time,progress) {
  ctx.fillStyle='#778e5d2b';ctx.beginPath();ctx.ellipse(349,474,259,14,0,0,Math.PI*2);ctx.fill();
  FERNS.forEach((spec,i)=>atMeadow(ctx,spec,()=>fern(ctx,time,i*3,i%2?'#a1ad75':'#7d9563',i)));
  FANS.forEach((spec,i)=>atMeadow(ctx,spec,()=>{for(let j=0;j<5;j++)leaf(ctx,j*2-4,0,radians([-61,-32,-8,24,52][j]),1.25+j%3*.22,i+j,j%2?'#9dac73':'#7f9761',time,i*4+j);}));
  [[79,478,-15,.4],[184,486,25,.37],[462,486,21,.4],[603,487,-17,.46]].forEach((s,i)=>atMeadow(ctx,s,()=>flower(ctx,time,i,90,i%2?'#fff0cb':'#e8bd65',false)));
  MEADOW_PLANTS.forEach((spec,i)=>{const local=progress-spec[5];if(local<=0)return;atMeadow(ctx,spec,()=>{
    if(spec[4]==='fern')fern(ctx,time,i+50,i%2?'#a7ad73':'#7d9761',i,clamp(local/.23));
    else flower(ctx,time,i+50,85+i%3*19,spec[4]==='bell'?'#a39ac3':i%3?'#fff0cb':'#e8bd65',spec[4]==='bell',local);
  });});
}
function bough(ctx,time,seed) {
  ctx.save();ctx.rotate(wind(time,seed,.32));
  stroke(ctx,'M-25 0C61 28 171 22 252 89S385 123 441 191','#6d6448',7);
  stroke(ctx,'M-25-2C61 23 171 17 252 84S385 118 441 187','#b49a65',2.3);
  for(let i=0;i<7;i++){
    ctx.save();ctx.translate(37+i*52,26+i*i*3.1);ctx.rotate(radians(i%2?16:-9)+wind(time,seed+i,.65));
    stroke(ctx,'M0 0Q12 26 4 76','#716d49',2.5);
    for(let j=0;j<3;j++){
      leaf(ctx,j*3,12+j*22,radians(-76+j*9),.83-j*.08,i,i%3?'#8c9a63':'#b1b071',time,i*3+j);
      leaf(ctx,j*3,12+j*22,radians(108-j*7),.8-j*.08,i+1,i%2?'#819362':'#a8aa6b',time,i*3+j+4);
    }ctx.restore();
  }ctx.restore();
}
export function paintCanopy(ctx,time,width) {
  const small=width<800;
  ctx.save();ctx.translate(small?-230:-190,small?-45:-38);ctx.rotate(radians(-12));ctx.scale(small?.75:.883,small?.75:.883);bough(ctx,time,5);ctx.restore();
  if(width>1100){ctx.save();ctx.translate(width*.27,-115);ctx.rotate(radians(-15));ctx.scale(.82,.82);bough(ctx,time,13);ctx.restore();}
  ctx.save();ctx.translate(width+(small?70:120),small?-120:-52);ctx.rotate(radians(-8));const s=small?.72:1.03;ctx.scale(-s,s);bough(ctx,time,21);ctx.restore();
}
export function paintUnderstory(ctx,time,width) {
  const origin=(width-1200)/2;
  for(let i=0;i<26;i++)at(ctx,[origin+i*49-20,185+i%3*6,i%2?20:-22,.48+i%4*.12],()=>{
    if(i%3===0)flower(ctx,time,i,135,i%2?'#fff0cb':'#e5bc63',false);else fern(ctx,time,i,i%2?'#a0a66b':'#7c9361',i);
  });
}
export function paintCurtain(ctx,time,mirror) {
  if(mirror){ctx.translate(280,0);ctx.scale(-1,1);}
  for(let i=0;i<5;i++)at(ctx,[-15+i*16,620-i*80,30+i*4,2.4-i*.16],()=>fern(ctx,time,i,i%2?'#a0ab74':'#819562',i));
}
