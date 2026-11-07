const fs = require('fs');
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

console.log('--- NODE TRANSFORMS ---');
gltf.nodes.forEach((n, i) => {
  if (n.matrix || n.translation || n.rotation || n.scale) {
    console.log(i, n.name, {
      matrix: n.matrix,
      t: n.translation,
      r: n.rotation,
      s: n.scale
    });
  }
});

console.log('\n--- TEXTURES / IMAGES ---');
gltf.images?.forEach((img, i) => {
  console.log(i, img.name, img.mimeType);
});

console.log('\n--- MATERIAL TEXTURE MAPPINGS ---');
['Material.051', 'Material.053', 'Material.054', 'Material.070'].forEach(name => {
  const m = gltf.materials.find(x => x.name === name);
  console.log(name, JSON.stringify(m, null, 2));
});
