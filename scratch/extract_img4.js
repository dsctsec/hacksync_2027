const fs = require('fs');
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

// GLB chunk 1 is BIN chunk
const binOffset = 20 + chunk0Length;
const binLength = buf.readUInt32LE(binOffset);
const binType = buf.readUInt32LE(binOffset + 4);
const binBuf = buf.slice(binOffset + 8, binOffset + 8 + binLength);

console.log('BIN chunk len:', binLength);

// Image 4 bufferView
const img4 = gltf.images[4];
const bv4 = gltf.bufferViews[img4.bufferView];
const img4Buf = binBuf.slice(bv4.byteOffset, bv4.byteOffset + bv4.byteLength);
fs.writeFileSync('scratch/image_4.png', img4Buf);
console.log('Saved scratch/image_4.png, size:', img4Buf.length);

// Also let's inspect the world coordinates / box of Object_6 and Object_4
console.log('Object_6 Mesh min/max:', gltf.accessors[gltf.meshes[2].primitives[0].attributes.POSITION].min, gltf.accessors[gltf.meshes[2].primitives[0].attributes.POSITION].max);
