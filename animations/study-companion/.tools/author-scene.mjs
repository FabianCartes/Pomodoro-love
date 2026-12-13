// Reproducible hand-authored vector artwork. Uses only schema-verified RML types.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

let serial = 100;
const ids = {};
const id = (key) => { const value = `0:${serial++}`; if (key) ids[key] = value; return value; };
const n = (value) => Number(value.toFixed(4));
const attr = (object) => Object.entries(object).map(([key, value]) => `${key}="${value}"`).join(' ');
const ink = 'FF554836';
const colors = { cream: 'FFF5E7C2', shade: 'FFE5CF9F', light: 'FFFFF2D6', red: 'FFB85F44', rose: 'FFD39276', moss: 'FF7E8753', leaf: 'FF8A9860', darkLeaf: 'FF64734B', gold: 'FFD6AE60' };
const fill = (color) => color ? `<Fill name="Gouache"><SolidColor colorValue="${color}"/></Fill>` : '';
const stroke = (color, width) => color && width ? `<Stroke thickness="${width}" cap="round" join="round" name="Pencil contour"><SolidColor colorValue="${color}"/></Stroke>` : '';

// Convert deliberately irregular Bezier outlines into actual Rive vertices.
function path(commands, closed = true) {
  const points = [];
  for (const command of commands) {
    if (command.length === 2) points.push({ x: command[0], y: command[1] });
    else {
      const previous = points.at(-1);
      previous.out = [command[0], command[1]];
      points.push({ x: command[4], y: command[5], in: [command[2], command[3]] });
    }
  }
  if (closed && points.length > 1 && points[0].x === points.at(-1).x && points[0].y === points.at(-1).y) {
    points[0].in = points.at(-1).in;
    points.pop();
  }
  const area = points.reduce((sum, point, index) => { const next = points[(index + 1) % points.length]; return sum + point.x * next.y - next.x * point.y; }, 0);
  const vertices = points.map((point) => {
    const vector = (handle) => handle ? { rotation: n(Math.atan2(handle[1] - point.y, handle[0] - point.x)), distance: n(Math.hypot(handle[0] - point.x, handle[1] - point.y)) } : { rotation: 0, distance: 0 };
    const incoming = vector(point.in); const outgoing = vector(point.out);
    return `<CubicDetachedVertex x="${point.x}" y="${point.y}" inRotation="${incoming.rotation}" inDistance="${incoming.distance}" outRotation="${outgoing.rotation}" outDistance="${outgoing.distance}"/>`;
  });
  return `<PointsPath isClosed="${closed}" isClockwise="${area >= 0}" name="Drawn contour">${vertices.join('')}</PointsPath>`;
}

function shape(name, commands, color, width = 3, outline = ink, attributes = {}) {
  return `<Shape ${attr({ name, ...attributes })}>${path(commands, Boolean(color))}${fill(color)}${stroke(outline, width)}</Shape>`;
}
function ellipse(name, x, y, width, height, color, line = 0, outline = ink, extra = {}) {
  return `<Shape ${attr({ name, x, y, ...extra })}><Ellipse width="${width}" height="${height}" originX="0.5" originY="0.5"/>${fill(color)}${stroke(outline, line)}</Shape>`;
}
function line(name, commands, color = ink, width = 2, extra = {}) { return shape(name, commands, null, width, color, extra); }
function node(name, x, y, children, extra = {}, bindings = '') {
  return `<Node ${attr({ name, x, y, ...extra })}>${bindings}${children.slice().reverse().join('\n')}</Node>`;
}
const bind = (field, key, converter) => `<DataBindContext sourcePathIds="0:40-${field}" propertyKey="${key}"${converter ? ` converterId="${converter}"` : ''}/>`;

function flecks(name, cx, cy, width, height, count, color, seed = 1) {
  const result = [];
  for (let index = 0; index < count; index++) {
    const a = (index * 2.39996 + seed) % (Math.PI * 2);
    const r = Math.sqrt(((index * 37 + seed * 17) % 101) / 101);
    const x = cx + Math.cos(a) * width * r / 2;
    const y = cy + Math.sin(a) * height * r / 2;
    result.push(ellipse(`${name} ${index}`, n(x), n(y), 1.2 + index % 4, .8 + index % 3, color, 0, ink, { rotation: n(a), opacity: .28 + index % 3 * .12 }));
  }
  return result;
}

