const THREE = require('three');
const fs = require('fs');

// We can parse the GLB using custom buffer or Three's GLTFLoader if we mock browser or just do matrix math
// Let's do the matrix math using Three.js Matrix4!
const buf = fs.readFileSync('public/3d_models/vintage_tv.glb');
const chunk0Length = buf.readUInt32LE(12);
const jsonBuf = buf.slice(20, 20 + chunk0Length);
const gltf = JSON.parse(jsonBuf.toString('utf8'));

// Build hierarchy and world matrices
const worldMatrices = [];

function computeWorld(nodeIdx, parentMat) {
  const n = gltf.nodes[nodeIdx];
  const local = new THREE.Matrix4();
  if (n.matrix) {
    local.fromArray(n.matrix);
  } else {
    const pos = n.translation ? new THREE.Vector3().fromArray(n.translation) : new THREE.Vector3();
    const rot = n.rotation ? new THREE.Quaternion().fromArray(n.rotation) : new THREE.Quaternion();
    const sc = n.scale ? new THREE.Vector3().fromArray(n.scale) : new THREE.Vector3(1, 1, 1);
    local.compose(pos, rot, sc);
  }
  const world = parentMat ? parentMat.clone().multiply(local) : local.clone();
  worldMatrices[nodeIdx] = world;
  if (n.children) {
    n.children.forEach(c => computeWorld(c, world));
  }
}

gltf.scenes[gltf.scene || 0].nodes.forEach(rootIdx => computeWorld(rootIdx, null));

console.log('--- WORLD BOUNDS & NORMALS ---');
// Let's check Node 6 (Object_6, screen mesh)
const screenMat = worldMatrices[6];
console.log('Node 6 World Matrix:');
const screenPos = new THREE.Vector3();
const screenRot = new THREE.Quaternion();
const screenScale = new THREE.Vector3();
screenMat.decompose(screenPos, screenRot, screenScale);
console.log('Screen Pos:', screenPos);
console.log('Screen Scale:', screenScale);

// Screen normal vector (local X=[1,0,0], Y=[0,1,0], Z=[0,0,1])
const normalX = new THREE.Vector3(1, 0, 0).applyQuaternion(screenRot);
const normalY = new THREE.Vector3(0, 1, 0).applyQuaternion(screenRot);
const normalZ = new THREE.Vector3(0, 0, 1).applyQuaternion(screenRot);
console.log('Local X in world:', normalX);
console.log('Local Y in world:', normalY);
console.log('Local Z in world:', normalZ);

// Let's compute total scene bounding box in world space
const overallMin = new THREE.Vector3(Infinity, Infinity, Infinity);
const overallMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);

gltf.nodes.forEach((n, idx) => {
  if (n.mesh !== undefined) {
    const m = gltf.meshes[n.mesh];
    const acc = gltf.accessors[m.primitives[0].attributes.POSITION];
    const mat = worldMatrices[idx];
    const corners = [
      new THREE.Vector3(acc.min[0], acc.min[1], acc.min[2]),
      new THREE.Vector3(acc.max[0], acc.min[1], acc.min[2]),
      new THREE.Vector3(acc.min[0], acc.max[1], acc.min[2]),
      new THREE.Vector3(acc.max[0], acc.max[1], acc.min[2]),
      new THREE.Vector3(acc.min[0], acc.min[1], acc.max[2]),
      new THREE.Vector3(acc.max[0], acc.min[1], acc.max[2]),
      new THREE.Vector3(acc.min[0], acc.max[1], acc.max[2]),
      new THREE.Vector3(acc.max[0], acc.max[1], acc.max[2]),
    ];
    corners.forEach(c => {
      c.applyMatrix4(mat);
      overallMin.min(c);
      overallMax.max(c);
    });
  }
});

console.log('Overall TV World Min:', overallMin);
console.log('Overall TV World Max:', overallMax);
const size = new THREE.Vector3().subVectors(overallMax, overallMin);
const center = new THREE.Vector3().addVectors(overallMax, overallMin).multiplyScalar(0.5);
console.log('Overall TV Size:', size);
console.log('Overall TV Center:', center);
