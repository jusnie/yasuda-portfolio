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

float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(0.0001, dot(ba, ba)), 0.0, 1.0);
  return length(pa - ba * h) - r;
}

// Exact 2D triangle SDF (Inigo Quilez)
float sdTriangle(vec2 p, vec2 p0, vec2 p1, vec2 p2) {
  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2;
  vec2 v0 = p - p0, v1 = p - p1, v2 = p - p2;
  vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
  vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
  vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(
    vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
    vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
    vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}

void main() {
  if (u_p <= 0.001) {
    gl_FragColor = vec4(0.0);
    return;
  }

  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 p = vec2((v_uv.x - 0.5) * aspect, v_uv.y - 0.5);
  float rightX = aspect * 0.5;

  // 4-Beat Sync with AnimeHand3D:
  // 0.00 -> 0.22 : small watery liquid triangle appears on the right edge
  // 0.22 -> 0.62 : holds rippling on the right edge while the 3D hand reaches & curls fingers onto it
  // 0.62 -> 1.00 : gets pulled smoothly left across the entire screen by the 3D hand
  float peek = smoothstep(0.0, 0.22, u_p);
  float grip = smoothstep(0.46, 0.62, u_p);
  float gripTug = smoothstep(0.48, 0.62, u_p) * (1.0 - smoothstep(0.62, 0.72, u_p));
  float flood = smoothstep(0.62, 1.0, u_p);
  float floodEase = pow(flood, 1.35);

  // Living watery surface ripples along the angled triangle edges
  float rippleScale = mix(0.42, 1.0, flood) * (1.0 - smoothstep(0.88, 1.0, u_p));
  float waveAmp = (0.011 + 0.022 * sin(flood * 3.14159)) * rippleScale;
  float waveX =
    sin(p.y * 11.0 - u_time * 4.5) * waveAmp +
    sin(p.y * 20.0 + u_time * 3.3) * (waveAmp * 0.4);
  float waveY = cos(p.x * 10.0 - u_time * 3.8) * (waveAmp * 0.45);
  vec2 wp = p + vec2(waveX, waveY);

  // Small-to-big watery triangle pointing left from the right bezel (base flush at rightX)
  float triW = mix(0.0, 0.085, peek) + gripTug * 0.018 + floodEase * (aspect * 1.48 + 0.78);
  float triH = mix(0.0, 0.088, peek) + floodEase * (1.6 + aspect * 0.55);
  float baseX = rightX + 0.03;

  vec2 vTip = vec2(baseX - triW, 0.0);
  vec2 vTop = vec2(baseX, triH);
  vec2 vBot = vec2(baseX, -triH);

  // Soft liquid corner rounding so the triangle tip feels fluid and watery
  float cornerR = mix(0.018, 0.085, floodEase) * peek;
  float dTri = sdTriangle(wp, vTip, vTop, vBot) - cornerR;

  // Two tiny sticky liquid beads hugging the triangle's bezel base for surface tension
  float beadR = mix(0.0, 0.018, peek) + floodEase * 0.25;
  float dB1 = sdCircle(wp, vec2(rightX + 0.012, triH * 0.65 + sin(u_time * 2.5) * 0.008), beadR);
  float dB2 = sdCircle(wp, vec2(rightX + 0.012, -triH * 0.65 + cos(u_time * 2.2) * 0.008), beadR);

  float k = mix(0.028, 0.12, floodEase);
  float d = smin(dTri, dB1, k);
  d = smin(d, dB2, k);

  // Watery meniscus connection: matches exact AnimeHand3D handScale on mobile, tablet, and desktop
  // so surface tension smoothly bridges & hugs all 4 curled fingers with zero air gaps!
  if (grip > 0.01) {
    float handScale = clamp(2.5987 * aspect * 0.28, 0.58, 1.05);
    float tipEdgeX = baseX - triW - cornerR;
    float spanY = 0.062 * handScale * grip;
    float rBridge = 0.024 * handScale * grip;
    float dBridge = sdCapsule(
      wp,
      vec2(tipEdgeX - 0.01 * handScale, -spanY),
      vec2(tipEdgeX - 0.01 * handScale,  spanY),
      rBridge
    );
    d = smin(d, dBridge, 0.055 * grip);
  }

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
      const proxy = { p: Math.max(progress, 0.22) };
      gsap.to(proxy, {
        p: 1,
        duration: 0.95,
        ease: "power2.inOut",
        onUpdate: () => {
          setProgress(proxy.p);
          window.__setAnimeHand?.(proxy.p);
        },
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