function leaf(name, x, y, size, angle, color = colors.leaf) {
  return node(name, x, y, [
    shape('Leaf blade', [[0, 0], [-size * .8, -size * .35, -size * .6, -size * 1.2, 0, -size * 1.65], [size * .7, -size * 1.15, size * .5, -size * .3, 0, 0]], color, 1.4),
    line('Leaf vein', [[0, -2], [-1, -size * .45, 1, -size * .8, 0, -size * 1.3]], 'FF566847', .8),
  ], { rotation: angle });
}

function flower(name, x, y, height, tint, tilt = 0) {
  const flowerBits = [line('Living stem', [[0, 0], [-7, -height * .4, 10, -height * .65, 0, -height]], 'FF637448', 2.4)];
  flowerBits.push(leaf('Left leaf', -2, -height * .32, 13, -.8));
  flowerBits.push(leaf('Right leaf', 0, -height * .54, 11, .85, colors.darkLeaf));
  const petals = [];
  for (let index = 0; index < 7; index++) {
    const angle = index * Math.PI * 2 / 7;
    petals.push(ellipse(`Petal ${index}`, n(Math.cos(angle) * 10), n(Math.sin(angle) * 10), 11, 18, tint, 1.15, 'FF80694D', { rotation: n(angle + Math.PI / 2) }));
  }
  petals.push(ellipse('Warm pollen', 0, 0, 11, 10, colors.gold, 1.5));
  petals.push(...flecks('Pollen flecks', 0, 0, 7, 6, 5, ink, 4));
  flowerBits.push(node('Flower face', 0, -height, petals, { rotation: .12 }));
  return node(name, x, y, flowerBits, { rotation: tilt });
}

function smallMushroom(name, x, y, size, tilt, tint = colors.red, face = false, capKey = null) {
  const stem = shape('Soft cream stalk', [[-size * .15, 0], [-size * .28, -size * .2, -size * .17, -size * .48, -size * .2, -size * .62], [size * .12, -size * .7, size * .2, -size * .35, size * .2, 0], [size * .14, size * .08, -size * .12, size * .08, -size * .15, 0]], colors.cream, 2.6);
  const cap = shape('Asymmetric terracotta cap', [[-size * .58, -size * .53], [-size * .65, -size * .72, -size * .29, -size * 1.13, 0, -size * 1.15], [size * .3, -size * 1.18, size * .66, -size * .83, size * .59, -size * .58], [size * .3, -size * .45, -size * .3, -size * .42, -size * .58, -size * .53]], tint, 3);
  const capParts = [ellipse('Gills', 0, -size * .55, size * 1.11, size * .18, 'FFD7BC91', 2), cap];
  const parts = [stem];
  for (const [px, py, width] of [[-.3, -.7, .14], [.23, -.76, .18], [-.03, -.99, .15], [.42, -.61, .1], [-.11, -.63, .1]]) {
    capParts.push(ellipse('Painted cap spot', size * px, size * py, size * width, size * width * .7, colors.light, .6, 'FFE1CEA7', { rotation: -.2 }));
  }
  capParts.push(...flecks('Cap brush grain', 0, -size*.76, size*.88, size*.26, 23, 'FFE3B47A', 5));
  parts.push(node('Bouncing mushroom cap', 0, 0, capParts, capKey ? { id: id(capKey) } : {}));
  if (face) {
    parts.push(ellipse('Mushroom left eye', -size * .08, -size * .3, 3.8, 6, ink));
    parts.push(ellipse('Mushroom right eye', size * .08, -size * .3, 3.8, 6, ink));
    parts.push(line('Mushroom smile', [[-size * .045, -size * .22], [0, -size * .18, size * .03, -size * .18, size * .06, -size * .23]], ink, 1.5));
    parts.push(ellipse('Mushroom blush left', -size * .14, -size * .24, 8, 4, colors.rose));
    parts.push(ellipse('Mushroom blush right', size * .14, -size * .24, 8, 4, colors.rose));
  }
  return node(name, x, y, parts, { rotation: tilt });
}

