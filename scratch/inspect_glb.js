const fs = require('fs');
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

console.log('--- SCENE HIERARCHY ---');
function printNode(idx, indent = '') {
  const n = gltf.nodes[idx];
  let extra = '';
  if (n.mesh !== undefined) {
    const m = gltf.meshes[n.mesh];
    const posAccessorIdx = m.primitives[0].attributes.POSITION;
    const acc = gltf.accessors[posAccessorIdx];
    extra = `[Mesh:${m.name} Mat:${gltf.materials[m.primitives[0].material]?.name} min:${JSON.stringify(acc.min)} max:${JSON.stringify(acc.max)}]`;
  }
  console.log(indent + idx + ': ' + (n.name || 'unnamed') + ' ' + extra);
  if (n.children) {
    n.children.forEach(c => printNode(c, indent + '  '));
  }
}

gltf.scenes[gltf.scene || 0].nodes.forEach(n => printNode(n));
