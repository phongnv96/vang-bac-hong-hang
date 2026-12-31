import {
  ACESFilmicToneMapping,
  BackSide,
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  LatheGeometry,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLYPHS } from "@/components/brand/name-glyphs";
import { createNecklace } from "./name-necklace";

const { clamp, lerp, smootherstep } = MathUtils;

const INNER = 1;
const OUTER = 1.17;
const HALF_WIDTH = 0.3;
const CAMERA_Z = 6;
const HEADER = 84; // pixels
const STONE_RING = 0.86;
const STONES = 44;
const ENTRANCE = 2.2; // seconds

/** A jeweller's light box: warm walls and a few hard-edged lamps, because polished gold shows only what is around it. */
function studio(): Scene {
  const scene = new Scene();

  // Shaded walls: on even ones the broad sides of the ring look like flat paint
  const walls = new SphereGeometry(12, 48, 32);
  const position = walls.getAttribute("position");
  const shades = new Float32Array(position.count * 3);
  const dark = new Color(0x4a2410);
  const light = new Color(0xffe9bd);
  const shade = new Color();
  for (let i = 0; i < position.count; i++) {
    const across = (position.getY(i) * 0.75 + position.getX(i) * 0.5 - position.getZ(i) * 0.25) / 12;
    shade.lerpColors(dark, light, smootherstep(across, -0.75, 0.8)).toArray(shades, i * 3);
  }
  walls.setAttribute("color", new BufferAttribute(shades, 3));
  scene.add(new Mesh(walls, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));

  const lamp = (x: number, y: number, z: number, w: number, h: number, power: number, tint = 0xfff1d6) => {
    const material = new MeshBasicMaterial({ color: tint });
    material.color.multiplyScalar(power);
    const mesh = new Mesh(new PlaneGeometry(w, h), material);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };
  lamp(0, 9, 3, 16, 7, 5);
  lamp(-9, 1, 2, 7, 14, 3.2);
  lamp(9, 2, 3, 3, 14, 8);
  lamp(4, -8, 5, 14, 4, 2.4, 0xffb45a);
  lamp(-2, 3, 9.5, 12, 3, 3);
  lamp(6, -2, 9.5, 1.5, 9, 5);
  lamp(5, 0, -9, 6, 12, 3);
  return scene;
}

const makeGold = () => new MeshStandardMaterial({ color: 0xffd078, metalness: 1, roughness: 0.12 });

/** Facets that mirror the lamps read as diamonds; refraction would cost far more. */
const makeStone = () =>
  new MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.03, flatShading: true, envMapIntensity: 2.4 });