const scene = [];
// Ground and log deliberately leave the surrounding canvas transparent.
const log = [];
log.push(shape('Old log silhouette', [[105, 406], [153, 389, 223, 399, 300, 404], [371, 401, 462, 386, 548, 401], [568, 404, 588, 435, 568, 463], [468, 481, 227, 482, 114, 461], [97, 450, 92, 424, 105, 406]], 'FF9A7953', 4.5));
log.push(shape('Upper warm grain', [[113, 412], [243, 413, 404, 409, 552, 410], [546, 423, 424, 432, 343, 430], [245, 430, 150, 427, 113, 412]], 'FFB79768', 0));
for (let i = 0; i < 8; i++) log.push(line(`Irregular bark ${i}`, [[125 + i * 53, 425 + i % 3 * 6], [138 + i * 52, 432, 145 + i * 51, 452, 135 + i * 53, 463]], 'FF6B553E', 2.2));
log.push(ellipse('End grain', 553, 435, 46, 64, 'FFBD9F70', 3.2));
log.push(ellipse('First log ring', 554, 435, 31, 44, null, 1.7, 'FF846242', { rotation: .13 }));
log.push(ellipse('Inner log ring', 554, 435, 15, 24, null, 1.4, 'FF846242', { rotation: -.12 }));
log.push(shape('Mossy cushion', [[97, 412], [114, 396, 134, 403, 145, 391], [163, 376, 185, 393, 207, 390], [235, 378, 250, 395, 271, 391], [308, 378, 349, 397, 375, 389], [401, 373, 430, 391, 452, 389], [475, 377, 505, 389, 531, 388], [551, 386, 575, 398, 569, 412], [543, 425, 514, 409, 493, 418], [468, 433, 453, 410, 427, 422], [407, 434, 384, 413, 367, 424], [332, 437, 320, 413, 290, 420], [250, 436, 225, 412, 195, 425], [165, 438, 150, 413, 127, 422], [110, 427, 104, 421, 97, 412]], colors.moss, 2.7));
log.push(...flecks('Moss stipple', 339, 407, 435, 27, 90, 'FFCAD19A', 8));
log.push(...flecks('Bark stipple', 329, 449, 406, 35, 42, 'FF4D4835', 3));
// The host's painted forest supplies the log. It is intentionally not exported.

// Tail pivot at the base, behind the body.
scene.push(node('Tail sway', 254, 385, [
  shape('Curled tail', [[0, 0], [-39, 10, -88, -5, -107, -45], [-121, -74, -113, -111, -90, -118], [-72, -124, -59, -111, -67, -99], [-89, -77, -86, -41, -54, -31], [-33, -22, -7, -32, 7, -20], [15, -11, 10, -3, 0, 0]], colors.cream, 4.5),
  line('Tail soft stripe', [[-77, -109], [-92, -104, -98, -87, -99, -75]], colors.shade, 8),
  line('Tail fur line', [[-82, -38], [-69, -27, -47, -20, -29, -22]], 'FFC5AE7E', 2),
], { id: id('tail') }));

const body = [];
body.push(shape('Cream sitting body', [[-58, 0], [-79, -8, -83, -54, -66, -89], [-60, -115, -47, -135, -29, -148], [-1, -160, 30, -149, 47, -127], [67, -102, 78, -70, 80, -32], [82, -6, 64, 7, 42, 2], [22, 8, -22, 9, -58, 0]], colors.cream, 4.5));
body.push(shape('Warm belly wash', [[-46, -12], [-63, -48, -37, -111, -6, -123], [28, -127, 52, -66, 53, -21], [25, -4, -19, -4, -46, -12]], colors.shade, 0, null, { opacity: .58 }));
body.push(...flecks('Belly paint', 3, -64, 86, 110, 45, 'FFCFB78B', 6));
body.push(line('Left front leg', [[-24, -100], [-29, -72, -27, -40, -24, -9]], 'FF9B8963', 2.7));
body.push(line('Right front leg', [[27, -102], [30, -79, 32, -45, 31, -12]], 'FF9B8963', 2.6));
body.push(shape('Left paw', [[-43, -12], [-56, -14, -61, -1, -48, 4], [-31, 9, -7, 8, -8, -2], [-7, -12, -25, -15, -43, -12]], colors.light, 3));
body.push(shape('Right paw', [[17, -10], [1, -11, -3, 2, 14, 6], [34, 10, 58, 6, 55, -4], [51, -15, 33, -15, 17, -10]], colors.light, 3));
for (const x of [-39, -28, 20, 31]) body.push(line('Little toe', [[x, -3], [x - 1, 0, x - 1, 2, x, 4]], ink, 1.3));
scene.push(node('Breathing chest', 294, 393, body, { id: id('body') }));

