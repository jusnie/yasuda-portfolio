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
    { y: 0.36, z: 0.03, len: [0.42, 0.31, 0.24], r: 0.095, spread: 0.14 },  // Index
    { y: 0.12, z: 0.05, len: [0.46, 0.34, 0.26], r: 0.098, spread: 0.03 },  // Middle
    { y: -0.13, z: 0.02, len: [0.43, 0.31, 0.24], r: 0.092, spread: -0.05 }, // Ring
    { y: -0.36, z: -0.03, len: [0.34, 0.24, 0.19], r: 0.08, spread: -0.15 }, // Pinky
  ];

  const fingers = fingerSpecs.map((spec) => {
    const mcp = new THREE.Group();
    mcp.position.set(1.12, spec.y, spec.z);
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

    return { mcp, pip, dip, spread: spec.spread };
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

  // Watery white liquid wrap & clinging droplets around the curled fingers (visible when gripping!)
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0xf7f5ef,
    emissive: 0xf7f5ef,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.92,
  });

  const waterGripGroup = new THREE.Group();
  waterGripGroup.position.set(1.24, 0, 0.12);
  waterGripGroup.scale.setScalar(0.001);
  handRoot.add(waterGripGroup);

  const waterBlobs = [
    { x: 0.1, y: 0.02, z: 0.04, r: 0.22, sx: 1.1, sy: 2.1, sz: 0.85 },
    { x: -0.02, y: 0.28, z: 0.14, r: 0.13, sx: 1.3, sy: 0.9, sz: 0.9 },
    { x: -0.04, y: -0.24, z: 0.12, r: 0.12, sx: 1.2, sy: 0.95, sz: 0.9 },
    { x: 0.14, y: 0.36, z: -0.02, r: 0.09, sx: 1.0, sy: 1.4, sz: 0.9 },
    { x: 0.12, y: -0.34, z: -0.02, r: 0.085, sx: 1.0, sy: 1.3, sz: 0.9 },
    { x: -0.18, y: 0.12, z: 0.2, r: 0.065, sx: 1.4, sy: 0.7, sz: 0.7 },
    { x: -0.16, y: -0.14, z: 0.18, r: 0.06, sx: 1.3, sy: 0.7, sz: 0.7 },
  ];
  const blobMeshes = waterBlobs.map((b) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(b.r, 12, 10), waterMat);
    m.position.set(b.x, b.y, b.z);
    m.scale.set(b.sx, b.sy, b.sz);
    waterGripGroup.add(m);
    return { mesh: m, base: b };
  });

  return { armRoot, handRoot, fingers, thumbBase, thumbTip, waterGripGroup, blobMeshes, waterMat };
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

    // Anime key light + subtle vermilion rim light + dynamic white watery bounce light at grip
    const ambient = new THREE.AmbientLight(0xffffff, 0.68);
    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.2);
    keyLight.position.set(-2.5, 4.5, 6);
    const rimLight = new THREE.DirectionalLight(0xe5484d, 1.0);
    rimLight.position.set(4.5, 1.2, -1.8);
    const waterLight = new THREE.PointLight(0xffffff, 0, 5.5, 1.6);
    waterLight.position.set(2, 0, 1.4);
    scene.add(ambient, keyLight, rimLight, waterLight);

    const toonGrad = makeToonGradient();
    const rig = buildAnimeArm(toonGrad);
    scene.add(rig.armRoot);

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

    // Exact match to EdgeLiquidTransition.js GLSL tip X position in Three.js world space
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
    let raf = 0;
    let alive = true;
    const startClock = performance.now();

    const renderPose = (p) => {
      if (p <= 0.14 || p >= 0.995) {
        renderer.clear();
        return;
      }

      const elapsed = (performance.now() - startClock) / 1000;
      const handScale = Math.min(1.05, Math.max(0.58, viewHalfW * 0.28));
      rig.armRoot.scale.setScalar(handScale);

      // Beat 2 (0.18 -> 0.48): Arm reaches smoothly from the left edge right INTO the white triangle tip
      const reach = smooth(0.18, 0.48, p);
      // Beat 3 (0.46 -> 0.62): Fingers curl tightly onto the white liquid edge
      const curl = smooth(0.46, 0.62, p);
      // Beat 4 (0.62 -> 1.00): Arm pulls left — stays 100% locked INTO the watery triangle tip!
      const pull = smooth(0.62, 1.0, p);

      const tipX = getTriangleTipWorldX(p);
      // In rig local space: handRoot.x = -0.55, knuckles = +0.57, curled fingertips = +0.80.
      // Placing armRoot at tipX - 0.68 * handScale sinks the curled fingertips directly into
      // the white liquid edge (zero gap on desktop & mobile!).
      const attachedArmX = tipX - 0.68 * handScale;
      const startX = -viewHalfW - 2.6 * handScale;

      const armX = pull > 0 ? attachedArmX : startX + (attachedArmX - startX) * reach;

      // Expressive wrist tilt & 3/4 rotation so knuckles catch the white water reflection
      rig.armRoot.position.set(armX, Math.sin(reach * Math.PI) * 0.08 - pull * 0.03, 0);
      rig.armRoot.rotation.set(
        0.18 - curl * 0.06,
        -0.32 + reach * 0.2 + curl * 0.14,
        -0.05 + Math.sin(reach * Math.PI) * 0.04 - curl * 0.04
      );

      // Curl all 4 articulated fingers (MCP, PIP, DIP) smoothly to clamp onto the white liquid
      rig.fingers.forEach((f, idx) => {
        const stagger = Math.max(0, Math.min(1, curl * 1.18 - idx * 0.06));
        const openBias = (1 - curl) * 0.14;
        f.mcp.rotation.y = -openBias + stagger * 0.92;
        f.pip.rotation.y = stagger * 1.18;
        f.dip.rotation.y = stagger * 0.85;
        f.mcp.rotation.z = f.spread * (1 - stagger * 0.72);
      });

      // Opposable thumb presses inward to pinch the liquid edge
      rig.thumbBase.rotation.y = -0.35 + curl * 0.78;
      rig.thumbBase.rotation.z = 0.58 - curl * 0.42;
      rig.thumbTip.rotation.y = curl * 0.68;

      // Watery white liquid wraps & clings around the curled fingers + casts bright reflection on the hand!
      const wetGrip = smooth(0.42, 0.6, p);
      if (wetGrip > 0.01) {
        const s = Math.max(0.001, wetGrip * (1 + pull * 0.28));
        rig.waterGripGroup.scale.setScalar(s);
        rig.blobMeshes.forEach(({ mesh, base }, i) => {
          const wobble = Math.sin(elapsed * 5.2 + i * 1.7 + p * 12) * 0.12;
          mesh.scale.set(base.sx * (1 + wobble), base.sy * (1 - wobble * 0.7), base.sz);
        });
      } else {
        rig.waterGripGroup.scale.setScalar(0.001);
      }

      // Luminous white water bounce light illuminating the fingers & palm once gripping
      waterLight.position.set(tipX + 0.15, 0.05, 1.35);
      waterLight.intensity = wetGrip * 4.2;

      renderer.render(scene, camera);
    };

    const setProgress = (p) => {
      currentP = Math.max(0, Math.min(1, p));
      if (!raf && alive) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          if (alive) renderPose(currentP);
        });
      }
    };

    window.__setAnimeHand = setProgress;

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      delete window.__setAnimeHand;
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
