const fs = require('fs');
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

const binOffset = 20 + chunk0Length;
const binLength = buf.readUInt32LE(binOffset);
const binBuf = buf.slice(binOffset + 8, binOffset + 8 + binLength);

// Accessor for TEXCOORD_0 on Mesh 2 (Object_6)
const m2 = gltf.meshes[2];
const prim = m2.primitives[0];
const uvAcc = gltf.accessors[prim.attributes.TEXCOORD_0];
const uvBv = gltf.bufferViews[uvAcc.bufferView];
const posAcc = gltf.accessors[prim.attributes.POSITION];
const posBv = gltf.bufferViews[posAcc.bufferView];

console.log('Object_6 vertex count:', uvAcc.count);

// Sample first 10 UVs and POSITIONS
const uvData = [];
const posData = [];
for (let i = 0; i < Math.min(10, uvAcc.count); i++) {
  const uvOffset = (uvBv.byteOffset || 0) + (uvAcc.byteOffset || 0) + i * 8;
  const u = binBuf.readFloatLE(uvOffset);
  const v = binBuf.readFloatLE(uvOffset + 4);
  uvData.push([u, v]);

  const posOffset = (posBv.byteOffset || 0) + (posAcc.byteOffset || 0) + i * 12;
  const x = binBuf.readFloatLE(posOffset);
  const y = binBuf.readFloatLE(posOffset + 4);
  const z = binBuf.readFloatLE(posOffset + 8);
  posData.push([x, y, z]);
}

console.log('Sample UVs:', uvData);
console.log('Sample POS:', posData);

// Check if indices exist
if (prim.indices !== undefined) {
  const idxAcc = gltf.accessors[prim.indices];
  console.log('Indices count:', idxAcc.count, 'Type:', idxAcc.componentType);
}