const head = [];
head.push(node('Left listening ear', -57, -49, [
  shape('Cream left ear', [[-24,20],[-35,-7,-34,-39,-23,-53],[-12,-56,13,-29,30,-8],[13,9,-6,17,-24,20]], colors.cream,4.5),
  shape('Pink left inner ear', [[-20,-36],[-13,-39,2,-23,14,-10],[-2,-5,-13,2,-22,7],[-25,-7,-24,-23,-20,-36]], 'FFCDAC8C',1.7,'FF94795F'),
], { id: id('earLeft') }));
head.push(node('Right listening ear', 61, -48, [
  shape('Cream right ear', [[-31,-7],[-17,-31,9,-57,22,-51],[31,-29,34,-4,21,20],[3,16,-14,7,-31,-7]], colors.cream,4.5),
  shape('Pink right inner ear', [[17,-35],[22,-22,23,-7,19,5],[7,-4,-3,-9,-13,-10],[-5,-21,8,-37,17,-35]],'FFD4B392',1.7,'FF94795F'),
], { id: id('earRight') }));
head.push(shape('Irregular cream cat head', [[-78,-17],[-78,-43,-59,-62,-26,-66],[-9,-72,16,-73,34,-67],[61,-61,79,-43,80,-19],[92,2,89,29,71,44],[50,65,17,71,-8,67],[-42,65,-70,50,-79,30],[-90,12,-87,-4,-78,-17]],colors.cream,4.6));
head.push(shape('Left face wash', [[-77, -19], [-56, -30, -47, -30, -45, -7], [-56, 13, -60, 28, -69, 36], [-83, 26, -86, 3, -77, -19]], colors.shade, 0));
head.push(shape('Forehead warm patch', [[-26, -61], [-4, -69, 18, -64, 27, -54], [17, -32, -11, -30, -26, -61]], colors.shade, 0));
head.push(...flecks('Gouache forehead', 1, -39, 125, 40, 37, 'FFC5B18B', 11));
head.push(...flecks('Gouache cheek', -13, 37, 122, 35, 29, 'FFD2BD94', 15));
head.push(ellipse('Left cheek', -54, 26, 25, 10, 'FFD6A48A', 0, null, { opacity: .7 }));
head.push(ellipse('Right cheek', 54, 26, 25, 10, 'FFD6A48A', 0, null, { opacity: .7 }));
const eyes = [
  ellipse('Left dark eye', -33, 0, 12, 19, ink),
  ellipse('Right dark eye', 35, -1, 12, 19, ink),
  ellipse('Left eye light', -35, -4, 3.4, 4.1, colors.light),
  ellipse('Right eye light', 33, -5, 3.4, 4.1, colors.light),
];
head.push(node('Blink', 0, 7, eyes, { id: id('eyes') }));
head.push(line('Left curious brow', [[-43, -15], [-37, -21, -31, -22, -25, -20]], ink, 2.1));
head.push(line('Right curious brow', [[27, -20], [34, -22, 39, -20, 44, -15]], ink, 2));
head.push(shape('Rose nose', [[-7, 22], [-4, 18, 4, 18, 9, 21], [6, 27, 1, 30, -1, 29], [-4, 27, -6, 25, -7, 22]], 'FFB78066', 1.7));
head.push(line('Soft smile', [[0, 28], [1, 36, -8, 42, -15, 36]], ink, 2));
head.push(line('Other smile', [[0, 29], [1, 37, 8, 41, 15, 34]], ink, 2));
for (const [x1,y1,x2,y2] of [[-55,24,-105,14],[-58,32,-107,34],[-54,38,-98,51],[56,24,105,12],[58,31,110,31],[55,39,100,48]]) head.push(line('Wobbly whisker', [[x1,y1], [(x1+x2)/2,y1-2,x2-3,y2,x2,y2]], ink, 1.65));
head.push(line('Fur tuft one', [[-8,-65],[-13,-78,-7,-81,-4,-70]], ink, 2));
head.push(line('Fur tuft two', [[1,-67],[2,-83,10,-81,9,-69]], ink, 2));
scene.push(node('Curious kitten head', 290, 228, head, { id: id('head'), rotation: -.045 }));

const mushroom = [smallMushroom('Companion mushroom', 0, 0, 112, 0, colors.red, true),
  line('Mushroom greeting arm', [[-21,-28],[-40,-30,-44,-40,-47,-46]], ink, 2.5),
  line('Tiny waving fingers', [[-48,-44],[-54,-42,-57,-47,-54,-52]], ink, 1.8),
  line('Mushroom other arm', [[22,-26],[40,-19,42,-25,43,-33]], ink, 2.4),
  ellipse('Mushroom left foot', -14, 1, 25, 9, colors.cream, 2),
  ellipse('Mushroom right foot', 15, 1, 25, 9, colors.cream, 2),
];
scene.push(node('Friendly mushroom sway', 451, 398, mushroom, { id: id('mushroom') }));
scene.push(node('Little mushroom sway', 183, 397, [smallMushroom('Little mushroom friend',0,0,72,-.12,'FFC58345',true,'littleCap')], { id:id('littleMushroom') }));

