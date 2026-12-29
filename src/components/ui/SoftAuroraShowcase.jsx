import React, { useEffect, useRef } from 'react';


const vertexShaderSource = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShaderSource = `
  precision highp float;
  uniform vec2 u_resolution;
  uniform float u_time;

  void main() {
    vec2 p = gl_FragCoord.xy / u_resolution.xy;
    p.x *= u_resolution.x / u_resolution.y;

    float t = u_time * 0.15;
    
    // Smooth sweeping waves based on sin/cos combinations
    float wave1 = sin(p.x * 2.0 + t) * 0.5 + 0.5;
    float wave2 = sin(p.y * 3.0 - t * 1.5 + wave1) * 0.5 + 0.5;
    float wave3 = sin((p.x + p.y) * 2.0 + t + wave2 * 2.0) * 0.5 + 0.5;
    
    // Soft Aurora Palette (blues and violet over near-black)
    vec3 bg = vec3(0.01, 0.02, 0.04);
    vec3 auroraMain = vec3(0.30, 0.64, 1.0);
    vec3 auroraSec = vec3(0.0, 0.44, 0.92);
    vec3 auroraAccent = vec3(0.48, 0.40, 1.0);
    
    vec3 currentLayer = mix(auroraMain, auroraSec, wave1);
    currentLayer = mix(currentLayer, auroraAccent, wave2);
    
    // Mask out the aurora to just be glowing bands
    float mask = smoothstep(0.4, 0.6, wave3);
    mask *= sin(p.y * 3.14) * 1.2; // fade edges
    mask = clamp(mask, 0.0, 1.0);
    
    vec3 finalColor = mix(bg, currentLayer, mask * 0.55); // held back, so text stays readable on top
    
    // Add additive ambient light
    finalColor += auroraMain * smoothstep(0.7, 1.0, wave2) * 0.2;
    
    // A little grain, or gradients this dark show as bands.
    finalColor += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0;

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

/* Runs `draw(dt, now)` while the canvas is on screen. Keeps it sharp on dense
   displays, follows its box, and paints one still frame for anyone who has
   asked for less motion. `dt` is 1 at 60fps, so speed is the same at 120. */
function animate(canvas, resize, draw) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let seen = false;
    const tick = (now) => {
        const dt = last ? Math.min(3, (now - last) / 16.67) : 1;
        last = now;
        draw(dt, now);
        frame = seen && !calm.matches ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
        cancelAnimationFrame(frame);
        last = 0;
        frame = requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(() => {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        resize(w, h, ratio);
        wake();
    });
    const sight = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        if (seen) wake();
    });
    size.observe(canvas);
    sight.observe(canvas);
    calm.addEventListener('change', wake);
    return () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        sight.disconnect();
        calm.removeEventListener('change', wake);
    };
}

export default function SoftAuroraShowcase() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas.getContext('webgl');
        if (!gl) return;

        const compileShader = (type, source) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            return shader;
        };

        const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
        const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        gl.useProgram(program);

        const vertices = new Float32Array([
            -1.0, -1.0,
             1.0, -1.0,
            -1.0,  1.0,
            -1.0,  1.0,
             1.0, -1.0,
             1.0,  1.0
        ]);

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

        const positionLocation = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        const uTimeLocation = gl.getUniformLocation(program, "u_time");
        const uResolutionLocation = gl.getUniformLocation(program, "u_resolution");

        const stop = animate(canvas, () => {
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.uniform2f(uResolutionLocation, canvas.width, canvas.height);
        }, (_, now) => {
            gl.uniform1f(uTimeLocation, now / 1000);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
        });

        return () => {
            stop();
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, []);

    return (
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#0a0a0a]">
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
    );
}
