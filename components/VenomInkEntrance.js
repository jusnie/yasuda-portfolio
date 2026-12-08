"use client";
import { useEffect, useRef } from "react";

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const outBack = (u) => {
  const c1 = 1.85;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
};

function drawVenomBlob(ctx, x, y, r, sx = 1, sy = 1, rot = 0, redTint = false) {
  if (r <= 0.7) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(sx, sy);

  // Soft wet contact shadow
  ctx.shadowColor = "rgba(10, 11, 16, 0.3)";
  ctx.shadowBlur = 11;
  ctx.shadowOffsetY = 4;

  // Glossy obsidian symbiote body
  const g = ctx.createRadialGradient(-r * 0.34, -r * 0.36, r * 0.08, 0, 0, r);
  if (redTint) {
    g.addColorStop(0, "#ff767b");
    g.addColorStop(0.32, "#411016");
    g.addColorStop(0.72, "#0d0e13");
    g.addColorStop(1, "#050608");
  } else {
    g.addColorStop(0, "#414756");
    g.addColorStop(0.36, "#0e1015");
    g.addColorStop(0.78, "#08090c");
    g.addColorStop(1, "#040507");
  }
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Primary oily specular highlight (Venom sheen)
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  ctx.beginPath();
  ctx.ellipse(-r * 0.3, -r * 0.34, r * 0.37, r * 0.16, -0.55, 0, Math.PI * 2);
  ctx.fill();

  // Tiny secondary pinpoint gleam
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.beginPath();
  ctx.arc(r * 0.22, -r * 0.44, r * 0.09, 0, Math.PI * 2);
  ctx.fill();

  // Rim bounce reflection
  ctx.strokeStyle = redTint ? "rgba(229, 72, 77, 0.78)" : "rgba(247, 245, 239, 0.3)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.85, 0.35, 1.55);
  ctx.stroke();

  ctx.restore();
}

function drawSymbioteTendril(ctx, x1, y1, x2, y2, w, bend = 8) {
  if (w <= 0.6) return;
  ctx.save();
  ctx.strokeStyle = "#0b0c10";
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 + bend, x2, y2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  ctx.lineWidth = Math.max(0.7, w * 0.22);
  ctx.beginPath();
  ctx.moveTo(x1 - 1, y1 - 1);
  ctx.quadraticCurveTo((x1 + x2) * 0.5 - 1, (y1 + y2) * 0.5 + bend - 1, x2 - 1, y2 - 1);
  ctx.stroke();
  ctx.restore();
}

