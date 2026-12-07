"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Full-screen GPU WebGL GLSL liquid intro for Yasuda.Dev.
 * White stage -> staggered letter-by-letter "Yasuda.Dev" -> water/SDF metaball
 * melt into a flat 2D #121317 liquid circle -> 360° spin & bounce -> lands and
 * expands full-screen into the exact portfolio background (#121317), then
 * dispatches "yasuda:intro-done" so the 3D lanyard ID card drops right after.
 */
export default function LiquidIntro() {
  const canvasRef = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const finishNow = () => {
      window.__yasudaIntroDone = true;
      window.dispatchEvent(new Event("yasuda:intro-done"));
      document.documentElement.style.overflow = "";
      setDone(true);
    };

    // Skip intro when returning from /projects or when reduced motion is preferred
    const skipIntro = sessionStorage.getItem("yasuda:skip-intro") === "1";
    if (skipIntro) {
      sessionStorage.removeItem("yasuda:skip-intro");
      finishNow();
      return;
    }

    // Respect reduced-motion preference
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishNow();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      finishNow();
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      finishNow();
      return;
    }

    // Lock scroll during the intro
    document.documentElement.style.overflow = "hidden";

    // High-DPI offscreen canvas for animated letter-by-letter "Yasuda.Dev"
    const textCanvas = document.createElement("canvas");
    const tctx = textCanvas.getContext("2d");
    const TW = 1200;
    const TH = 360;
    textCanvas.width = TW;
    textCanvas.height = TH;

    const resolvedFamily =
      getComputedStyle(document.body).fontFamily ||
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const FONT = `900 132px ${resolvedFamily}`;
    tctx.font = FONT;
    const chars = "Yasuda.Dev".split("");
    const widths = chars.map((ch) => tctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0);
    const baseStartX = (TW - totalW) * 0.5;
    const charCenters = [];
    let cursorX = baseStartX;
    for (let i = 0; i < chars.length; i++) {
      charCenters.push(cursorX + widths[i] * 0.5);
      cursorX += widths[i];
    }

    const easeOutBack = (x) => {
      const c1 = 2.1;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    };

    const textTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, textTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let lastTexComplete = false;
    function paintWordmark(t) {
      if (t > 1.12 && lastTexComplete) return;
      lastTexComplete = t > 1.12;

      tctx.clearRect(0, 0, TW, TH);
      tctx.font = FONT;
      tctx.textBaseline = "middle";
      tctx.textAlign = "center";

      const cy = TH * 0.54;
      const baseLineY = cy + 62;
      const trackP = 1 - Math.pow(2, -10 * Math.max(0, Math.min(1, t / 0.95)));
      const spread = (1 - trackP) * 0.14;

      for (let i = 0; i < chars.length; i++) {
        const isDot = chars[i] === ".";
        const delay = isDot ? 0.56 : 0.06 + i * 0.045;
        const dur = isDot ? 0.36 : 0.56;
        const raw = Math.max(0, Math.min(1, (t - delay) / dur));
        if (raw <= 0) continue;

        const cx = TW * 0.5 + (charCenters[i] - TW * 0.5) * (1 + spread);

        tctx.save();
        tctx.beginPath();
        tctx.rect(0, 0, TW, baseLineY);
        tctx.clip();

        if (isDot) {
          const pop = easeOutBack(raw);
          const dy = (1 - Math.min(1, raw * 1.4)) * -95;
          tctx.translate(cx, cy + dy);
          tctx.scale(pop, pop);
          tctx.globalAlpha = Math.min(1, raw * 3);
          tctx.fillStyle = "#e5484d";
          tctx.fillText(".", 0, 0);
        } else {
          const p = raw === 1 ? 1 : 1 - Math.pow(2, -10 * raw);
          const yOff = (1 - p) * 118;
          const rot = (1 - p) * (i % 2 === 0 ? -0.08 : 0.08);
          const sy = 1 + (1 - p) * 0.22;
          tctx.translate(cx, cy + yOff);
          tctx.rotate(rot);
          tctx.scale(1, sy);
          tctx.globalAlpha = Math.min(1, raw * 2.6);
          tctx.fillStyle = "#121317";
          tctx.fillText(chars[i], 0, 0);
        }
        tctx.restore();
      }

      gl.bindTexture(gl.TEXTURE_2D, textTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, textCanvas);
    }

    paintWordmark(0);

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    // Matches portfolio --bg (#121317) and --accent (#e5484d) for a 100% seamless handoff
    const fsSrc = `
      precision highp float;
      varying vec2 vUv;

      uniform vec2 uRes;
      uniform float uTime;
      uniform sampler2D uTextTex;

      uniform float uTextReveal;
      uniform float uMelt;
      uniform float uOrbRadius;
      uniform vec2  uOrbPos;
      uniform vec2  uOrbScale;
      uniform float uOrbRot;
      uniform float uWobble;
      uniform float uRipple1;
      uniform float uRipple2;
      uniform float uBgAlpha;

      float smin(float a, float b, float k) {
        float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
        return mix(b, a, h) - k * h * (1.0 - h);
      }

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      void main() {
        float aspect = uRes.x / uRes.y;
        vec2 p = (vUv - 0.5) * 2.0;
        p.x *= aspect;

        float fit = min(1.0, aspect * 0.88);
        vec2 q = p / fit;

        vec3 col = vec3(1.0);
        vec3 ink = vec3(0.0706, 0.0745, 0.0902);      // #121317 (exact portfolio --bg)
        vec3 crimson = vec3(0.898, 0.282, 0.302);     // #e5484d (exact portfolio --accent)

        if (uMelt < 0.99 && uTextReveal > 0.001) {
          float pull = uMelt * uMelt;
          vec2 tp = q;
          float n1 = noise(tp * 5.5 + vec2(uTime * 3.2, -uTime * 2.4)) - 0.5;
          float n2 = noise(tp * 9.0 - vec2(uTime * 2.6, uTime * 3.8)) - 0.5;
          tp += vec2(n1, n2) * 0.18 * sin(uMelt * 3.14159);
          tp *= mix(1.0, 3.2, pull);

          vec2 tuv = vec2(tp.x / 1.48 + 0.5, tp.y / 0.444 + 0.5);
          if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
            vec4 tex = texture2D(uTextTex, tuv);
            float tAlpha = tex.a * uTextReveal * (1.0 - smoothstep(0.45, 0.92, uMelt));
            col = mix(col, tex.rgb, tAlpha);
          }
        }

        vec2 c = (q - uOrbPos);
        vec2 cs = vec2(c.x / uOrbScale.x, c.y / uOrbScale.y);
        float ca = cos(uOrbRot), sa = sin(uOrbRot);
        vec2 cr = mat2(ca, -sa, sa, ca) * cs;

        float ang = atan(cr.y, cr.x);
        float edgeWave =
          (sin(ang * 3.0 + uTime * 7.5) * 0.011 +
           cos(ang * 5.0 - uTime * 9.2) * 0.006 +
           sin(ang * 2.0 + uTime * 5.0) * 0.009) * uWobble;

        float d = length(cr) - (uOrbRadius + edgeWave);

        float dropPhase = sin(clamp((uMelt - 0.12) / 0.88, 0.0, 1.0) * 3.14159);
        if (dropPhase > 0.001) {
          float pullIn = smoothstep(0.15, 0.98, uMelt);
          for (int i = 0; i < 6; i++) {
            float fi = float(i);
            float side = (fi - 2.5) * 0.24;
            vec2 startPos = vec2(side, sin(fi * 2.3) * 0.09);
            vec2 dp = mix(startPos, uOrbPos, pullIn * pullIn);
            float dr = 0.048 * dropPhase * (1.0 - pullIn * 0.55);
            float dd = length(q - dp) - dr;
            d = smin(d, dd, 0.085);
          }
        }

        if (uWobble > 0.01 && uOrbRadius > 0.05) {
          vec2 l1 = vec2(cos(uOrbRot) * 0.075, sin(uOrbRot) * 0.075);
          vec2 l2 = vec2(-cos(uOrbRot) * 0.068, -sin(uOrbRot) * 0.068);
          float dL1 = length(cs - l1) - (uOrbRadius * 0.44 * uWobble);
          float dL2 = length(cs - l2) - (uOrbRadius * 0.38 * uWobble);
          d = smin(d, dL1, 0.06);
          d = smin(d, dL2, 0.06);
        }

        float aa = 2.0 / min(uRes.x, uRes.y);
        float orbMask = 1.0 - smoothstep(-aa, aa, d);
        col = mix(col, ink, orbMask);

        if (uRipple1 > 0.001 && uRipple1 < 0.999) {
          float rr = mix(0.16, 1.15, uRipple1);
          float ring = 1.0 - smoothstep(0.0, 0.010, abs(length(q) - rr));
          col = mix(col, ink, ring * (1.0 - uRipple1) * 0.75 * (1.0 - orbMask));
        }
        if (uRipple2 > 0.001 && uRipple2 < 0.999) {
          float rr = mix(0.16, 1.45, uRipple2);
          float ring = 1.0 - smoothstep(0.0, 0.007, abs(length(q) - rr));
          col = mix(col, crimson, ring * (1.0 - uRipple2) * 0.65 * (1.0 - orbMask));
        }

        gl_FragColor = vec4(col * uBgAlpha, uBgAlpha);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }

    const progGL = gl.createProgram();
    gl.attachShader(progGL, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(progGL, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(progGL);
    gl.useProgram(progGL);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(progGL, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = {
      res: gl.getUniformLocation(progGL, "uRes"),
      time: gl.getUniformLocation(progGL, "uTime"),
      textReveal: gl.getUniformLocation(progGL, "uTextReveal"),
      melt: gl.getUniformLocation(progGL, "uMelt"),
      orbRadius: gl.getUniformLocation(progGL, "uOrbRadius"),
      orbPos: gl.getUniformLocation(progGL, "uOrbPos"),
      orbScale: gl.getUniformLocation(progGL, "uOrbScale"),
      orbRot: gl.getUniformLocation(progGL, "uOrbRot"),
      wobble: gl.getUniformLocation(progGL, "uWobble"),
      ripple1: gl.getUniformLocation(progGL, "uRipple1"),
      ripple2: gl.getUniformLocation(progGL, "uRipple2"),
      bgAlpha: gl.getUniformLocation(progGL, "uBgAlpha"),
    };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const p01 = (t, a, b) => clamp01((t - a) / (b - a));
    const lerp = (a, b, p) => a + (b - a) * p;
    const easeOutExpo = (x) => (x === 1 ? 1 : 1 - Math.pow(2, -10 * x));
    const easeInOutExpo = (x) =>
      x === 0 ? 0 : x === 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2;
    const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const easeOutQuad = (x) => 1 - (1 - x) * (1 - x);
    const easeInCubic = (x) => x * x * x;

    let rafId = null;
    let firedReveal = false;
    const startTime = performance.now();

    function tick(now) {
      const t = (now - startTime) / 1000;

      paintWordmark(t);
      const melt = easeInOutCubic(p01(t, 1.2, 2.1));
      let orbRadius = easeOutExpo(p01(t, 1.45, 2.12)) * 0.165;

      let oy = 0;
      let rot = 0;
      let sx = 1;
      let sy = 1;
      let wobble = easeOutQuad(p01(t, 1.5, 2.1));

      if (t >= 2.14 && t < 2.28) {
        const p = easeInOutCubic(p01(t, 2.14, 2.28));
        oy = lerp(0, -0.045, p);
        sx = lerp(1, 1.18, p);
        sy = lerp(1, 0.82, p);
      } else if (t >= 2.28 && t < 2.8) {
        const p = easeOutQuad(p01(t, 2.28, 2.8));
        oy = lerp(-0.045, 0.58, p);
        rot = lerp(0, Math.PI * 2, easeInOutCubic(p01(t, 2.28, 2.8)));
        const st = Math.sin(p * Math.PI);
        sx = 1 - 0.14 * st;
        sy = 1 + 0.16 * st;
      } else if (t >= 2.8 && t < 3.16) {
        const p = easeInCubic(p01(t, 2.8, 3.16));
        oy = lerp(0.58, 0, p);
        rot = lerp(Math.PI * 2, Math.PI * 3, p);
        sx = lerp(1, 0.88, p);
        sy = lerp(1, 1.15, p);
      } else if (t >= 3.16 && t < 3.28) {
        const sq = easeOutQuad(p01(t, 3.16, 3.28));
        oy = lerp(0, -0.035, sq);
        rot = Math.PI * 3;
        sx = lerp(0.88, 1.32, sq);
        sy = lerp(1.15, 0.72, sq);
      } else if (t >= 3.28) {
        const exp = easeInOutExpo(p01(t, 3.28, 4.0));
        oy = lerp(-0.035, 0, Math.min(1, exp * 4));
        rot = Math.PI * 3;
        sx = lerp(1.32, 1.0, Math.min(1, exp * 4));
        sy = lerp(0.72, 1.0, Math.min(1, exp * 4));
        orbRadius = lerp(0.165, 3.2, exp);
        wobble = 1.0 - clamp01(exp * 2.5);
      }

      const ripple1 = easeOutExpo(p01(t, 3.16, 3.84));
      const ripple2 = easeOutExpo(p01(t, 3.24, 4.0));

      // The exact moment #121317 fills the viewport (3.95s): trigger the 3D ID card drop!
      if (!firedReveal && t >= 3.95) {
        firedReveal = true;
        window.__yasudaIntroDone = true;
        window.dispatchEvent(new Event("yasuda:intro-done"));
        document.documentElement.style.overflow = "";
      }

      const bgAlpha = 1.0 - easeOutQuad(p01(t, 4.0, 4.35));

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.time, t);
      gl.uniform1f(U.textReveal, 1.0);
      gl.uniform1f(U.melt, melt);
      gl.uniform1f(U.orbRadius, orbRadius);
      gl.uniform2f(U.orbPos, 0, oy);
      gl.uniform2f(U.orbScale, sx, sy);
      gl.uniform1f(U.orbRot, rot);
      gl.uniform1f(U.wobble, wobble);
      gl.uniform1f(U.ripple1, ripple1);
      gl.uniform1f(U.ripple2, ripple2);
      gl.uniform1f(U.bgAlpha, bgAlpha);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (t < 4.4) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    }

    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.documentElement.style.overflow = "";
    };
  }, []);

  if (done) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100dvh",
        display: "block",
        zIndex: 9999,
        pointerEvents: "none",
      }}
    />
  );
}
