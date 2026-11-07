const THREE = require('three');
const { GLTFLoader } = require('three/examples/jsm/loaders/GLTFLoader.js');
const fs = require('fs');

const loader = new GLTFLoader();
const arrayBuffer = fs.readFileSync('public/3d_models/vintage_tv.glb').buffer;

loader.parse(arrayBuffer, '', (gltf) => {
  console.log('GLTF loaded successfully into Three scene!');
  let screenMesh = null;
  gltf.scene.traverse((child) => {
    if (child.isMesh) {
      const matName = Array.isArray(child.material) ? child.material.map(m => m.name).join(', ') : child.material.name;
      console.log(`Mesh: ${child.name}, Mat: ${matName}`);
      if (matName.includes('Material.053') || child.name === 'Object_6') {
        screenMesh = child;
      }
    }
  });

  if (screenMesh) {
    console.log('FOUND SCREEN MESH:', screenMesh.name);
    console.log('Geometry attributes:', Object.keys(screenMesh.geometry.attributes));
  }
}, (err) => {
  console.error('Error loading GLTF:', err);
});
