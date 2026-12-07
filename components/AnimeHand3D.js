"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Lightweight, articulated 3D Anime Cel-Shaded Hand in Three.js (~2.5k tris, 0% GPU when idle).
 * Uses 3-step MToon-style cel shading + inverted-hull black manga ink outlines + vermilion rim light.
 *
 * Driven directly by scroll progress p (0..1) via window.__setAnimeHand(p):
 *  - 0.00 -> 0.22 : Hidden off left edge while the watery white triangle appears on the right
 *  - 0.20 -> 0.48 : Arm reaches smoothly from the left (unbounded long sleeve, no forearm cutoff) toward the triangle
 *  - 0.46 -> 0.62 : All 4 fingers (3 joints each) + thumb curl smoothly to grab the triangle tip
 *  - 0.62 -> 1.00 : Arm pulls back left, dragging the watery white triangle across the entire screen
 */

function makeToonGradient() {
  const data = new Uint8Array([
    155, 155, 155, 255,
    225, 225, 225, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// Helper: creates a cel-shaded mesh + crisp inverted-hull black manga ink outline
function makeInkedMesh(geometry, material, outlineMat, outlineScale = 1.06) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geometry, material);
  const outline = new THREE.Mesh(geometry, outlineMat);
  outline.scale.setScalar(outlineScale);
  group.add(mesh, outline);
  return group;
}

function buildAnimeArm(toonGrad) {
  const skinMat = new THREE.MeshToonMaterial({ color: 0xf7f5ef, gradientMap: toonGrad });
  const sleeveMat = new THREE.MeshToonMaterial({ color: 0x181a20, gradientMap: toonGrad });
  const cuffMat = new THREE.MeshToonMaterial({ color: 0xe5484d, gradientMap: toonGrad });
  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.BackSide });

  const armRoot = new THREE.Group();

  // Unbounded long dark jacket forearm extending far past the left edge (never cuts off!)
  const forearmGeo = new THREE.CylinderGeometry(0.42, 0.56, 7.5, 16);
  forearmGeo.rotateZ(Math.PI / 2);
  const forearm = makeInkedMesh(forearmGeo, sleeveMat, outlineMat, 1.055);
  forearm.position.set(-4.35, 0, 0);
  armRoot.add(forearm);

  // Vermilion cuff band at the wrist
  const cuffGeo = new THREE.CylinderGeometry(0.44, 0.45, 0.16, 16);
  cuffGeo.rotateZ(Math.PI / 2);
  const cuff = makeInkedMesh(cuffGeo, cuffMat, outlineMat, 1.07);
  cuff.position.set(-0.66, 0, 0);
  armRoot.add(cuff);

  // Wrist & sculpted anatomical palm (handRoot pivots for natural pull angle)
  const handRoot = new THREE.Group();
  handRoot.position.set(-0.55, 0, 0);
  armRoot.add(handRoot);

  const wristGeo = new THREE.CapsuleGeometry(0.28, 0.24, 8, 12);
  wristGeo.rotateZ(Math.PI / 2);
  const wrist = makeInkedMesh(wristGeo, skinMat, outlineMat, 1.07);
  wrist.position.set(0.15, 0, 0);
  handRoot.add(wrist);

  // Tapered anime palm (softly rounded knuckles & edges so it never looks boxy)
  const palmGeo = new THREE.BoxGeometry(0.92, 0.94, 0.34, 6, 6, 4);
  const pos = palmGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const t = (x + 0.46) / 0.92; // 0 at wrist, 1 at knuckles
    const yScale = 0.72 + t * 0.28 - Math.pow(Math.max(0, t - 0.75) / 0.25, 2) * 0.08;
    const roundZ = Math.cos(Math.min(1, Math.abs(y) / 0.5) * Math.PI * 0.42);
    const roundX = Math.cos(Math.min(1, Math.abs(x) / 0.52) * Math.PI * 0.25);
    pos.setY(i, y * yScale);
    pos.setZ(i, z * roundZ * roundX);
  }
  palmGeo.computeVertexNormals();
  const palm = makeInkedMesh(palmGeo, skinMat, outlineMat, 1.055);
  palm.position.set(0.68, 0, 0);
  handRoot.add(palm);

  // Build 4 articulated fingers (Index, Middle, Ring, Pinky) — each with 3 rotating knuckle joints!
  const fingerSpecs = [
    { y: 0.36, z: 0.03, len: [0.42, 0.31, 0.24], r: 0.105, spread: 0.14 },  // Index
    { y: 0.12, z: 0.05, len: [0.46, 0.34, 0.26], r: 0.108, spread: 0.03 },  // Middle
    { y: -0.13, z: 0.02, len: [0.43, 0.31, 0.24], r: 0.102, spread: -0.05 }, // Ring
    { y: -0.36, z: -0.03, len: [0.34, 0.24, 0.19], r: 0.092, spread: -0.15 }, // Pinky
  ];

  const fingers = fingerSpecs.map((spec) => {
    const mcp = new THREE.Group();
    mcp.position.set(1.10, spec.y, spec.z);
    mcp.rotation.z = spec.spread;
    handRoot.add(mcp);

    const seg1Geo = new THREE.CapsuleGeometry(spec.r, spec.len[0] * 0.65, 6, 10);
    seg1Geo.rotateZ(Math.PI / 2);
    const seg1 = makeInkedMesh(seg1Geo, skinMat, outlineMat, 1.11);
    seg1.position.x = spec.len[0] * 0.5;
    mcp.add(seg1);

    const pip = new THREE.Group();
    pip.position.x = spec.len[0];
    mcp.add(pip);

    const seg2Geo = new THREE.CapsuleGeometry(spec.r * 0.88, spec.len[1] * 0.65, 6, 10);
    seg2Geo.rotateZ(Math.PI / 2);
    const seg2 = makeInkedMesh(seg2Geo, skinMat, outlineMat, 1.12);
    seg2.position.x = spec.len[1] * 0.5;
    pip.add(seg2);

    const dip = new THREE.Group();
    dip.position.x = spec.len[1];
    pip.add(dip);

    const seg3Geo = new THREE.CapsuleGeometry(spec.r * 0.74, spec.len[2] * 0.62, 6, 10);
    seg3Geo.rotateZ(Math.PI / 2);
    const seg3 = makeInkedMesh(seg3Geo, skinMat, outlineMat, 1.13);
    seg3.position.x = spec.len[2] * 0.45;
    dip.add(seg3);

    return { mcp, pip, dip, spread: spec.spread, baseY: spec.y };
  });

  // Opposable articulated Thumb (2 joints, curls inward to pinch the triangle tip!)
  const thumbBase = new THREE.Group();
  thumbBase.position.set(0.56, 0.44, 0.14);
  thumbBase.rotation.set(0.25, -0.35, 0.58);
  handRoot.add(thumbBase);

  const th1Geo = new THREE.CapsuleGeometry(0.115, 0.28, 6, 10);
  th1Geo.rotateZ(Math.PI / 2);
  const th1 = makeInkedMesh(th1Geo, skinMat, outlineMat, 1.1);
  th1.position.x = 0.22;
  thumbBase.add(th1);

  const thumbTip = new THREE.Group();
  thumbTip.position.x = 0.42;
  thumbBase.add(thumbTip);

  const th2Geo = new THREE.CapsuleGeometry(0.095, 0.22, 6, 10);
  th2Geo.rotateZ(Math.PI / 2);
  const th2 = makeInkedMesh(th2Geo, skinMat, outlineMat, 1.12);
  th2.position.x = 0.18;
  thumbTip.add(th2);

  return { armRoot, handRoot, fingers, thumbBase, thumbTip };
}

