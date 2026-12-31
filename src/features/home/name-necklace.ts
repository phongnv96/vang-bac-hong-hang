import {
  Euler,
  ExtrudeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type PerspectiveCamera,
  QuadraticBezierCurve3,
  Quaternion,
  TorusGeometry,
  Vector3,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { GLYPHS } from "@/components/brand/name-glyphs";
import { STONES } from "./name-stones";

const NAME = "Hồng Hằng";
const SPACE = 150;
const DEPTH = -1.3; // behind the rings
const THICK = 60;
const BEVEL = 13;
const FRONT = THICK + BEVEL * 1.6;
// Of the drawn name, in thousandths of its size
const TOP = 820;
const BOTTOM = -330;
const HOOK = { left: { x: 0, y: 40 }, right: { x: 60, y: 196 } }; // the first and last stroke; right counts from the end
const MOST_LINKS = 420; // of one side

function cast(path: string): ExtrudeGeometry {
  const svg = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${path}"/></svg>`);
  const geometry = new ExtrudeGeometry(
    svg.paths.flatMap((p) => SVGLoader.createShapes(p)),
    { depth: THICK, curveSegments: 10, bevelThickness: BEVEL * 1.6, bevelSize: BEVEL, bevelSegments: 4 }
  );
  // A flat front mirrors a single spot of the studio. Lean its normals as on a cushioned casting, but hardly
  // downwards: the floor is dark and would swallow the feet of the letters.
  const place = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  for (let i = 0; i < normal.count; i++) {
    if (normal.getZ(i) < 0.98) continue;
    const x = (place.getX(i) - 500) / 1500;
    const y = (place.getY(i) - 80) / 900;
    const length = Math.hypot(x, y, 1);
    normal.setXYZ(i, x / length, y / length, 1 / length);
  }
  return geometry;
}

/** The shop's name as a pendant: script letters of ivory with a gold rim, set with stones along their strokes, on a chain that hangs from both corners. */
export function createNecklace(place: HTMLElement, gold: MeshStandardMaterial, diamond: MeshStandardMaterial) {
  const metal = gold.clone();
  metal.emissive.set(0x4a2c0a); // keeps the rim visible where it mirrors the dark
  // Another material than the rings, or name and jewellery run into each other
  const ivory = new MeshStandardMaterial({
    color: 0xfff3e8,
    roughness: 0.28,
    envMapIntensity: 0.5,
    emissive: 0xffe9da,
    emissiveIntensity: 0.32,
  });

  const pendant = new Group();
  const shapes = new Map(Object.entries(GLYPHS).map(([letter, glyph]) => [letter, cast(glyph.path)]));
  const stone = diamond.clone();
  const settings: Matrix4[] = [];
  const stones: Matrix4[] = [];
  let length = 0;
  for (const letter of NAME) {
    if (letter === " ") {
      length += SPACE;
      continue;
    }
    const mesh = new Mesh(shapes.get(letter), [ivory, metal]);
    mesh.position.x = length;
    pendant.add(mesh);
    for (const [x, y, r] of STONES[letter]) {
      const at = new Vector3(length + x, y, FRONT);
      const i = stones.length;
      settings.push(new Matrix4().compose(at, new Quaternion(), new Vector3(r, r, r)));
      // Each lies a little differently, so that they flash one after another
      const lie = new Quaternion().setFromEuler(new Euler(i * 1.7, i * 2.3, i * 0.9));
      stones.push(new Matrix4().compose(at, lie, new Vector3(r, r, r)));
    }
    length += GLYPHS[letter].advance;
  }

  const collet = new TorusGeometry(1, 0.17, 6, 18);
  const brilliant = new IcosahedronGeometry(1, 0);
  const set = [new InstancedMesh(collet, metal, settings.length), new InstancedMesh(brilliant, stone, stones.length)];
  settings.forEach((matrix, i) => set[0].setMatrixAt(i, matrix));
  stones.forEach((matrix, i) => set[1].setMatrixAt(i, matrix));
  pendant.add(...set);

  const link = new TorusGeometry(1, 0.27, 8, 18);
  const chains = [0, 1].map(() => new InstancedMesh(link, metal, MOST_LINKS));
  const group = new Group().add(pendant, ...chains);

  const lay = (chain: InstancedMesh, curve: QuadraticBezierCurve3, linkSize: number) => {
    const count = Math.min(MOST_LINKS, Math.ceil(curve.getLength() / (linkSize * 2.05)));
    const matrix = new Matrix4();
    const along = new Quaternion();
    const roll = new Quaternion();
    const axis = new Vector3(1, 0, 0);
    const size = new Vector3(linkSize * 1.4, linkSize * 0.86, linkSize);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      along.setFromUnitVectors(axis, curve.getTangentAt(t));
      roll.setFromAxisAngle(axis, i % 2 ? 1.25 : 0.2); // every other link stands on edge
      chain.setMatrixAt(i, matrix.compose(curve.getPointAt(t), along.multiply(roll), size));
    }
    chain.count = count;
    chain.instanceMatrix.needsUpdate = true;
    chain.computeBoundingSphere();
  };

  return {
    group,
    /** Hangs the pendant in the place that the page keeps for the name. */
    layout(camera: PerspectiveCamera, width: number, height: number) {
      const unit = (Math.tan(MathUtils.degToRad(camera.fov / 2)) * (camera.position.z - DEPTH) * 2) / height; // of a pixel
      const parent = place.offsetParent as HTMLElement;
      const middle = parent.offsetTop + place.offsetTop + place.offsetHeight / 2;
      const em = Math.min((width * 860) / length, (place.offsetHeight * 1000) / (TOP - BOTTOM)); // pixels
      const scale = (em / 1000) * unit;
      const x = (-length / 2) * scale;
      const y = (height / 2 - middle) * unit - ((TOP + BOTTOM) / 2) * scale;
      pendant.scale.setScalar(scale);
      pendant.position.set(x, y, 0);

      const corner = new Vector3((width / 2) * unit * 1.04, (height / 2) * unit * 1.02, 0);
      const linkSize = MathUtils.clamp(em * 0.034, 2.4, 4.6) * unit;
      const { left, right } = HOOK;
      const z = (THICK / 2) * scale;
      const ends = [
        new Vector3(x + left.x * scale, y + left.y * scale, z),
        new Vector3(x + (length + right.x) * scale, y + right.y * scale, z),
      ];
      ends.forEach((end, i) => {
        const to = new Vector3(i ? corner.x : -corner.x, corner.y, 0);
        // Leaves the pendant almost level and climbs to the corner, as a chain does that is worn wide
        const sag = new Vector3(MathUtils.lerp(end.x, to.x, 0.62), end.y - (to.y - end.y) * 0.04, 0);
        lay(chains[i], new QuadraticBezierCurve3(end, sag, to), linkSize);
      });
    },
    /** `entrance` in seconds since the start: the necklace is let down and swings out. */
    render(entrance: number, progress: number, pointerX: number, pointerY: number) {
      const gone = MathUtils.clamp((progress - 0.08) / 0.2, 0, 1);
      group.visible = gone < 1;
      for (const material of [metal, ivory, stone]) {
        material.opacity = 1 - gone;
        material.transparent = gone > 0;
      }
      const up = Math.pow(1 - MathUtils.clamp(entrance / 1.6, 0, 1), 4);
      const swing = Number.isFinite(entrance) ? Math.sin(entrance * 3.4) * Math.exp(-entrance * 1.1) : 0;
      group.position.set(0, up * 3.4 + progress * 3, DEPTH);
      group.rotation.set(swing * 0.22 + pointerY * 0.04, pointerX * 0.06, 0);
    },
    dispose() {
      shapes.forEach((shape) => shape.dispose());
      chains.forEach((chain) => chain.dispose());
      set.forEach((mesh) => mesh.dispose());
      collet.dispose();
      brilliant.dispose();
      stone.dispose();
      link.dispose();
      metal.dispose();
      ivory.dispose();
    },
  };
}