const converters = [];
for (const [index, [start, end, x, y]] of [[0,.25,142,430],[.18,.5,532,427],[.4,.75,202,444],[.65,1,507,454]].entries()) {
  const grow = id(); const fade = id();
  converters.push(`<DataConverterRangeMapper name="Growth ${index + 1}" id="${grow}" minInput="${start}" maxInput="${end}" minOutput="0.06" maxOutput="1" clampLower="true" clampUpper="true"/>`);
  converters.push(`<DataConverterRangeMapper name="Reveal ${index + 1}" id="${fade}" minInput="${start}" maxInput="${Math.min(end,start+.12)}" minOutput="0" maxOutput="1" clampLower="true" clampUpper="true"/>`);
  const flora = [];
  if (index < 2) {
    flora.push(flower('Tall woodland bloom', -12, 0, 105 + index * 13, index ? 'FFE3BD93' : 'FFF6E4BD', -.13));
    flora.push(flower('Smaller companion bloom', 12, 6, 68, 'FFD4A48B', .16));
    flora.push(leaf('Ground leaf', -11, 1, 25, -.72));
    flora.push(leaf('Ground leaf right', 13, 5, 23, .8));
  } else {
    flora.push(smallMushroom('New forest mushroom', 0, 0, 58, index===2?-.16:.12, index===2?'FFC69454':'FFA36C52'));
    flora.push(leaf('New fern blade', -17, 0, 24, -.65));
    flora.push(leaf('New fern blade 2', 17, 4, 28, .8, colors.darkLeaf));
    flora.push(flower('Little white flower', index===2?31:-29, 7, 53, colors.light, index===2?.15:-.2));
  }
  scene.push(node(`Growth milestone ${index + 1}`, x, y, flora, { id: id(`growth${index}`) }, bind('0:42',16,grow)+bind('0:42',17,grow)+bind('0:42',18,fade)));
}

// A few permanent sprouts establish the forest even before the timer begins.
scene.push(node('Existing forest seedlings', 0, 0, [leaf('Seedling one', 109, 458, 14, -.5),leaf('Seedling two', 115, 458, 18, .4),leaf('Seedling three', 589, 458, 15, .7),leaf('Seedling four', 582, 458, 12,-.5)]));

