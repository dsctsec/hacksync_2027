import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export const CHAMBER_DEPTH = 18;
export const clamp = (value: number) => Math.max(0, Math.min(1, value));
export function smooth(value: number) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}

export function makeMaterials() {
  const stoneGrain = document.createElement("canvas");
  stoneGrain.width = stoneGrain.height = 256;
  const ink = stoneGrain.getContext("2d")!;
  const pixels = ink.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const vein = Math.sin(x * .05 + y * .03 + Math.sin(y * .05) * 2);
    const value = 118 + Math.random() * 38 + vein * 23;
    const index = (y * 256 + x) * 4;
    pixels.data.set([value, value, value, 255], index);
  }
  ink.putImageData(pixels, 0, 0);
  const bumpMap = new T.CanvasTexture(stoneGrain);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  bumpMap.anisotropy = 4;
  const pbr = (color: string, metalness: number, roughness: number, stone = false) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, bumpMap: stone ? bumpMap : null, bumpScale: stone ? .042 : 0 });
  const materials = {
    stone: pbr("#232c28", .08, .87, true),
    cutStone: pbr("#414941", .17, .68, true),
    recess: pbr("#151d19", .16, .86, true),
    iron: pbr("#34423b", .79, .42),
    silver: pbr("#939287", .78, .35),
    brass: pbr("#817258", .74, .37),
    cloth: pbr("#17382a", .07, .87),
    floor: new T.MeshPhysicalMaterial({
      color: "#242c28", metalness: .28, roughness: .43,
      clearcoat: .55, clearcoatRoughness: .38, bumpMap, bumpScale: .08,
    }),
  };
  for (const mat of [materials.stone, materials.cutStone, materials.recess, materials.floor]) {
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = "varying vec3 stonePosition;\n" + shader.vertexShader.replace(
        "#include <begin_vertex>", "#include <begin_vertex>\nstonePosition = (modelMatrix * vec4(position, 1.)).xyz;",
      );
      shader.fragmentShader = "varying vec3 stonePosition;\n" + shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
          vec3 p = stonePosition;
          float vein = sin(p.x * 5.8 + p.z * 4.2 + 3.0 * sin(p.y * 2.8 + p.z * 1.1));
          float wear = sin(p.y * 22.7 + p.z * 13.8) * sin(p.x * 19.4 + p.z * 6.4);
          float course = abs(fract(p.y * 1.36) - .5);
          float joint = mix(.84, 1., smoothstep(.0, .018, course));
          diffuseColor.rgb *= (.87 + vein * .11 + wear * .044) * joint;`,
      );
    };
  }
  return materials;
}

export type FortressMaterials = ReturnType<typeof makeMaterials>;

export function box(parent: T.Object3D, material: T.Material, x: number, y: number, z: number, w: number, h: number, d: number) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function archPath(shape: T.Path, span: number, spring: number, crown: number, base: number) {
  shape.moveTo(-span, base);
  shape.lineTo(-span, spring);
  shape.quadraticCurveTo(-span * .92, spring + (crown - spring) * .51, 0, crown);
  shape.quadraticCurveTo(span * .92, spring + (crown - spring) * .51, span, spring);
  shape.lineTo(span, base);
  shape.closePath();
}

export function arch(parent: T.Object3D, mat: T.Material, width: number, height: number, z: number, trim: number, depth: number) {
  const shape = new T.Shape();
  archPath(shape, width + trim, height * .64, height + trim, -.35);
  const hole = new T.Path();
  archPath(hole, width, height * .63, height, -.34);
  shape.holes.push(hole);
  const mesh = new T.Mesh(new T.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSize: .035, bevelThickness: .038, bevelSegments: 1, curveSegments: 14,
  }), mat);
  mesh.position.z = z;
  parent.add(mesh);
  return mesh;
}

function pillar(parent: T.Object3D, m: FortressMaterials, x: number, z: number, height: number) {
  const shaft = new T.Mesh(new T.CylinderGeometry(.32, .45, height, 10), m.stone);
  shaft.position.set(x, height / 2, z);
  parent.add(shaft);
  for (const [y, radius, h] of [[.15, .68, .3], [.37, .55, .16], [height - .23, .49, .24], [height, .65, .20]]) {
    const capital = new T.Mesh(new T.CylinderGeometry(radius, radius * 1.08, h, 8), m.cutStone);
    capital.position.set(x, y, z);
    capital.rotation.y = Math.PI / 8;
    parent.add(capital);
  }
  for (const dx of [-.31, .31]) {
    const rib = new T.Mesh(new T.CylinderGeometry(.08, .11, height - .6, 6), m.cutStone);
    rib.position.set(x + dx, height / 2, z + .28);
    parent.add(rib);
  }
}

export function crest(parent: T.Object3D, material: T.Material, x: number, y: number, z: number, size: number, variant: number) {
  const shield = new T.Shape();
  shield.moveTo(-.56, .56);
  shield.lineTo(.56, .56);
  shield.lineTo(.46, -.23);
  shield.lineTo(0, -.71);
  shield.lineTo(-.46, -.23);
  shield.closePath();
  const inner = new T.Path();
  inner.moveTo(-.46, .46);
  inner.lineTo(-.37, -.19);
  inner.lineTo(0, -.57);
  inner.lineTo(.37, -.19);
  inner.lineTo(.46, .46);
  inner.closePath();
  shield.holes.push(inner);
  const mesh = new T.Mesh(new T.ExtrudeGeometry(shield, { depth: .035, bevelEnabled: false }), material);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(size);
  parent.add(mesh);
  for (const side of [-1, 1]) {
    const brow = box(parent, material, x + side * .205 * size, y + .09 * size, z + .022, size * .27, size * .075, .035);
    brow.rotation.z = side * .42;
    const jaw = box(parent, material, x + side * .13 * size, y - .22 * size, z + .022, size * .21, size * .056, .035);
    jaw.rotation.z = -side * .52;
  }
  const ring = new T.Mesh(new T.RingGeometry(size * .76, size * .79, 6 + variant * 2), material);
  ring.position.set(x, y, z);
  ring.rotation.z = Math.PI / (6 + variant * 2);
  parent.add(ring);
}

export function chamber(m: FortressMaterials, index: number, final: boolean) {
  const group = new T.Group();
  const width = 5.4 + Math.min(index, 7) * .10 + (final ? .65 : 0);
  const wallHeight = 8.2 + index * .20 + (final ? 1.5 : 0);
  box(group, m.floor, 0, -.15, -2, width * 2, .3, CHAMBER_DEPTH);
  for (let tile = 0; tile < 9; tile++) {
    const z = 6.8 - tile * 2;
    box(group, m.recess, 0, .004, z, width * 2, .011, .026);
  }
  for (const x of [-1.55, 1.55]) box(group, m.iron, x, .009, -2, .024, .015, CHAMBER_DEPTH);
  for (const side of [-1, 1]) {
    const x = width * side;
    box(group, m.stone, x, wallHeight / 2, -2, .72, wallHeight, CHAMBER_DEPTH);
    box(group, m.cutStone, x - .39 * side, .36, -2, .24, .72, CHAMBER_DEPTH);
    box(group, m.cutStone, x - .38 * side, wallHeight - 1.2, -2, .22, .25, CHAMBER_DEPTH);
    for (const z of [5.9, .6, -5.1, -10.45]) {
      pillar(group, m, x - .55 * side, z, wallHeight - 1.0);
    }
    for (const z of [3.3, -2.3, -7.9]) {
      const alcove = new T.Group();
      alcove.position.set(x - .43 * side, 1.22, z);
      alcove.rotation.y = -side * Math.PI / 2;
      box(alcove, m.recess, 0, 2.5, -.027, 2.4, 5.3, .14);
      arch(alcove, m.cutStone, 1.06, 5.7, 0, .11, .13);
      for (const dx of [-.68, 0, .68]) box(alcove, m.iron, dx, 2.55, .12, .055, 4.9, .085);
      crest(alcove, m.brass, 0, 3.75, .19, .54, index % 4);
      group.add(alcove);
    }
  }
  box(group, m.recess, 0, wallHeight + .4, -2, width * 2, .28, CHAMBER_DEPTH);
  for (const z of [6.2, -4.9]) arch(group, m.cutStone, width - .60, wallHeight - .1, z, .19, .28);
  return group;
}

/** Bake static ornament into one mesh per material while leaving hinges and lights movable. */
export function batch(group: T.Group) {
  group.updateMatrixWorld(true);
  const groups = new Map<T.Material, T.BufferGeometry[]>();
  group.traverse((object) => {
    if (!(object instanceof T.Mesh) || Array.isArray(object.material)) return;
    const geometry = object.geometry.index ? object.geometry.toNonIndexed() : object.geometry.clone();
    geometry.applyMatrix4(object.matrixWorld);
    for (const attribute of Object.keys(geometry.attributes)) {
      if (!["position", "normal", "uv"].includes(attribute)) geometry.deleteAttribute(attribute);
    }
    if (!geometry.attributes.uv) geometry.setAttribute("uv", new T.BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    const entries = groups.get(object.material) ?? [];
    entries.push(geometry);
    groups.set(object.material, entries);
  });
  group.traverse((object) => { if (object instanceof T.Mesh) object.geometry.dispose(); });
  group.clear();
  for (const [mat, geometries] of groups) {
    const merged = mergeGeometries(geometries);
    geometries.forEach((geometry) => geometry.dispose());
    if (merged) group.add(new T.Mesh(merged, mat));
  }
  return group;
}
