import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";

/** Draped wine silk. Folds are a height field; what is seen is only the light on its slopes. */
const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec2 size;
  uniform vec2 light;
  uniform float time;

  float folds(vec2 p) {
    float t = time * 0.11;
    // Each layer bends the next, as cloth pulled from one corner does
    p += 0.35 * vec2(sin(p.y * 1.3 + t * 1.7), cos(p.x * 1.1 - t));
    p += 0.18 * vec2(sin(p.y * 2.7 - t * 1.3), cos(p.x * 2.3 + t * 1.9));
    float along = p.x * 0.75 + p.y * 1.25;
    float h = sin(along * 1.5 + t * 2.0) * 0.5;
    h += sin(along * 3.6 + sin(p.x * 1.4) * 1.3 - t) * 0.2;
    h += sin((p.x * 1.6 - p.y * 0.5) * 1.4 + t * 1.5) * 0.18;
    h += sin(along * 7.5 + sin(p.y * 2.1 + t) * 1.6) * 0.045;
    return h;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / size;
    vec2 p = (gl_FragCoord.xy - 0.5 * size) / min(size.x, size.y) * 1.9;
    float e = 0.012;
    float h = folds(p);
    vec2 slope = vec2(folds(p + vec2(e, 0.0)) - h, folds(p + vec2(0.0, e)) - h) / e;

    // Light falls across the cloth: one side of a fold is lit, the other lies in shade, satin shines just below the ridge
    float facing = dot(slope, normalize(light + vec2(0.0, 0.25)));
    float lit = smoothstep(-1.9, 1.9, facing);
    float shine = exp(-pow((facing - 0.85) / 0.5, 2.0));
    vec3 color = mix(vec3(0.085, 0.012, 0.03), vec3(0.3, 0.04, 0.095), lit);
    color += vec3(0.2, 0.05, 0.075) * shine * (0.65 + 0.35 * h);

    // Quiet under the header and the line of text at the bottom
    color *= mix(0.55, 1.0, smoothstep(0.0, 0.4, uv.y) * smoothstep(1.05, 0.78, uv.y));
    // And behind the name, which has to stand out from the folds
    color *= 1.0 - 0.42 * exp(-dot((uv - vec2(0.5, 0.3)) * vec2(2.2, 4.2), (uv - vec2(0.5, 0.3)) * vec2(2.2, 4.2)));
    // A little grain, or the dark parts show bands
    color += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.012;
    gl_FragColor = vec4(color, 1.0);
  }
`;

export interface SilkScene {
  render: (seconds: number, pointerX: number, pointerY: number) => void;
  resize: () => void;
  dispose: () => void;
}

/** Throws when the browser has no WebGL. */
export function createSilkScene(canvas: HTMLCanvasElement): SilkScene {
  const renderer = new WebGLRenderer({ canvas });
  const uniforms = { size: { value: new Vector2(1, 1) }, light: { value: new Vector2() }, time: { value: 0 } };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: FRAGMENT,
  });
  const geometry = new PlaneGeometry(2, 2);
  const cloth = new Mesh(geometry, material);
  cloth.frustumCulled = false;
  const scene = new Scene().add(cloth);
  const camera = new OrthographicCamera();

  return {
    resize() {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      // Folds are soft: fewer pixels look the same and leave the power to the rings
      renderer.setPixelRatio(0.75);
      renderer.setSize(w, h, false);
      renderer.getDrawingBufferSize(uniforms.size.value);
    },
    render(seconds, pointerX, pointerY) {
      uniforms.time.value = seconds + 40;
      uniforms.light.value.set(0.45 + pointerX * 0.5, 0.55 - pointerY * 0.4);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