/** The shop's name as engraved inside a wedding band, three times around so that one is always in sight. */
function engraving(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = Math.round((canvas.width * HALF_WIDTH * 1.88) / (Math.PI * 2 * INNER));
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = "#4a1f06";
  const letters = [..."Hồng Hằng"];
  const width = (letter: string) => GLYPHS[letter]?.advance ?? 150;
  const length = letters.reduce((sum, letter) => sum + width(letter), 0);
  const scale = (canvas.height * 0.68) / 980; // of the height of an H with its swash
  for (let copy = 0; copy < 3; copy++) {
    let x = ((copy + 0.5) / 3) * canvas.width - (length * scale) / 2;
    for (const letter of letters) {
      if (GLYPHS[letter]) {
        pen.setTransform(scale, 0, 0, -scale, x, canvas.height * 0.68);
        pen.fill(new Path2D(GLYPHS[letter].path));
      }
      x += width(letter) * scale;
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  // Seen from within, a cylinder shows its texture mirrored
  texture.wrapS = RepeatWrapping;
  texture.repeat.x = -1;
  return texture;
}

function buildRing(gold: MeshStandardMaterial): Group {
  const profile: Vector2[] = [];
  const steps = 28;
  // From the inner edge around the domed outside and back; the inside is a mesh of its own
  profile.push(new Vector2(INNER, -HALF_WIDTH * 0.94));
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps;
    const dome = Math.pow(Math.cos(a), 0.55);
    profile.push(new Vector2(INNER + 0.035 + (OUTER - INNER - 0.035) * dome, Math.sin(a) * HALF_WIDTH));
  }
  profile.push(new Vector2(INNER, HALF_WIDTH * 0.94));

  const ring = new Group();
  ring.add(new Mesh(new LatheGeometry(profile, 180), gold));

  const inside = gold.clone();
  inside.side = BackSide;
  inside.roughness = 0.16;
  inside.map = engraving();
  inside.bumpMap = inside.map;
  inside.bumpScale = 1.2;
  ring.add(new Mesh(new CylinderGeometry(INNER, INNER, HALF_WIDTH * 1.88, 180, 1, true), inside));
  return ring;
}

/** A slim band set with stones all around, linked through the plain one. */
function buildStoneRing(gold: MeshStandardMaterial, stone: MeshStandardMaterial): Group {
  const group = new Group();
  for (const side of [-1, 1]) {
    const rail = new Mesh(new TorusGeometry(STONE_RING, 0.026, 20, 160), gold);
    rail.position.z = side * 0.062;
    group.add(rail);
  }
  const bed = new Mesh(new TorusGeometry(STONE_RING - 0.03, 0.05, 16, 160), gold);
  group.add(bed);

  const stones = new InstancedMesh(new IcosahedronGeometry(0.056, 1), stone, STONES);
  const matrix = new Matrix4();
  const turn = new Quaternion();
  const axis = new Vector3(0, 0, 1);
  for (let i = 0; i < STONES; i++) {
    const a = (i / STONES) * Math.PI * 2;
    const place = new Vector3(Math.cos(a) * (STONE_RING + 0.02), Math.sin(a) * (STONE_RING + 0.02), 0);
    matrix.compose(place, turn.setFromAxisAngle(axis, a), new Vector3(0.75, 1, 1));
    stones.setMatrixAt(i, matrix);
  }
  group.add(stones);
  return group;
}

export interface RingScene {
  /**
   * `progress` 0: the ring rests in front of the name. 1: the visitor has gone through it.
   * Returns the radius of the opening in CSS pixels.
   */
  render: (progress: number, seconds: number, pointerX: number, pointerY: number) => number;
  resize: () => void;
  dispose: () => void;
}

/**
 * Throws when the browser has no WebGL. `name` is the place in the page that the necklace takes.
 */
export function createRingScene(canvas: HTMLCanvasElement, name: HTMLElement): RingScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio(), 0.015);
  pmrem.dispose();
  scene.environment = environment.texture;

  const gold = makeGold();
  const stone = makeStone();
  const ring = buildRing(gold);
  const stoneRing = buildStoneRing(gold, stone);
  // Holds both at the same tilt, so that they stay linked while the plain one turns in place
  const pair = new Group();
  pair.rotation.order = "XZY";
  pair.add(ring, stoneRing);
  scene.add(pair);
  const necklace = createNecklace(name, gold, stone);
  scene.add(necklace.group);
  const camera = new PerspectiveCamera(32, 1, 0.05, 40);
  camera.position.z = CAMERA_Z;

  let portrait = false;
  let start = -1;
  const space = { y: 0, size: 0.5 }; // between header and name, in units of the scene

  return {
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      portrait = w < h;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, portrait ? 2 : 1.75));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      camera.position.z = CAMERA_Z;
      necklace.layout(camera, w, h);
      const banner = name.offsetParent as HTMLElement;
      const label = name.closest("h1") as HTMLElement;
      const top = HEADER;
      const bottom = banner.offsetTop + label.offsetTop;
      const unit = (Math.tan(MathUtils.degToRad(camera.fov / 2)) * CAMERA_Z * 2) / h;
      space.y = (h / 2 - (top + bottom) / 2) * unit;
      space.size = (Math.min((bottom - top) * 0.84, w * 0.62) * unit) / 2 / OUTER;
    },
    render(progress, seconds, pointerX, pointerY) {
      const face = smootherstep(progress, 0, 0.5); // turns its opening to the visitor
      const pass = Math.pow(clamp((progress - 0.42) / 0.5, 0, 1), 1.6); // and lets them through
      const rest = 1 - face;

      const { size } = space;

      if (start < 0) start = seconds;
      const entrance = seconds === 0 ? 1 : 1 - Math.pow(1 - clamp((seconds - start) / ENTRANCE, 0, 1), 4);
      const away = 1 - entrance;

      // A little to the right, as the stone ring hangs out on the left
      pair.position.set((size * 0.22 + away * 3) * rest, space.y * rest, 0);
      pair.scale.setScalar(lerp(size, portrait ? clamp(camera.aspect * 1.25, 0.45, 1) : 0.86, face));
      // The opening looks along Y; a quarter turn about X points it at the camera
      pair.rotation.set(
        lerp(1.02 + Math.sin(seconds * 0.5) * 0.06 + pointerY * 0.12, Math.PI / 2, face),
        0,
        lerp(0.52 + Math.sin(seconds * 0.37) * 0.05 + pointerX * 0.16 - away * 1.6, 0, face)
      );
      ring.rotation.y = seconds * 0.35 + away * 5;

      // The stone ring slips out before the visitor goes through the plain one
      const leave = smootherstep(progress, 0.04, 0.4);
      stoneRing.visible = leave < 1;
      stoneRing.position.set(-0.92 - leave * 5, 0, 0.35 + leave * 0.5);
      stoneRing.rotation.set(0.5 + Math.sin(seconds * 0.43) * 0.07, 0.3, seconds * 0.22 + leave * 4);
      necklace.render(seconds === 0 ? Infinity : seconds - start, progress, pointerX, pointerY);
      // Turning the studio lets the light wander over the gold
      scene.environmentRotation.y = Math.sin(seconds * 0.25) * 0.5 + pointerX * 0.25;

      camera.position.z = lerp(CAMERA_Z, 0.2, pass);
      renderer.render(scene, camera);

      const scale = pair.scale.x;
      const farEdge = camera.position.z + HALF_WIDTH * scale;
      return ((INNER * scale) / farEdge / Math.tan(MathUtils.degToRad(camera.fov / 2))) * (canvas.clientHeight / 2);
    },
    dispose() {
      necklace.dispose();
      pair.traverse((node) => {
        if (node instanceof Mesh) {
          node.geometry.dispose();
          node.material.map?.dispose();
          node.material.dispose();
        }
      });
      environment.dispose();
      renderer.dispose();
    },
  };
}
