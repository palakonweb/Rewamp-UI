"use client";
import React, { useEffect, useRef } from "react";

export interface MarbledFluidOrbProps {
  className?: string;
  /** Diameter in px. */
  size?: number;
  /** How fast the marble flows. */
  speed?: number;
}

/**
 * A ball of marbled silk, drawn by one fragment shader on a flat square.
 *
 * There is no sphere mesh and no 3D library: each pixel works out where it
 * would be on a ball, which also gives the edge exact anti-aliasing at any
 * size. Drag to spin it; hovering stirs the marble a little faster.
 */

const VERTEX = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT = `
precision highp float;
uniform float uSize;
uniform float uTime;
uniform mat3 uSpin;

void main() {
  vec2 uv = (gl_FragCoord.xy / uSize) * 2.0 - 1.0;
  float r = length(uv);
  float edge = clamp((1.0 - r) * uSize * 0.5, 0.0, 1.0);
  if (edge <= 0.0) { gl_FragColor = vec4(0.0); return; }

  // Where this pixel sits on the ball, and then on the turning marble.
  vec3 n = vec3(uv, sqrt(max(0.0, 1.0 - r * r)));
  vec3 p = uSpin * n;
  float t = uTime;

  // Two rounds of bending space, so straight bands fold like poured paint.
  vec3 q = p + 0.42 * sin(p.yzx * 2.0 + vec3(t * 0.50, 1.7 - t * 0.42, 4.0 + t * 0.36));
  q += 0.24 * sin(q.zxy * 3.2 + vec3(2.1 - t * 0.44, t * 0.52, 5.2 + t * 0.30));

  float fold = sin(q.x * 2.1 + q.y * 1.4 + 1.3 * sin(q.z * 1.6 + t * 0.25));
  float cross_ = sin(q.y * 2.4 - q.z * 1.7 + t * 0.30);
  float drift = sin(q.z * 2.2 + q.x * 1.2 - t * 0.35);

  vec3 milk = vec3(1.00, 0.97, 0.95);
  vec3 peach = vec3(1.00, 0.69, 0.50);
  vec3 rose = vec3(1.00, 0.36, 0.53);
  vec3 coral = vec3(0.98, 0.15, 0.33);
  vec3 violet = vec3(0.60, 0.27, 0.90);

  vec3 c = mix(milk, peach, smoothstep(-0.85, -0.15, fold));
  c = mix(c, rose, smoothstep(-0.25, 0.45, fold));
  c = mix(c, coral, smoothstep(0.35, 0.95, fold) * 0.9);
  c = mix(c, violet, smoothstep(0.35, 1.0, cross_) * 0.85);
  c = mix(c, milk, smoothstep(0.55, 1.00, drift) * 0.72);
  // A thin pale vein along the crease of each fold.
  c = mix(c, milk, pow(1.0 - abs(cross_), 7.0) * 0.55);

  // Lit from the upper left. The shaded side deepens in its own colour
  // rather than going grey, which is what makes it look lit from within.
  vec3 light = normalize(vec3(-0.45, 0.70, 0.75));
  float wrap = clamp((dot(n, light) + 0.45) / 1.45, 0.0, 1.0);
  c = mix(c * c * 0.78, c, smoothstep(0.0, 0.75, wrap));

  float rim = pow(1.0 - n.z, 3.0);
  c = mix(c, mix(rose, milk, 0.55), rim * 0.50);
  float shine = max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0);
  c += vec3(1.0, 0.97, 0.95) * (pow(shine, 14.0) * 0.16 + pow(shine, 90.0) * 0.55);

  gl_FragColor = vec4(min(c, 1.0) * edge, edge);
}
`;

/** Shown before the first frame, and where WebGL is unavailable. */
const STILL =
  "radial-gradient(circle at 32% 26%, #fff6f2 0%, #ffb080 26%, #ff5c87 54%, #fa2654 74%, #9945e6 100%)";

const REST = 0.22; // radians a second, about the vertical axis

/** Turn a column-major mat3 about x, then y, in view space. */
function turn(m: Float32Array, ax: number, ay: number) {
  const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
  // m maps view space to the marble, so it takes the inverse turn on its right.
  for (let i = 0; i < 3; i++) {
    const x = m[i], y = m[i + 3], z = m[i + 6];
    const z1 = sx * y + cx * z;
    m[i + 3] = cx * y - sx * z;
    m[i] = cy * x - sy * z1;
    m[i + 6] = sy * x + cy * z1;
  }
}

export default function MarbledFluidOrb({ className = "", size = 40, speed = 1 }: MarbledFluidOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const speedRef = useRef(speed);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", { alpha: true, antialias: false });
    if (!canvas || !gl) return;

    const shaders = ([[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const).map(([type, source]) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    });
    const program = gl.createProgram()!;
    shaders.forEach((shader) => gl.attachShader(program, shader));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const at = {
      size: gl.getUniformLocation(program, "uSize"),
      time: gl.getUniformLocation(program, "uTime"),
      spin: gl.getUniformLocation(program, "uSpin"),
    };

    const spin = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    turn(spin, 0.35, 0.6);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let time = 4, stir = 1, hovered = false, dragging = false, visible = true;
    let vx = 0, vy = REST, px = 0, py = 0, moved = 0;
    let frame = 0, last = 0;

    const draw = () => {
      const side = Math.max(1, Math.round(size * Math.min(window.devicePixelRatio || 1, 3)));
      if (canvas.width !== side) canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
      gl.uniform1f(at.size, side);
      gl.uniform1f(at.time, time);
      gl.uniformMatrix3fv(at.spin, false, spin);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.style.background = "none";
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stir += ((hovered ? 2.2 : 1) - stir) * Math.min(1, dt * 4);
      time += dt * stir * speedRef.current;
      if (!dragging) {
        const ease = Math.min(1, dt * 2.2);
        vx += (0 - vx) * ease;
        vy += (REST - vy) * ease;
        turn(spin, vx * dt, vy * dt);
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (visible && !still.matches) frame = requestAnimationFrame(tick);
      else draw();
    };

    const down = (e: PointerEvent) => {
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      px = e.clientX; py = e.clientY; moved = e.timeStamp;
      vx = vy = 0;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      // Rolling it: a drag across the radius turns it one radian.
      const ay = (e.clientX - px) / (size / 2), ax = (e.clientY - py) / (size / 2);
      const dt = Math.max(0.008, (e.timeStamp - moved) / 1000);
      px = e.clientX; py = e.clientY; moved = e.timeStamp;
      turn(spin, ax, ay);
      vx = Math.max(-12, Math.min(12, ax / dt));
      vy = Math.max(-12, Math.min(12, ay / dt));
      if (still.matches) draw();
    };
    const up = (e: PointerEvent) => {
      if (dragging && e.timeStamp - moved > 90) { vx = 0; vy = REST; } // held still, so not a throw
      dragging = false;
    };
    const enter = () => { hovered = true; };
    const leave = () => { hovered = false; };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("pointerenter", enter);
    canvas.addEventListener("pointerleave", leave);
    still.addEventListener("change", run);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); });
    seen.observe(canvas);
    run();

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      still.removeEventListener("change", run);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerenter", enter);
      canvas.removeEventListener("pointerleave", leave);
      shaders.forEach((shader) => gl.deleteShader(shader));
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [size]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block shrink-0 cursor-grab touch-none rounded-full active:cursor-grabbing ${className}`}
      style={{ width: size, height: size, background: STILL }}
    />
  );
}