function drawSplashCrown(ctx, cx, cy, p, redSparks = true, scale = 1) {
  if (p <= 0.01 || p >= 0.99) return;
  const n = 7;
  for (let k = 0; k < n; k++) {
    const ang = -Math.PI + (k / (n - 1)) * Math.PI;
    const dist = (10 + p * 44) * scale;
    const dx = cx + Math.cos(ang) * dist;
    const dy = cy + Math.sin(ang) * dist * 0.72 + p * p * 20 * scale;
    const r = (1 - p) * (k % 2 === 0 ? 5.6 : 3.6) * scale;
    drawVenomBlob(ctx, dx, dy, r, 1.35, 0.72, ang, redSparks && k % 3 === 0);
  }
  ctx.save();
  ctx.strokeStyle = redSparks
    ? `rgba(229, 72, 77, ${(1 - p) * 0.68})`
    : `rgba(18, 19, 23, ${(1 - p) * 0.45})`;
  ctx.lineWidth = Math.max(1, 2.2 * (1 - p));
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, (10 + p * 40) * scale, (3 + p * 12) * scale, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export default function VenomInkEntrance({ containerRef, onComplete }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const root = containerRef?.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) {
      onComplete?.();
      return;
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      onComplete?.();
      return;
    }

    // Lock viewport at top for the blank-canvas cutscene before measuring DOM coordinates
    window.scrollTo(0, 0);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      onComplete?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Measure live DOM centers for every animation target (responsive on Desktop, Tablet & Mobile!)
    const centerOf = (sel) => {
      const el = root.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, rect: r };
    };

    const back = centerOf('[data-venom="back"]');
    const navBar = root.querySelector('[data-venom="nav"]');
    const eyebrow = root.querySelector('[data-venom="eyebrow"]');
    const stats = root.querySelector('[data-venom="stats"]');
    const search = centerOf('[data-venom="search"]');
    const viewToggle = root.querySelector('[data-venom="toggle"]');

    const letters = [];
    for (let i = 0; i < 9; i++) {
      const item = centerOf(`[data-venom="letter-${i}"]`);
      if (item) letters.push(item);
    }

    const catNodes = Array.from(root.querySelectorAll('[data-venom^="cat-"]')).map((el) => {
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });

    const cardNodes = Array.from(root.querySelectorAll('[data-venom^="card-"]')).map((el) => {
      const r = el.getBoundingClientRect();
      return { el, x: r.left + r.width / 2, y: Math.min(H - 60, r.top + 56) };
    });

    if (!back || letters.length === 0 || !search) {
      onComplete?.();
      return;
    }

    // Start 100% BLANK paper-white: hide every target until the Venom symbiote splashes onto it!
    const hideEl = (el) => {
      if (!el) return;
      el.style.opacity = "0";
      el.style.transform = "scale(0.45)";
    };
    if (navBar) navBar.style.opacity = "0";
    hideEl(back.el);
    if (eyebrow) eyebrow.style.opacity = "0";
    if (stats) stats.style.opacity = "0";
    letters.forEach((l) => hideEl(l.el));
    hideEl(search.el);
    if (viewToggle) hideEl(viewToggle);
    catNodes.forEach((c) => hideEl(c.el));
    cardNodes.forEach((c) => {
      c.el.style.opacity = "0";
      c.el.style.transform = "translateY(26px) scale(0.94)";
    });

    // Build bounce targets: Search -> Category Pills (up to 6) -> First 2 Cards
    const bounceTargets = [
      { x: search.x, y: search.y, type: "search" },
      ...catNodes.slice(0, 6).map((c, idx) => ({ x: c.x, y: c.y, type: "cat", idx, el: c.el })),
      ...cardNodes.slice(0, 2).map((c, idx) => ({ x: c.x, y: c.y, type: "card", idx, el: c.el })),
    ];

    // Timing choreography (1x crisp real-time, ~3.9s total)
    const T_BACK_HIT = 0.34;
    const T_DROP_P_START = 0.44;
    const T_LETTERS_START = 0.84;
    const T_LETTERS_DUR = 1.05;
    const T_DOT_HIT = T_LETTERS_START + T_LETTERS_DUR; // 1.89s
    const T_SEARCH_HIT = 2.34;
    const T_BOUNCE_START = 2.40;
    const HOP_DUR = 0.21;
    const T_BOUNCE_END = T_BOUNCE_START + (bounceTargets.length - 1) * HOP_DUR;
    const T_TOTAL = T_BOUNCE_END + 0.42;

    const startTime = performance.now();
    let raf = 0;
    let alive = true;

    const revealPop = (el, t, hitTime, dur = 0.24) => {
      if (!el) return;
      const p = clamp((t - hitTime) / dur);
      if (p <= 0.01) return;
      const sc = outBack(p);
      el.style.opacity = String(Math.min(1, p * 2.6));
      el.style.transform = `scale(${sc.toFixed(3)})`;
    };

    const tick = (now) => {
      if (!alive) return;
      const t = (now - startTime) / 1000;
      ctx.clearRect(0, 0, W, H);

      // BEAT 0 (0.00 -> 0.44s): Blank white -> Venom drop plunges from top edge onto Back button!
      if (t < T_DROP_P_START + 0.14) {
        const u = clamp(t / T_BACK_HIT);
        const y = -18 + (back.y + 18) * (u * u);
        const x = back.x;
        if (t <= T_BACK_HIT + 0.04) {
          drawVenomBlob(ctx, x, y, 12, 0.72, 1.55, 0, false);
        }
        if (t >= T_BACK_HIT) {
          const sp = clamp((t - T_BACK_HIT) / 0.28);
          drawSplashCrown(ctx, back.x, back.y, sp, true, 1.05);
        }
      }
      if (navBar && t >= T_BACK_HIT) {
        navBar.style.opacity = String(smooth(T_BACK_HIT, T_BACK_HIT + 0.35, t));
      }
      revealPop(back.el, t, T_BACK_HIT, 0.26);

      // BEAT 1 (0.44 -> 0.86s): Symbiote oozes off Back button with sticky Venom tendrils & drops onto "P"
      if (t >= T_DROP_P_START && t < T_LETTERS_START + 0.12) {
        const u = clamp((t - T_DROP_P_START) / (T_LETTERS_START - T_DROP_P_START));
        const p0 = letters[0];
        const x = back.x + (p0.x - back.x) * u;
        const y = back.y + (p0.y - back.y) * (u * u);
        if (u < 0.78) {
          drawSymbioteTendril(ctx, back.x, back.y + 8, x, y - 4, (1 - u / 0.78) * 7.5, 10);
          drawSymbioteTendril(ctx, back.x + 12, back.y + 6, x + 3, y - 2, (1 - u / 0.78) * 3.2, -8);
        }
        drawVenomBlob(ctx, x, y, 12, 0.78, 1.48, -0.18, false);
        if (u > 0.82) {
          drawSplashCrown(ctx, p0.x, p0.y, (u - 0.82) / 0.18, false, 0.85);
        }
      }

      if (eyebrow && t >= T_LETTERS_START - 0.1) {
        eyebrow.style.opacity = String(smooth(T_LETTERS_START - 0.1, T_LETTERS_START + 0.35, t));
      }
      if (stats && t >= T_DOT_HIT - 0.2) {
        stats.style.opacity = String(smooth(T_DOT_HIT - 0.2, T_DOT_HIT + 0.35, t));
      }

      // BEAT 2 (0.84 -> 1.89s): Venom liquid bounces letter-by-letter across "Projects."!
      if (t >= T_LETTERS_START && t < T_DOT_HIT + 0.08) {
        const u = clamp((t - T_LETTERS_START) / T_LETTERS_DUR);
        const fIdx = u * (letters.length - 1);
        const i0 = Math.floor(fIdx);
        const i1 = Math.min(letters.length - 1, i0 + 1);
        const fr = fIdx - i0;
        const l0 = letters[i0];
        const l1 = letters[i1];
        const x = l0.x + (l1.x - l0.x) * fr;
        const y = l0.y + (l1.y - l0.y) * fr - Math.sin(fr * Math.PI) * 26;
        const isDot = u > 0.86;
        if (fr < 0.55) {
          drawSymbioteTendril(ctx, l0.x, l0.y, x, y, (1 - fr / 0.55) * 4.5, 6);
        }
        drawVenomBlob(ctx, x, y, isDot ? 12.5 : 10.5, 1.2, 0.88, 0, isDot);
        if (fr < 0.45) {
          drawSplashCrown(ctx, l0.x, l0.y + 6, fr / 0.45, i0 === letters.length - 1, 0.72);
        }
      }
      letters.forEach((l, idx) => {
        const hit = T_LETTERS_START + (idx / Math.max(1, letters.length - 1)) * T_LETTERS_DUR;
        revealPop(l.el, t, hit, 0.22);
      });

      // BEAT 3 (1.89 -> 2.40s): Hits "." -> Heavy glossy symbiote plunges into Search Bar & explodes wide!
      const dot = letters[letters.length - 1];
      if (t >= T_DOT_HIT && t < T_SEARCH_HIT + 0.32) {
        const u = clamp((t - T_DOT_HIT) / (T_SEARCH_HIT - T_DOT_HIT));
        const x = dot.x + (search.x - dot.x) * u;
        const y = dot.y + (search.y - dot.y) * (u * u);
        if (u < 0.72) {
          drawSymbioteTendril(ctx, dot.x, dot.y + 4, x, y - 4, (1 - u / 0.72) * 7, 8);
        }
        if (t <= T_SEARCH_HIT + 0.05) {
          drawVenomBlob(ctx, x, y, 13.5, 0.72, 1.62, 0, true);
        }
        if (t >= T_SEARCH_HIT - 0.04) {
          const sp = clamp((t - (T_SEARCH_HIT - 0.04)) / 0.34);
          drawSplashCrown(ctx, search.x, search.y, sp, true, 1.35);
        }
      }
      revealPop(search.el, t, T_SEARCH_HIT, 0.32);
      revealPop(viewToggle, t, T_SEARCH_HIT + 0.12, 0.28);

      // BEAT 4 (2.40 -> T_BOUNCE_END): Venom symbiote bounces from Search -> Category Pills -> Project Cards!
      if (t >= T_BOUNCE_START && t <= T_BOUNCE_END + 0.36) {
        const raw = (t - T_BOUNCE_START) / HOP_DUR;
        const hi = Math.min(bounceTargets.length - 2, Math.max(0, Math.floor(raw)));
        const u = clamp(raw - hi);
        const p0 = bounceTargets[hi];
        const p1 = bounceTargets[hi + 1];
        const x = p0.x + (p1.x - p0.x) * u;
        const arcH = p1.type === "card" ? 68 : 48;
        const y = p0.y + (p1.y - p0.y) * u - Math.sin(u * Math.PI) * arcH;

        if (t <= T_BOUNCE_END) {
          if (u < 0.58) {
            drawSymbioteTendril(ctx, p0.x, p0.y, x, y, (1 - u / 0.58) * 5.8, 10);
          }
          const land = u > 0.86 || u < 0.12;
          drawVenomBlob(ctx, x, y, 11.5, land ? 1.55 : 0.88, land ? 0.6 : 1.32, 0, hi % 2 === 0);
        }
        if (u < 0.62) {
          drawSplashCrown(ctx, p0.x, p0.y, u / 0.62, hi % 2 === 0, p0.type === "card" ? 1.25 : 0.95);
        }
        if (t > T_BOUNCE_END) {
          const last = bounceTargets[bounceTargets.length - 1];
          drawSplashCrown(ctx, last.x, last.y, clamp((t - T_BOUNCE_END) / 0.36), true, 1.3);
        }
      }

      // Reveal each category pill as the Venom drop lands on it
      catNodes.forEach((c, idx) => {
        const hit = T_BOUNCE_START + (idx + 1) * HOP_DUR;
        revealPop(c.el, t, hit, 0.24);
      });

      // Reveal cards as Venom drop bounces into the first 2, then remaining cards glide up cleanly
      const firstCardHit = T_BOUNCE_START + (Math.min(6, catNodes.length) + 1) * HOP_DUR;
      cardNodes.forEach((c, idx) => {
        const hit = idx < 2 ? firstCardHit + idx * HOP_DUR : firstCardHit + 0.28 + (idx - 2) * 0.05;
        const p = clamp((t - hit) / 0.34);
        if (p <= 0.01) return;
        const ease = smooth(0, 1, p);
        c.el.style.opacity = String(ease);
        c.el.style.transform = `translateY(${((1 - ease) * 26).toFixed(1)}px) scale(${(0.94 + ease * 0.06).toFixed(3)})`;
      });

      if (t < T_TOTAL) {
        raf = requestAnimationFrame(tick);
      } else {
        // Restore clean inline styles so CSS hover/interactions work with zero interference
        [navBar, back.el, eyebrow, stats, search.el, viewToggle, ...letters.map((l) => l.el), ...catNodes.map((c) => c.el), ...cardNodes.map((c) => c.el)].forEach(
          (el) => {
            if (!el) return;
            el.style.opacity = "";
            el.style.transform = "";
          }
        );
        ctx.clearRect(0, 0, W, H);
        onComplete?.();
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [containerRef, onComplete]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 45,
        pointerEvents: "none",
      }}
    />
  );
}