const condition = (field, value) => `<TransitionViewModelCondition opValue="equal"><TransitionPropertyViewModelComparator><BindablePropertyBoolean>${bind(field,634)}</BindablePropertyBoolean></TransitionPropertyViewModelComparator><TransitionValueBooleanComparator value="${value}"/></TransitionViewModelCondition>`;
const toMode = (target, additional) => `<StateTransition stateToId="${target}" duration="180">${condition('0:46',true)}${condition('0:47',false)}${additional}</StateTransition>`;
const toStill = (conditions) => `<StateTransition stateToId="0:13" duration="140">${conditions}</StateTransition>`;
const toCalm = toMode('0:12', condition('0:43',false)+condition('0:44',false));
const toFocus = toMode('0:14', condition('0:43',true)+condition('0:44',false));
const toRest = toMode('0:15', condition('0:44',true));
const stopMotion = toStill(condition('0:46',false))+toStill(condition('0:47',true));
const machine = `<StateMachine name="StudySession" id="0:7"><StateMachineLayer name="Gentle living forest" id="0:8">
<AnyState x="400" y="-180"/><ExitState x="700" y="-180"/><EntryState x="0" y="0"><StateTransition stateToId="0:13"/></EntryState>
<AnimationState x="200" y="0" animationId="0:60" id="0:13">${toRest}${toFocus}${toCalm}</AnimationState>
<AnimationState x="430" y="-60" animationId="0:61" id="0:12" reset="true">${stopMotion}${toFocus}${toRest}</AnimationState>
<AnimationState x="680" y="60" animationId="0:62" id="0:14" reset="true">${stopMotion}${toCalm}${toRest}</AnimationState>
<AnimationState x="450" y="210" animationId="0:63" id="0:15" reset="true">${stopMotion}${toCalm}${toFocus}</AnimationState>
</StateMachineLayer></StateMachine>`;
const keyed = (object, property, values, frames) => `<KeyedObject objectId="${ids[object]}"><KeyedProperty property="${property}">${values.map((value,index)=>`<KeyFrameDouble value="${value}" frame="${frames[index]}" interpolationType="cubic"><CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/></KeyFrameDouble>`).join('')}</KeyedProperty></KeyedObject>`;
const idle = `<LinearAnimation name="Still pose" id="0:60" duration="1">${keyed('body','scaleY',[1],[0])}${keyed('head','y',[228],[0])}${keyed('head','rotation',[-.045],[0])}${keyed('tail','rotation',[0],[0])}${keyed('eyes','scaleY',[1],[0])}${keyed('mushroom','rotation',[0],[0])}${keyed('earLeft','rotation',[0],[0])}${keyed('earRight','rotation',[0],[0])}${keyed('littleMushroom','rotation',[0],[0])}${keyed('littleCap','y',[0],[0])}</LinearAnimation>`;
const living = (animationId,name,multiplier,rest=false) => `<LinearAnimation name="${name}" id="${animationId}" duration="300" fps="60" loopValue="loop">
${keyed('body','scaleY',[1,1+.025*multiplier,1],[0,150,300])}
${keyed('head','y',[228,228-4*multiplier,228],[0,150,300])}
${keyed('head','rotation',[-.045,-.045+.025*multiplier,-.045],[0,150,300])}
${keyed('tail','rotation',[0,-.09*multiplier,.06*multiplier,0],[0,100,210,300])}
${keyed('eyes','scaleY',rest?[.14,.14,.08,.14,.14]:[1,1,.09,1,1],[0,184,191,200,300])}
${keyed('earLeft','rotation',[0,0,-.065,0,0],[0,70,90,115,300])}
${keyed('earRight','rotation',[0,0,.07,0,0],[0,230,247,263,300])}
${keyed('mushroom','rotation',[0,.045*multiplier,-.025*multiplier,0],[0,110,220,300])}
${keyed('littleMushroom','rotation',[0,-.035*multiplier,.04*multiplier,0],[0,90,200,300])}
${keyed('littleCap','y',[0,-3*multiplier,0,-2*multiplier,0],[0,70,150,230,300])}
</LinearAnimation>`;
const moving = living('0:61','Quiet woodland breathing',.75)+living('0:62','Focused forest friends',1.3)+living('0:63','Sleepy break',.7,true);
const vm = `<ViewModel defaultInstanceId="0:41" name="StudySessionState" id="0:40">
<ViewModelPropertyNumber name="progress" id="0:42"/><ViewModelPropertyBoolean name="isRunning" id="0:43"/><ViewModelPropertyBoolean name="isBreak" id="0:44"/><ViewModelPropertyNumber name="cycle" id="0:45"/><ViewModelPropertyBoolean name="motionAllowed" id="0:46"/><ViewModelPropertyBoolean name="isTransitioning" id="0:47"/><ViewModelPropertyString name="phase" id="0:48"/>
<ViewModelInstance exports="true" name="Default" id="0:41"><ViewModelInstanceNumber propertyValue="0" viewModelPropertyId="0:42"/><ViewModelInstanceBoolean propertyValue="false" viewModelPropertyId="0:43"/><ViewModelInstanceBoolean propertyValue="false" viewModelPropertyId="0:44"/><ViewModelInstanceNumber propertyValue="1" viewModelPropertyId="0:45"/><ViewModelInstanceBoolean propertyValue="true" viewModelPropertyId="0:46"/><ViewModelInstanceBoolean propertyValue="false" viewModelPropertyId="0:47"/><ViewModelInstanceString propertyValue="study" viewModelPropertyId="0:48"/></ViewModelInstance></ViewModel>`;
const output = `<Rive version="1" kind="fragment">
<!-- Forest friends: original vector drawing. All movement is declarative; no scripts. -->
<Artboard defaultStateMachineId="0:7" viewModelId="0:40" viewModelInstanceId="0:41" styleId="0:5" width="700" height="500" name="StudyCompanion" id="0:2">
<LayoutComponentStyle name="Artboard Style" id="0:5"/>
${node('Woodland characters',-35,-95,scene,{scaleX:1.2,scaleY:1.2})}
${machine}\n${idle}\n${moving}
</Artboard>
${vm}\n${converters.join('\n')}
</Rive>\n`;
await writeFile(fileURLToPath(new URL('../scene.rml', import.meta.url)), output);
console.log(`Authored ${output.length} bytes of RML with ${serial - 100} explicit rig/converter ids.`);
