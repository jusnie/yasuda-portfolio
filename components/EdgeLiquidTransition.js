"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Pure GPU SDF metaball watery liquid pulling out of the right edge -> flooding full-screen in #f7f5ef
const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_p;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdCircle(vec2 p, vec2 c, float r) {
  return length(p - c) - r;
}

void main() {
  if (u_p <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 p = vec2((v_uv.x - 0.5) * aspect, v_uv.y - 0.5);
  float rightX = aspect * 0.5;

  // Phase 1 (0..0.42): tiny localized watery droplet bulge (~55px) on the right edge
  // Phase 2 (0.42..1.0): expands smoothly from small -> big with living water ripples to fill the screen
  float peek = smoothstep(0.0, 0.42, u_p);
  float flood = smoothstep(0.40, 1.0, u_p);
  float floodEase = pow(flood, 1.9);

  // Living water surface ripples along the liquid front (scale with size, fade out at 100%)
  float rippleScale = mix(0.35, 1.0, flood) * (1.0 - smoothstep(0.86, 1.0, u_p));
  float waveAmp = (0.012 + 0.022 * sin(u_p * 3.14159)) * rippleScale;
  float wave =
    sin(p.y * 10.0 - u_time * 4.4) * waveAmp +
    sin(p.y * 19.0 + u_time * 3.2) * (waveAmp * 0.42);

  // Small watery droplet anchored flush to the center-right edge, swelling from tiny -> huge
  float bulgeR = mix(0.0, 0.058, peek) + floodEase * (aspect * 1.28 + 0.65);
  float bulgeX = rightX + mix(0.028, 0.014, peek) - floodEase * (aspect * 0.18);
  float dMain = sdCircle(p + vec2(wave, 0.0), vec2(bulgeX, 0.0), bulgeR);

  // Two tiny sticky micro-beads hugging the right bezel for watery surface tension
  float beadY1 = 0.048 + sin(u_time * 2.6) * 0.012 + floodEase * 0.28;
  float beadY2 = -0.048 + cos(u_time * 2.3) * 0.012 - floodEase * 0.28;
  float beadR = mix(0.0, 0.024, peek) + floodEase * 0.42;
  float dB1 = sdCircle(p + vec2(wave * 0.7, 0.0), vec2(rightX + 0.015 - floodEase * 0.12, beadY1), beadR);
  float dB2 = sdCircle(p + vec2(wave * 0.7, 0.0), vec2(rightX + 0.015 - floodEase * 0.12, beadY2), beadR * 0.92);

  float k = mix(0.036, 0.14, floodEase);
  float d = smin(dMain, dB1, k);
  d = smin(d, dB2, k);

  // Anti-aliased crisp 2D flat liquid edge in exact #f7f5ef (paper white)
  float aa = 1.6 / max(1.0, u_res.y);
  float alpha = 1.0 - smoothstep(-aa, aa, d);

  // Subtle wet specular rim right near the leading liquid contour
  float rim = smoothstep(0.022, 0.0, abs(d)) * (1.0 - smoothstep(0.85, 1.0, u_p)) * 0.22;
  vec3 col = mix(vec3(0.9686, 0.9608, 0.9373), vec3(1.0), rim);

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

export default function EdgeLiquidTransition() {
  const canvasRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) return;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, "u_res");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uP = gl.getUniformLocation(prog, "u_p");

    let width = 1;
    let height = 1;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.round(window.innerWidth * dpr));
      height = Math.max(1, Math.round(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();
    window.addEventListener("resize", resize);

    let progress = 0;
    let raf = 0;
    let alive = true;
    let committing = false;
    const startTime = performance.now();

    const draw = (now) => {
      raf = 0;
      if (!alive) return;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uRes, width, height);
      gl.uniform1f(uTime, (now - startTime) / 1000);
      gl.uniform1f(uP, progress);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Only keep RAF running while the liquid is visibly active (0% GPU when idle!)
      if (progress > 0.001) {
        raf = requestAnimationFrame(draw);
      }
    };

    const setProgress = (p) => {
      progress = Math.max(0, Math.min(1, p));
      canvas.style.pointerEvents = progress > 0.12 ? "auto" : "none";
      if (!raf && alive) {
        raf = requestAnimationFrame(draw);
      }
    };

    const commit = () => {
      if (committing) return;
      committing = true;
      const proxy = { p: Math.max(progress, 0.35) };
      gsap.to(proxy, {
        p: 1,
        duration: 0.62,
        ease: "expo.inOut",
        onUpdate: () => setProgress(proxy.p),
        onComplete: () => router.push("/projects"),
      });
    };

    window.__setEdgeLiquid = setProgress;
    window.__commitEdgeLiquid = commit;

    const onClick = (e) => {
      // Clicking the peeking white liquid bump on the right edge commits the transition
      if (progress > 0.12 && e.clientX > window.innerWidth * 0.72) {
        commit();
      }
    };
    canvas.addEventListener("click", onClick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("click", onClick);
      delete window.__setEdgeLiquid;
      delete window.__commitEdgeLiquid;
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [router]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 60,
        pointerEvents: "none",
        cursor: "pointer",
      }}
    />
  );
}
