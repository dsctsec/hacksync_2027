const fs = require('fs');
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

// Mesh 2 (Object_6)
const m2 = gltf.meshes[2];
const prim = m2.primitives[0];
console.log('Object_6 attributes:', prim.attributes);
console.log('Material:', gltf.materials[prim.material]);

const tex0Acc = gltf.accessors[prim.attributes.TEXCOORD_0];
console.log('TEXCOORD_0 min/max:', tex0Acc.min, tex0Acc.max);

// Let's also check all other meshes with their textures to see what else is in the model
gltf.meshes.forEach((m, idx) => {
  const p = m.primitives[0];
  const mat = gltf.materials[p.material];
  console.log(`Mesh ${idx} (${m.name}): Mat=${mat?.name}, baseTex=${mat?.pbrMetallicRoughness?.baseColorTexture?.index}, emissiveTex=${mat?.emissiveTexture?.index}`);
});