export default function AnimeHand3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 8.5);

    // Clean anime key light + subtle vermilion rim light (only affects hand toon shader)
    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.25);
    keyLight.position.set(-2.5, 4.5, 6);
    const rimLight = new THREE.DirectionalLight(0xe5484d, 0.95);
    rimLight.position.set(4.5, 1.2, -1.8);
    scene.add(ambient, keyLight, rimLight);

    const toonGrad = makeToonGradient();
    const rig = buildAnimeArm(toonGrad);
    scene.add(rig.armRoot);

    // Unlit watery droplet materials (immune to red rim light -> pure #f7f5ef & #121317)
    const whiteDropMat = new THREE.MeshBasicMaterial({
      color: 0xf7f5ef,
      transparent: true,
      opacity: 0.92,
    });
    const darkDropMat = new THREE.MeshBasicMaterial({
      color: 0x121317,
      transparent: true,
      opacity: 0.88,
    });
    const dropGeo = new THREE.SphereGeometry(1, 10, 8);

    // Velocity-driven droplet pool: 6 watery white (left/dark side) + 6 watery dark (right/white side)
    const pool = Array.from({ length: 12 }, (_, idx) => {
      const isRightSide = idx >= 6;
      const mesh = new THREE.Mesh(dropGeo, isRightSide ? darkDropMat : whiteDropMat);
      mesh.visible = false;
      scene.add(mesh);
      return {
        mesh,
        isRightSide,
        active: false,
        life: 0,
        maxLife: 0.28,
        x: 0,
        y: 0,
        z: 0.25,
        vx: 0,
        vy: 0,
        r: 0.04,
      };
    });

    let viewHalfW = 4;
    let viewAspect = 1;
    const resize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
      renderer.setSize(w, h, false);
      viewAspect = w / h;
      camera.aspect = viewAspect;
      camera.updateProjectionMatrix();
      const halfH = Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      viewHalfW = halfH * camera.aspect;
    };
    resize();
    window.addEventListener("resize", resize);

    const smooth = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };

    const getTriangleTipWorldX = (p) => {
      const peek = smooth(0.0, 0.22, p);
      const gripTug = smooth(0.48, 0.62, p) * (1.0 - smooth(0.62, 0.72, p));
      const flood = smooth(0.62, 1.0, p);
      const floodEase = Math.pow(flood, 1.35);

      const rightX = viewAspect * 0.5;
      const triW = 0.085 * peek + gripTug * 0.018 + floodEase * (viewAspect * 1.48 + 0.78);
      const cornerR = (0.018 + (0.085 - 0.018) * floodEase) * peek;
      const tipShaderX = rightX + 0.03 - triW - cornerR;
      const tipNDC = tipShaderX / Math.max(0.001, rightX);
      return tipNDC * viewHalfW;
    };

    let currentP = 0;
    let prevP = 0;
    let smoothVel = 0;
    let spawnAcc = 0;
    let spawnCounter = 0;
    let lastNow = performance.now();
    let raf = 0;
    let alive = true;

    const spawnDroplet = (isRightSide, tipX, handScale, speedFactor) => {
      const d = pool.find((item) => !item.active && item.isRightSide === isRightSide);
      if (!d) return;
      spawnCounter++;
      // Deterministic pseudo-variation (no unseeded jitter spikes)
      const h1 = Math.sin(spawnCounter * 12.9898) * 0.5 + 0.5;
      const h2 = Math.cos(spawnCounter * 78.233) * 0.5 + 0.5;

      d.active = true;
      d.life = 0;
      d.maxLife = 0.22 + h1 * 0.12;
      d.r = (0.032 + h2 * 0.032) * handScale;

      if (isRightSide) {
        // Dark watery droplet sliding across the white triangle to the right
        d.x = tipX + (0.14 + h1 * 0.22) * handScale;
        d.y = (h2 - 0.5) * 0.85 * handScale;
        d.z = 0.22;
        d.vx = (1.1 + h1 * 1.2) * handScale * speedFactor;
        d.vy = (h2 - 0.5) * 1.4 * handScale;
      } else {
        // Pure watery white droplet sliding left over the dark background
        d.x = tipX - (0.08 + h1 * 0.14) * handScale;
        d.y = (h2 - 0.5) * 0.75 * handScale;
        d.z = 0.26;
        d.vx = -(1.4 + h1 * 1.5) * handScale * speedFactor;
        d.vy = (h2 - 0.5) * 1.6 * handScale;
      }
      d.mesh.visible = true;
    };

    const stepFrame = (now) => {
      raf = 0;
      if (!alive) return;
      const dt = Math.min(0.05, Math.max(0.004, (now - lastNow) / 1000));
      lastNow = now;

      const p = currentP;
      const instVel = Math.abs(p - prevP) / dt;
      prevP = p;
      // Fast attack when scrolling, crisp decay (~180ms) when stopped
      smoothVel = instVel > smoothVel ? instVel * 0.65 + smoothVel * 0.35 : smoothVel * Math.exp(-dt * 12);

      if (p <= 0.14 || p >= 0.995) {
        pool.forEach((d) => {
          d.active = false;
          d.mesh.visible = false;
        });
        renderer.clear();
        return;
      }

      const handScale = Math.min(1.05, Math.max(0.58, viewHalfW * 0.28));
      rig.armRoot.scale.setScalar(handScale);

      const reach = smooth(0.18, 0.48, p);
      const curl = smooth(0.46, 0.62, p);
      const pull = smooth(0.62, 1.0, p);

      const tipX = getTriangleTipWorldX(p);
      const attachedArmX = tipX - 0.48 * handScale;
      const startX = -viewHalfW - 2.6 * handScale;
      const armX = pull > 0 ? attachedArmX : startX + (attachedArmX - startX) * reach;

      rig.armRoot.position.set(armX, Math.sin(reach * Math.PI) * 0.06 - pull * 0.02, 0);
      rig.armRoot.rotation.set(
        0.18 - curl * 0.06,
        -0.32 + reach * 0.2 + curl * 0.14,
        -0.05 + Math.sin(reach * Math.PI) * 0.04 - curl * 0.04
      );

      rig.fingers.forEach((f, idx) => {
        const stagger = Math.max(0, Math.min(1, curl * 1.18 - idx * 0.06));
        const openBias = (1 - curl) * 0.14;
        f.mcp.position.y = f.baseY * (1 - curl * 0.14);
        f.mcp.rotation.y = -openBias + stagger * 0.92;
        f.pip.rotation.y = stagger * 1.18;
        f.dip.rotation.y = stagger * 0.85;
        f.mcp.rotation.z = f.spread * (1 - stagger * 0.92);
      });

      rig.thumbBase.rotation.y = -0.35 + curl * 0.78;
      rig.thumbBase.rotation.z = 0.58 - curl * 0.42;
      rig.thumbTip.rotation.y = curl * 0.68;

      // Spawn two-tone watery droplets ONLY while the hand is actively pulling/moving!
      if (pull > 0.01 && smoothVel > 0.06) {
        const speedFactor = Math.min(1.8, 0.75 + smoothVel * 1.1);
        spawnAcc += dt * (14 + smoothVel * 26);
        while (spawnAcc >= 1) {
          spawnAcc -= 1;
          spawnDroplet(false, tipX, handScale, speedFactor); // watery white on dark left
          spawnDroplet(true, tipX, handScale, speedFactor);  // watery dark on white right
        }
      } else {
        spawnAcc = 0;
      }

      // Advance active droplets and shrink/fade them out quickly when movement stops
      let anyActive = false;
      for (const d of pool) {
        if (!d.active) continue;
        // Fade faster if the user stopped scrolling so no frozen dots linger
        const decayBoost = smoothVel < 0.04 ? 1.8 : 1.0;
        d.life += dt * decayBoost;
        if (d.life >= d.maxLife) {
          d.active = false;
          d.mesh.visible = false;
          continue;
        }
        anyActive = true;
        const t = d.life / d.maxLife;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.vy -= 2.4 * dt; // subtle gravity arc
        d.vx *= Math.exp(-dt * 3.5);

        const env = Math.sin(t * Math.PI);
        d.mesh.position.set(d.x, d.y, d.z);
        // Elongate slightly along travel velocity so it reads as sliding liquid
        const stretch = 1.0 + Math.min(0.85, Math.abs(d.vx) * 0.35);
        d.mesh.scale.set(d.r * stretch * env, d.r * 0.82 * env, d.r * 0.82 * env);
      }

      renderer.render(scene, camera);

      // Keep ticking only while droplets are fading or velocity is still settling (0% GPU at rest)
      if (anyActive || smoothVel > 0.01) {
        raf = requestAnimationFrame(stepFrame);
      }
    };

    const setProgress = (p) => {
      currentP = Math.max(0, Math.min(1, p));
      if (!raf && alive) {
        lastNow = performance.now();
        raf = requestAnimationFrame(stepFrame);
      }
    };

    window.__setAnimeHand = setProgress;

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      delete window.__setAnimeHand;
      dropGeo.dispose();
      whiteDropMat.dispose();
      darkDropMat.dispose();
      toonGrad.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 62,
        pointerEvents: "none",
      }}
    />
  );
}
