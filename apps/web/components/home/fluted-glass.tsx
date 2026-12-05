"use client";

import { useEffect, useRef } from "react";
import styles from "./landing.module.css";

// Procedural fluted glass: no remote images, lookup textures, or shader libraries.
// Visual reference inspected in Hoplite's WebGL canvas; this renderer is original.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
uniform vec2 resolution;
uniform float time;

vec3 field(vec2 p) {
  float wave = sin(p.x * 5.0 + time * 0.16) * 0.035;
  float edge = 1.04 - p.x * 0.72 + wave;
  float y = p.y - edge;
  float amber = smoothstep(-0.15, 0.03, y) * (1.0 - smoothstep(0.10, 0.27, y));
  float blue = smoothstep(0.07, 0.24, y) * (1.0 - smoothstep(0.50, 0.78, y));
  vec3 ground = vec3(0.949, 0.949, 0.941);
  vec3 warm = mix(vec3(1.0, 0.70, 0.23), vec3(1.0, 0.25, 0.11), smoothstep(0.15, 1.0, p.x));
  vec3 color = mix(ground, warm, amber * 0.92);
  return mix(color, vec3(0.16, 0.24, 0.98), blue * 0.92);
}

void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y);
  vec2 pixel = p * resolution;
  float pitch = mix(38.0, 62.0, smoothstep(400.0, 1400.0, resolution.x));
  float across = (pixel.x + pixel.y * 0.268) / pitch;
  float flute = fract(across);
  float lens = sin(flute * 3.14159265);
  float displacement = (lens - 0.5) * 0.042;
  vec2 drift = vec2(sin(time * 0.13), cos(time * 0.10)) * 0.012;
  vec2 refracted = p + drift + vec2(displacement, displacement * 0.5);
  vec3 color = field(refracted);
  float aa = 1.3 / pitch;
  float rim = 1.0 - smoothstep(0.0, aa, flute);
  float shade = smoothstep(0.91, 1.0, flute) * 0.055;
  float strength = smoothstep(0.24, 0.76, p.y + p.x * 0.28);
  color = mix(color, color * (0.96 + lens * 0.04) - shade, strength);
  color = mix(color, vec3(1.0), rim * strength * 0.78);
  float grain = fract(sin(dot(pixel, vec2(41.23, 67.89))) * 43758.54);
  color += (grain - 0.5) / 255.0;
  gl_FragColor = vec4(color, 1.0);
}`;

export function FlutedGlass() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let shaders: WebGLShader[] = [];
    let frame = 0;
    let visible = false;
    let lost = false;
    let last = 0;
    let clock = 0;
    let previous = 0;
    let res: WebGLUniformLocation | null = null;
    let time: WebGLUniformLocation | null = null;

    const dispose = () => {
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      shaders.forEach((shader) => gl.deleteShader(shader));
      shaders = [];
    };
    const initialize = () => {
      dispose();
      program = gl.createProgram();
      if (!program) return false;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const shader = gl.createShader(type);
        if (!shader) return false;
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return false;
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
      gl.useProgram(program);
      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const position = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      res = gl.getUniformLocation(program, "resolution");
      time = gl.getUniformLocation(program, "time");
      return true;
    };
    const draw = (now: number) => {
      frame = 0;
      if (lost || !visible || document.hidden) return;
      if (!reduced.matches) frame = requestAnimationFrame(draw);
      if (!reduced.matches && now - last < 1000 / 30) return;
      if (!reduced.matches && previous)
        clock += Math.min((now - previous) / 1000, 0.1);
      previous = last = now;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.min(1800, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(
        1,
        Math.round(
          (width * canvas.clientHeight) / Math.max(canvas.clientWidth, 1),
        ),
      );
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(res, width, height);
      gl.uniform1f(time, reduced.matches ? 0 : clock);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.dataset.ready = "true";
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      frame = requestAnimationFrame(draw);
    };
    const contextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      delete canvas.dataset.ready;
      cancelAnimationFrame(frame);
    };
    const contextRestored = () => {
      lost = !initialize();
      if (!lost) restart();
    };
    if (!initialize()) {
      dispose();
      return;
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      restart();
    });
    const resize = new ResizeObserver(restart);
    intersection.observe(canvas);
    resize.observe(canvas);
    reduced.addEventListener("change", restart);
    document.addEventListener("visibilitychange", restart);
    canvas.addEventListener("webglcontextlost", contextLost);
    canvas.addEventListener("webglcontextrestored", contextRestored);
    return () => {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      reduced.removeEventListener("change", restart);
      document.removeEventListener("visibilitychange", restart);
      canvas.removeEventListener("webglcontextlost", contextLost);
      canvas.removeEventListener("webglcontextrestored", contextRestored);
      dispose();
    };
  }, []);

  return <canvas ref={ref} className={styles.glassCanvas} aria-hidden="true" />;
}
