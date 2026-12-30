// The Long Entry: one lightweight fullscreen WebGL field. An ink ground with ruled
// ledger lines and one long entry line that splits into debit/credit as the story scrolls.
// Driven by the same GSAP ticker as everything else; no separate rAF loop.
import { Renderer, Camera, Transform, Triangle, Program, Mesh, Vec2 } from 'ogl';
import { gsap } from 'gsap';
import { onScroll, scrollState } from './scroll';

const VERT = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime, uScroll, uVel, uAspect;
uniform vec2 uMouse, uRes;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

void main() {
  vec2 uv = vUv;
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);

  // Ink ground
  vec3 col = vec3(0.050, 0.066, 0.061) + vec3(0.012, 0.020, 0.016) * (1.0 - uv.y);

  // Pointer soft light
  vec2 m = (uMouse - 0.5) * vec2(uAspect, 1.0);
  float glow = smoothstep(0.9, 0.0, length(p - m));
  col += vec3(0.035, 0.085, 0.064) * glow * 0.55;

  // Ruled ledger lines, drifting slowly
  float rows = 24.0;
  float ry = uv.y * rows + uTime * 0.03 + uScroll * 3.0;
  float rowLine = smoothstep(0.06, 0.0, abs(fract(ry) - 0.5) * 0.5);
  float band = smoothstep(0.95, 0.15, abs(uv.x - 0.64));
  col += vec3(0.33, 0.45, 0.40) * rowLine * 0.05 * band;

  // Margin rules
  float edge = smoothstep(0.0022, 0.0, abs(abs(p.x) - (uAspect * 0.5 - 0.055)));
  col += vec3(0.62, 0.24, 0.19) * edge * 0.18;

  // The long entry: one line that splits into Dr and Cr as the story scrolls
  float split = mix(0.004, 0.060, smoothstep(0.10, 0.50, uScroll));
  split += sin(uTime * 0.35) * 0.004;
  float phase = uv.x * 4.6 + uTime * 0.26 + uMouse.x * 1.5;
  float yc = 0.50 + 0.09 * sin(phase) + 0.04 * sin(phase * 2.3 - uMouse.y * 2.2) + (uMouse.y - 0.5) * 0.05;
  float d1 = uv.y - (yc + split);
  float d2 = uv.y - (yc - split);

  float w = 0.0032 + 0.0009 * sin(uTime * 0.7);
  float l1 = smoothstep(w, 0.0, abs(d1));
  float l2 = smoothstep(w, 0.0, abs(d2));
  float h1 = smoothstep(0.05, 0.0, abs(d1)) * 0.16;
  float h2 = smoothstep(0.05, 0.0, abs(d2)) * 0.10;

  // Marching dashes along the line
  float dash = 0.45 + 0.55 * smoothstep(0.35, 0.5, abs(fract(uv.x * 3.0 - uTime * 0.055) - 0.5));
  float span = smoothstep(0.0, 0.12, uv.x) * smoothstep(1.0, 0.88, uv.x);

  col += vec3(0.20, 0.55, 0.40) * (l1 * 0.85 + h1) * dash * span;
  col += vec3(0.72, 0.77, 0.73) * (l2 * 0.50 + h2) * dash * span;

  // Posting ticks across the entry line
  float tick = smoothstep(0.012, 0.0, abs(fract(uv.x * 16.0) - 0.5));
  float tickMask = smoothstep(0.03, 0.0, abs(d1)) * tick;
  col += vec3(0.74, 0.82, 0.77) * tickMask * 0.22;

  // Scroll velocity streak
  col += vec3(0.10, 0.22, 0.17) * smoothstep(0.02, 0.0, abs(d1)) * clamp(abs(uVel) * 1.5, 0.0, 0.5);

  // Film grain + vignette
  col += (hash(uv * uRes * 0.7 + fract(uTime) * 17.0) - 0.5) * 0.022;
  col *= 1.0 - 0.38 * smoothstep(0.5, 1.05, length(p));

  gl_FragColor = vec4(col, 1.0);
}`;

export function initGLField(): () => void {
  const host = document.getElementById('gl');
  if (!host) return () => {};

  const renderer = new Renderer({
    alpha: false,
    antialias: false,
    dpr: Math.min(window.devicePixelRatio || 1, 1.6),
    powerPreference: 'low-power',
  });
  const gl = renderer.gl;
  gl.canvas.classList.add('gl-canvas');
  gl.canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(gl.canvas);

  const camera = new Camera(gl);
  const scene = new Transform();
  const geometry = new Triangle(gl);
  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uVel: { value: 0 },
    uAspect: { value: 1 },
    uMouse: { value: new Vec2(0.5, 0.5) },
    uRes: { value: new Vec2(1, 1) },
  };
  const program = new Program(gl, { vertex: VERT, fragment: FRAG, uniforms, depthTest: false, depthWrite: false });
  const mesh = new Mesh(gl, { geometry, program });
  mesh.setParent(scene);

  let dirty = true;
  let vw = 1;
  let vh = 1;
  function resize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    renderer.setSize(vw, vh);
    uniforms.uRes.value.set(vw, vh);
    uniforms.uAspect.value = vw / Math.max(1, vh);
    dirty = true;
  }
  resize();
  addEventListener('resize', resize);

  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  const onPointer = (e: PointerEvent) => {
    mouse.tx = e.clientX / vw;
    mouse.ty = 1 - e.clientY / vh;
    dirty = true;
  };
  addEventListener('pointermove', onPointer, { passive: true });

  let vel = 0;
  const off = onScroll((s) => { vel = s.velocity; dirty = true; });

  let elapsed = 0;
  function render(_time: number, deltaMs: number) {
    if (document.hidden) { dirty = true; return; }
    const dt = Math.min(deltaMs, 64) / 1000;
    const dx = mouse.tx - mouse.x;
    const dy = mouse.ty - mouse.y;
    const targetVel = Math.max(-250, Math.min(250, vel));
    const dv = targetVel - uniforms.uVel.value;
    // Render only while something is actually changing; at rest the field is a still frame.
    const moving = dirty || Math.abs(dx) > 0.0004 || Math.abs(dy) > 0.0004 || Math.abs(dv) > 0.5;
    if (!moving) return;
    dirty = false;
    elapsed += dt;
    mouse.x += dx * 0.12;
    mouse.y += dy * 0.12;
    uniforms.uTime.value = elapsed;
    uniforms.uMouse.value.set(mouse.x, mouse.y);
    uniforms.uScroll.value = scrollState().progress;
    uniforms.uVel.value += dv * 0.14;
    if (Math.abs(vel) < 2 && Math.abs(uniforms.uVel.value) < 0.5) uniforms.uVel.value = 0;
    renderer.render({ scene, camera });
  }

  document.documentElement.classList.add('gl-on');
  gsap.ticker.add(render);
  // First frame immediately so the hero never flashes flat.
  uniforms.uAspect.value = vw / Math.max(1, vh);
  uniforms.uRes.value.set(vw, vh);
  renderer.render({ scene, camera });
  dirty = false;

  return () => {
    off();
    gsap.ticker.remove(render);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', onPointer);
    document.documentElement.classList.remove('gl-on');
    geometry.remove();
    program.remove();
    renderer.gl.canvas.remove();
  };
}
