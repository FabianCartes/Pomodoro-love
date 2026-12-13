// Authoring utility for the existing, hand-drawn RML foliage. No runtime script.
import { readFile, writeFile } from 'node:fs/promises';
const file = new URL('./scene.rml', import.meta.url);
let source = await readFile(file, 'utf8');
if (source.includes('name="Living foliage articulation"')) {
  console.log('Foliage articulation is already authored. Edit its RML tracks directly.');
  process.exit(0);
}
const joints = [];
source = source.replace(/<Node name="(Flower face|Right leaf|Left leaf|New fern blade(?: 2)?|Tall woodland bloom|Smaller companion bloom|Ground leaf right|Ground leaf)"[^>]*>/g, (tag, name) => {
  const id = `0:${400 + joints.length}`;
  const rotation = Number(tag.match(/rotation="([^"]+)"/)?.[1] || 0);
  joints.push({ id, rotation, name });
  return tag.replace('>', ` id="${id}">`);
});
const interpolator = '<CubicEaseInterpolator x1="0.42" y1="0" x2="0.58" y2="1"/>';
for (const [id, strength] of [[60, 0], [61, .055], [62, .075], [63, .038]]) {
  const tracks = joints.map((joint, i) => {
    const amplitude = strength * (joint.name === 'Flower face' ? 1.3 : 1);
    const keys = [[0, 0], [65, i % 2 ? -1 : .7], [160, i % 2 ? .65 : -1], [245, i % 2 ? -.4 : .45], [300, 0]];
    return `<KeyedObject objectId="${joint.id}"><KeyedProperty property="rotation">${keys.map(([frame, delta]) => `<KeyFrameDouble value="${(joint.rotation + delta * amplitude).toFixed(6)}" frame="${frame}" interpolationType="cubic">${interpolator}</KeyFrameDouble>`).join('')}</KeyedProperty></KeyedObject>`;
  }).join('\n');
  const animation = new RegExp(`(<LinearAnimation[^>]*id="0:${id}"[^>]*>)([\\s\\S]*?)(</LinearAnimation>)`);
  source = source.replace(animation, `$1$2\n<!-- Living foliage articulation -->\n${tracks}\n$3`);
}
source = source.replace('<!-- Forest friends:', '<!-- name="Living foliage articulation" -->\n<!-- Forest friends:');
await writeFile(file, source);
console.log(`Authored ${joints.length} foliage joints across Still, Idle, Focus and Break.`);
