import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface CinematicCanvasProps {
  currentScene: number; // 1 = Berhampur, 2 = Jeep Journey, 3 = NITW Gate Arrival, 4 = Inside NITW Campus
  crisisTriggered?: boolean;
  reducedMotion?: boolean;
  activeBuilding?: string | null;
  isInteractive?: boolean;
  onEnterBuilding?: (buildingId: string) => void;
}

/**
 * Creates high-resolution canvas textures for university gates and project buildings
 */
function createSignTexture(
  mainText: string,
  subText: string,
  bgColor = "#1e3a8a",
  textColor = "#ffffff",
  accentColor = "#fbbf24"
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Background banner
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Borders
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Main Text
  ctx.fillStyle = textColor;
  ctx.font = "bold 72px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(mainText, canvas.width / 2, 92);

  // Subtitle
  ctx.fillStyle = accentColor;
  ctx.font = "bold 32px monospace";
  ctx.fillText(subText, canvas.width / 2, 175);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a realistic multi-cluster tree with branches
 */
function createRealisticTree(x: number, z: number, scale = 1.0, variant = 0): THREE.Group {
  const tree = new THREE.Group();

  const trunkColor = [0x5c3317, 0x6b3a1f, 0x4a2c0f][variant % 3];
  const trunkMat = new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 0.95 });

  const trunkHeight = (3.5 + (variant % 3) * 0.4) * scale;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2 * scale, 0.45 * scale, trunkHeight, 8),
    trunkMat
  );
  trunk.position.y = trunkHeight / 2;
  trunk.castShadow = true;
  tree.add(trunk);

  const branchCount = 2 + (variant % 2);
  for (let i = 0; i < branchCount; i++) {
    const angle = (i / branchCount) * Math.PI * 2 + variant * 0.5;
    const branchLen = (1.5 + ((variant + i) % 3) * 0.25) * scale;
    const branchGeo = new THREE.CylinderGeometry(0.06 * scale, 0.14 * scale, branchLen, 6);
    const branch = new THREE.Mesh(branchGeo, trunkMat);
    branch.position.set(
      Math.cos(angle) * 0.6 * scale,
      trunkHeight * 0.75,
      Math.sin(angle) * 0.6 * scale
    );
    branch.rotation.z = Math.cos(angle) * 0.6;
    branch.rotation.x = Math.sin(angle) * 0.6;
    branch.castShadow = true;
    tree.add(branch);
  }

  const foliageColors = [
    [0x1a7a32, 0x22964a, 0x2db55e],
    [0x1b6b30, 0x1e8f43, 0x27a650],
    [0x2d8c47, 0x38a85c, 0x4cc06e]
  ][variant % 3];

  const createFoliageCluster = (ox: number, oy: number, oz: number, radius: number, colorIdx: number) => {
    const geo = new THREE.IcosahedronGeometry(radius, 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      const noise = 1 + (Math.sin(px * 5 + py * 3) * 0.12 + Math.cos(pz * 4 + px * 2) * 0.08);
      pos.setXYZ(i, px * noise, py * noise, pz * noise);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({
      color: foliageColors[colorIdx % 3],
      roughness: 0.75,
      flatShading: true
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(ox * scale, oy * scale, oz * scale);
    mesh.castShadow = true;
    return mesh;
  };

  const canopyBase = trunkHeight + 0.5 * scale;
  tree.add(createFoliageCluster(0, canopyBase / scale + 0.8, 0, 1.8 * scale, 0));
  tree.add(createFoliageCluster(0.5, canopyBase / scale + 1.6, 0.3, 1.4 * scale, 1));
  tree.add(createFoliageCluster(-0.4, canopyBase / scale + 1.3, -0.3, 1.5 * scale, 2));
  tree.add(createFoliageCluster(0.2, canopyBase / scale + 2.2, -0.2, 1.1 * scale, 0));

  if (variant % 2 === 0) {
    tree.add(createFoliageCluster(-0.6, canopyBase / scale + 0.5, 0.5, 1.2 * scale, 1));
    tree.add(createFoliageCluster(0.6, canopyBase / scale + 0.3, -0.4, 1.0 * scale, 2));
  }

  const rootMat = new THREE.MeshStandardMaterial({ color: trunkColor, roughness: 1.0 });
  for (let i = 0; i < 3; i++) {
    const rootAngle = (i / 3) * Math.PI * 2;
    const rootBump = new THREE.Mesh(new THREE.SphereGeometry(0.22 * scale, 6, 4), rootMat);
    rootBump.position.set(
      Math.cos(rootAngle) * 0.35 * scale,
      0.08 * scale,
      Math.sin(rootAngle) * 0.35 * scale
    );
    rootBump.scale.y = 0.5;
    tree.add(rootBump);
  }

  tree.position.set(x, 0, z);
  return tree;
}

/**
 * Creates a realistic house with windows, door, chimney, and architectural details
 */
function createRealisticHouse(
  x: number,
  z: number,
  wallColor: number,
  roofColor: number,
  variant = 0,
  rotY = 0
): THREE.Group {
  const house = new THREE.Group();

  const foundMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 });
  const foundation = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.4, 7.6), foundMat);
  foundation.position.y = 0.2;
  foundation.receiveShadow = true;
  house.add(foundation);

  const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.55 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(6, 4.5, 7), wallMat);
  body.position.y = 2.65;
  body.castShadow = true;
  body.receiveShadow = true;
  house.add(body);

  const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 0.45, metalness: 0.05 });
  const roofSlope1 = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.5), roofMat);
  roofSlope1.position.set(0, 5.6, 1.4);
  roofSlope1.rotation.x = -0.72;
  roofSlope1.castShadow = true;
  house.add(roofSlope1);

  const roofSlope2 = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.5), roofMat);
  roofSlope2.position.set(0, 5.6, -1.4);
  roofSlope2.rotation.x = Math.PI + 0.72;
  roofSlope2.castShadow = true;
  house.add(roofSlope2);

  const ridge = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.2, 0.2), roofMat);
  ridge.position.set(0, 6.9, 0);
  house.add(ridge);

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.1,
    transparent: true,
    opacity: 0.65,
    metalness: 0.3
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });

  [-1.8, 1.8].forEach((wx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.7, 0.15), frameMat);
    frame.position.set(wx, 3.4, 3.52);
    house.add(frame);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.4), glassMat);
    glass.position.set(wx, 3.4, 3.6);
    house.add(glass);

    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.35), frameMat);
    sill.position.set(wx, 2.55, 3.6);
    house.add(sill);
  });

  [-2.0, 2.0].forEach((wz) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.5, 1.2), frameMat);
    frame.position.set(3.05, 3.4, wz);
    house.add(frame);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), glassMat);
    glass.position.set(3.1, 3.4, wz);
    glass.rotation.y = Math.PI / 2;
    house.add(glass);
  });

  const doorMat = new THREE.MeshStandardMaterial({ color: 0x5c2d0e, roughness: 0.6 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.3, 0.15), doorMat);
  door.position.set(0, 1.55, 3.55);
  house.add(door);

  const handleMat = new THREE.MeshStandardMaterial({ color: 0xd4a574, metalness: 0.8, roughness: 0.2 });
  const handle = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), handleMat);
  handle.position.set(0.35, 1.55, 3.65);
  house.add(handle);

  const stepMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 });
  const step = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.2, 0.8), stepMat);
  step.position.set(0, 0.5, 3.9);
  house.add(step);

  if (variant % 2 === 0) {
    const chimMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.2, 0.8), chimMat);
    chimney.position.set(2.0, 6.8, -1.0);
    chimney.castShadow = true;
    house.add(chimney);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.15, 1.0), chimMat);
    cap.position.set(2.0, 7.95, -1.0);
    house.add(cap);
  }

  if (variant % 2 === 1) {
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 });
    const flowerHex = [0xef4444, 0xfbbf24, 0xec4899][variant % 3];
    const flowerMat = new THREE.MeshStandardMaterial({
      color: flowerHex,
      emissive: flowerHex,
      emissiveIntensity: 0.3
    });
    [-1.8, 1.8].forEach((wx) => {
      const flowerBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.3, 0.3), boxMat);
      flowerBox.position.set(wx, 2.45, 3.65);
      house.add(flowerBox);
      for (let fi = -0.4; fi <= 0.4; fi += 0.25) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 6), flowerMat);
        flower.position.set(wx + fi, 2.7, 3.72);
        house.add(flower);
      }
    });
  }

  if (variant < 3) {
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.5 });
    for (let fx = -3.5; fx <= 3.5; fx += 1.2) {
      if (Math.abs(fx) < 1.0) continue;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.08), fenceMat);
      post.position.set(fx, 0.9, 5.0);
      house.add(post);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(7, 0.06, 0.06), fenceMat);
    rail.position.set(0, 1.2, 5.0);
    house.add(rail);
  }

  house.position.set(x, 0, z);
  house.rotation.y = rotY;
  return house;
}

/**
 * Creates a decorative lamppost
 */
function createLampPost(x: number, z: number, facingLeft = false): THREE.Group {
  const lamp = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.7, roughness: 0.3 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.4, 8), poleMat);
  base.position.y = 0.2;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.5, 8), poleMat);
  pole.position.y = 2.45;
  pole.castShadow = true;
  lamp.add(pole);

  const dir = facingLeft ? -1 : 1;
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), poleMat);
  arm.position.set(0.4 * dir, 4.5, 0);
  arm.rotation.z = dir * (Math.PI / 2.5);
  lamp.add(arm);

  const fixtureMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0.85
  });
  const fixture = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 10), fixtureMat);
  fixture.position.set(0.7 * dir, 4.65, 0);
  lamp.add(fixture);

  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
    transparent: true,
    opacity: 0.12,
    side: THREE.DoubleSide
  });
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.0, 16), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.05;
  lamp.add(glow);

  lamp.position.set(x, 0, z);
  return lamp;
}

/**
 * Creates a park bench
 */
function createBench(x: number, z: number, rotY = 0): THREE.Group {
  const bench = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x374151, metalness: 0.8, roughness: 0.3 });

  for (let i = -0.3; i <= 0.3; i += 0.2) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.18), woodMat);
    plank.position.set(0, 0.65, i);
    bench.add(plank);
  }

  for (let i = 0.75; i <= 1.2; i += 0.2) {
    const backPlank = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.12), woodMat);
    backPlank.position.set(0, i, -0.38);
    backPlank.rotation.x = 0.15;
    bench.add(backPlank);
  }

  [-0.75, 0.75].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.65, 0.5), metalMat);
    leg.position.set(lx, 0.325, 0);
    bench.add(leg);
  });

  bench.position.set(x, 0, z);
  bench.rotation.y = rotY;
  return bench;
}

/**
 * Creates a campus fountain
 */
function createFountain(x: number, z: number): THREE.Group {
  const fountain = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.4, metalness: 0.1 });

  const poolOuter = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.8, 24), stoneMat);
  poolOuter.position.y = 0.4;
  fountain.add(poolOuter);

  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.05,
    metalness: 0.3,
    transparent: true,
    opacity: 0.7
  });
  const water = new THREE.Mesh(new THREE.CircleGeometry(2.7, 24), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.82;
  fountain.add(water);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.5, 12), stoneMat);
  column.position.y = 2.0;
  column.castShadow = true;
  fountain.add(column);

  const topBasin = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.5, 0.4, 16), stoneMat);
  topBasin.position.y = 3.3;
  fountain.add(topBasin);

  const capMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.3
  });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), capMat);
  cap.position.y = 3.6;
  fountain.add(cap);

  fountain.position.set(x, 0, z);
  return fountain;
}

/**
 * Creates a walkway / path between two points
 */
function createWalkway(startX: number, startZ: number, endX: number, endZ: number, width = 2.5): THREE.Mesh {
  const dx = endX - startX;
  const dz = endZ - startZ;
  const length = Math.sqrt(dx * dx + dz * dz);
  const angle = Math.atan2(dx, dz);

  const geo = new THREE.PlaneGeometry(width, length);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd1d5db,
    roughness: 0.85,
    metalness: 0.05
  });
  const walkway = new THREE.Mesh(geo, mat);
  walkway.rotation.x = -Math.PI / 2;
  walkway.rotation.z = -angle;
  walkway.position.set((startX + endX) / 2, 0.025, (startZ + endZ) / 2);
  walkway.receiveShadow = true;
  return walkway;
}

/**
 * Creates a small bush/shrub
 */
function createBush(x: number, z: number, scale = 1.0): THREE.Group {
  const bush = new THREE.Group();
  const colors = [0x15803d, 0x16a34a, 0x22c55e];

  for (let i = 0; i < 3; i++) {
    const geo = new THREE.IcosahedronGeometry((0.5 + i * 0.15) * scale, 1);
    const pos = geo.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      const px = pos.getX(j);
      const py = pos.getY(j);
      const pz = pos.getZ(j);
      const n = 1 + Math.sin(px * 8 + pz * 5) * 0.15;
      pos.setXYZ(j, px * n, Math.max(py * n, 0), pz * n);
    }
    geo.computeVertexNormals();

    const mat = new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.7, flatShading: true });
    const sphere = new THREE.Mesh(geo, mat);
    sphere.position.set((i - 1) * 0.2 * scale, (0.3 + i * 0.1) * scale, Math.sin(i) * 0.15 * scale);
    sphere.castShadow = true;
    bush.add(sphere);
  }

  bush.position.set(x, 0, z);
  return bush;
}

/**
 * Creates flower bed patches
 */
function createFlowerBed(x: number, z: number, length: number, rotY = 0): THREE.Group {
  const bed = new THREE.Group();

  const soilMat = new THREE.MeshStandardMaterial({ color: 0x5c3317, roughness: 1.0 });
  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.15, length), soilMat);
  soil.position.y = 0.075;
  bed.add(soil);

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 });
  [-0.65, 0.65].forEach((ex) => {
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.25, length), edgeMat);
    edge.position.set(ex, 0.125, 0);
    bed.add(edge);
  });

  const flowerColors = [0xef4444, 0xfbbf24, 0xec4899, 0xa855f7, 0xf97316];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x15803d });
  let idx = 0;
  for (let fz = -length / 2 + 0.4; fz < length / 2; fz += 0.6) {
    const color = flowerColors[idx % flowerColors.length];
    const flowerMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.25
    });
    const xOffset = ((idx % 3) - 1) * 0.25;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), stemMat);
    stem.position.set(xOffset, 0.4, fz);
    bed.add(stem);

    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.1, 6, 6), flowerMat);
    flower.position.set(xOffset, 0.7, fz);
    bed.add(flower);
    idx++;
  }

  bed.position.set(x, 0, z);
  bed.rotation.y = rotY;
  return bed;
}

export const CinematicCanvas: React.FC<CinematicCanvasProps> = ({
  currentScene,
  crisisTriggered = false,
  reducedMotion = false,
  activeBuilding = null,
  isInteractive = true,
  onEnterBuilding
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredBuildingTitle, setHoveredBuildingTitle] = useState<string | null>(null);

  // Live prop refs so Three.js runs continuously without tearing down the WebGL context on state transitions
  const currentSceneRef = useRef<number>(currentScene);
  const crisisTriggeredRef = useRef<boolean>(crisisTriggered);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const activeBuildingRef = useRef<string | null>(activeBuilding);
  const isInteractiveRef = useRef<boolean>(isInteractive);
  const onEnterBuildingRef = useRef(onEnterBuilding);

  useEffect(() => {
    currentSceneRef.current = currentScene;
    if (currentScene !== 4) {
      setHoveredBuildingTitle(null);
      document.body.style.cursor = "default";
    }
  }, [currentScene]);

  useEffect(() => {
    crisisTriggeredRef.current = crisisTriggered;
  }, [crisisTriggered]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    activeBuildingRef.current = activeBuilding;
  }, [activeBuilding]);

  useEffect(() => {
    isInteractiveRef.current = isInteractive;
    if (!isInteractive) {
      setHoveredBuildingTitle(null);
      document.body.style.cursor = "default";
    }
  }, [isInteractive]);

  useEffect(() => {
    onEnterBuildingRef.current = onEnterBuilding;
  }, [onEnterBuilding]);

  // Three.js instances
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const jeepGroupRef = useRef<THREE.Group | null>(null);
  const wheelsRef = useRef<THREE.Mesh[]>([]);
  const roadLinesRef = useRef<THREE.Mesh[]>([]);
  const shockwaveRef = useRef<THREE.Mesh | null>(null);
  const berhampurGateRef = useRef<THREE.Group | null>(null);
  const nitwGateRef = useRef<THREE.Group | null>(null);
  const campusBuildingsGroupRef = useRef<THREE.Group | null>(null);

  // Interactive 3D Building Meshes for raycasting
  const buildingMeshesRef = useRef<{ id: string; name: string; mesh: THREE.Object3D }[]>([]);

  // Mouse coordinates
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseVecRef = useRef(new THREE.Vector2());

  // Check WebGL availability
  useEffect(() => {
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl2") || testCanvas.getContext("webgl");
      if (!gl) {
        setWebglSupported(false);
      }
    } catch {
      setWebglSupported(false);
    }
  }, []);

  // Mouse movement & Raycasting hover detection
  useEffect(() => {
    const findHitBuilding = (hitObj: THREE.Object3D) => {
      let found = buildingMeshesRef.current.find((b) => b.mesh === hitObj);
      if (!found) {
        let parent = hitObj.parent;
        while (parent && !found) {
          found = buildingMeshesRef.current.find((b) => b.mesh === parent);
          parent = parent.parent;
        }
      }
      return found;
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;

      const isDirectCanvasTarget =
        e.target instanceof Node && containerRef.current?.contains(e.target);

      if (
        isInteractiveRef.current &&
        isDirectCanvasTarget &&
        currentSceneRef.current === 4 &&
        cameraRef.current &&
        buildingMeshesRef.current.length > 0
      ) {
        mouseVecRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouseVecRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

        raycasterRef.current.setFromCamera(mouseVecRef.current, cameraRef.current);
        const interactiveObjects = buildingMeshesRef.current.map((b) => b.mesh);
        const intersects = raycasterRef.current.intersectObjects(interactiveObjects, true);

        if (intersects.length > 0) {
          const found = findHitBuilding(intersects[0].object);
          if (found) {
            setHoveredBuildingTitle(found.name);
            document.body.style.cursor = "pointer";
            return;
          }
        }
      }
      setHoveredBuildingTitle(null);
      document.body.style.cursor = "default";
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const enterCb = onEnterBuildingRef.current;
      // Ignore clicks on HUD buttons, overlays, or modals so closing/switching modals never raycasts through to a 3D building
      const isDirectCanvasTarget =
        e.target instanceof Node && containerRef.current?.contains(e.target);
      if (
        !isInteractiveRef.current ||
        !isDirectCanvasTarget ||
        currentSceneRef.current !== 4 ||
        !cameraRef.current ||
        !enterCb
      ) {
        return;
      }

      mouseVecRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseVecRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycasterRef.current.setFromCamera(mouseVecRef.current, cameraRef.current);
      const interactiveObjects = buildingMeshesRef.current.map((b) => b.mesh);
      const intersects = raycasterRef.current.intersectObjects(interactiveObjects, true);

      if (intersects.length > 0) {
        const found = findHitBuilding(intersects[0].object);
        if (found) {
          enterCb(found.id);
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("click", handleCanvasClick);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleCanvasClick);
      document.body.style.cursor = "default";
    };
  }, []);

  // WebGL 3D Scene Initialization (runs once when WebGL is ready)
  useEffect(() => {
    if (!webglSupported || !containerRef.current) return;

    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xc3e8fa);
    scene.fog = new THREE.FogExp2(0xdbeafe, 0.0075);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 1000);
    cameraRef.current = camera;
    camera.position.set(0, 3.5, 16);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    rendererRef.current = renderer;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.5);
    sunLight.position.set(40, 70, 35);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.left = -65;
    sunLight.shadow.camera.right = 65;
    sunLight.shadow.camera.top = 65;
    sunLight.shadow.camera.bottom = -65;
    sunLight.shadow.bias = -0.001;
    scene.add(sunLight);

    const skyFill = new THREE.DirectionalLight(0x93c5fd, 0.7);
    skyFill.position.set(-30, 40, -25);
    scene.add(skyFill);

    const bounceFill = new THREE.DirectionalLight(0xfef9c3, 0.3);
    bounceFill.position.set(0, -5, 0);
    scene.add(bounceFill);

    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x2d8c47, 0.5);
    scene.add(hemiLight);

    // Ground
    const grassGeo = new THREE.PlaneGeometry(400, 550, 80, 110);
    const grassColors = new Float32Array(grassGeo.attributes.position.count * 3);
    for (let i = 0; i < grassGeo.attributes.position.count; i++) {
      const px = grassGeo.attributes.position.getX(i);
      const pz = grassGeo.attributes.position.getZ(i);
      const noise = Math.sin(px * 0.3) * Math.cos(pz * 0.2) * 0.08 + Math.sin(px * 0.7 + pz * 0.5) * 0.04;
      const baseG = 0.55 + noise;
      grassColors[i * 3] = 0.12 + noise * 0.5;
      grassColors[i * 3 + 1] = baseG;
      grassColors[i * 3 + 2] = 0.12 + noise * 0.3;

      const py = grassGeo.attributes.position.getY(i);
      const terrainNoise = Math.sin(px * 0.05) * Math.cos(pz * 0.04) * 0.25;
      grassGeo.attributes.position.setY(i, py + terrainNoise);
    }
    grassGeo.setAttribute("color", new THREE.BufferAttribute(grassColors, 3));
    grassGeo.computeVertexNormals();

    const grassMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      roughness: 0.9,
      metalness: 0.02,
      vertexColors: true
    });
    const ground = new THREE.Mesh(grassGeo, grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    scene.add(ground);

    // Paved Road along X = 0 (width 16 => X spans -8 to +8)
    const roadGeo = new THREE.PlaneGeometry(16, 500);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x3f4a5c,
      roughness: 0.7,
      metalness: 0.08
    });
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.01;
    road.receiveShadow = true;
    scene.add(road);

    const edgeMarkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-7.5, 7.5].forEach((ex) => {
      const edgeMark = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 500), edgeMarkMat);
      edgeMark.rotation.x = -Math.PI / 2;
      edgeMark.position.set(ex, 0.015, 0);
      scene.add(edgeMark);
    });

    const kerbMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.7 });
    const leftKerb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 500), kerbMat);
    leftKerb.position.set(-8.4, 0.125, 0);
    scene.add(leftKerb);

    const rightKerb = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 500), kerbMat);
    rightKerb.position.set(8.4, 0.125, 0);
    scene.add(rightKerb);

    const roadLines: THREE.Mesh[] = [];
    roadLinesRef.current = roadLines;
    const lineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    for (let i = 0; i < 35; i++) {
      const lineGeo = new THREE.PlaneGeometry(0.35, 4.5);
      const lineMesh = new THREE.Mesh(lineGeo, lineMat);
      lineMesh.rotation.x = -Math.PI / 2;
      lineMesh.position.set(0, 0.02, -180 + i * 11);
      scene.add(lineMesh);
      roadLines.push(lineMesh);
    }

    // Trees — omit roadside trees inside Campus Quad rectangle [-62, -10] so 4 buildings stay clear
    const treeGroup = new THREE.Group();
    let treeVariant = 0;

    for (let i = -140; i < 70; i += 11) {
      if (i > -62 && i < -10) continue; // Keep quad wings unobstructed
      treeGroup.add(createRealisticTree(-14 - (treeVariant % 5) * 1.6, i, 0.8 + (treeVariant % 3) * 0.15, treeVariant++));
      treeGroup.add(createRealisticTree(14 + (treeVariant % 5) * 1.6, i + 3, 0.8 + (treeVariant % 3) * 0.15, treeVariant++));
    }

    // Lush treeline backdrop behind Campus Quad (keep central avenue X in [-12, 12] clear)
    for (let x = -54; x <= 54; x += 9) {
      if (Math.abs(x) < 12) continue;
      treeGroup.add(createRealisticTree(x, -68 - ((Math.abs(x) % 3) * 3), 1.05, treeVariant++));
    }

    // Outer flanking trees framing the 4 buildings
    const fieldTreePositions: [number, number][] = [
      [-42, -20],
      [42, -20],
      [-42, -38],
      [42, -38],
      [-38, -56],
      [38, -56],
      [-46, 8],
      [46, 8],
      [-55, -10],
      [55, -10]
    ];
    fieldTreePositions.forEach(([tx, tz]) => {
      treeGroup.add(createRealisticTree(tx, tz, 1.0 + (treeVariant % 3) * 0.18, treeVariant++));
    });
    scene.add(treeGroup);

    // Bushes flanking walkways & buildings (cleared of road & porches)
    const bushGroup = new THREE.Group();
    const bushPositions: [number, number][] = [
      [-18, -15],
      [-35, -28],
      [18, -15],
      [35, -28],
      [-14, -42],
      [14, -42],
      [-31, -56],
      [31, -56]
    ];
    bushPositions.forEach(([bx, bz], i) => {
      bushGroup.add(createBush(bx, bz, 0.75 + (i % 2) * 0.2));
    });
    scene.add(bushGroup);

    // Hometown Houses
    const townGroup = new THREE.Group();
    townGroup.add(createRealisticHouse(-26, 4, 0xfef9c3, 0xc2410c, 0, 0.3));
    townGroup.add(createRealisticHouse(26, 2, 0xfecdd3, 0xb91c1c, 1, -0.25));
    townGroup.add(createRealisticHouse(-28, 28, 0xf1f5f9, 0x1e3a8a, 2, 0.5));
    townGroup.add(createRealisticHouse(28, 28, 0xdcfce7, 0x15803d, 3, -0.4));
    townGroup.add(createRealisticHouse(-40, 50, 0xfef3c7, 0x92400e, 0, 0.2));
    townGroup.add(createRealisticHouse(42, 48, 0xe0f2fe, 0x1d4ed8, 1, -0.15));
    scene.add(townGroup);

    // Lampposts along road (skip roundabout range -48..-24)
    const lampGroup = new THREE.Group();
    for (let lz = -100; lz <= 60; lz += 20) {
      if (lz >= -48 && lz <= -20) continue;
      lampGroup.add(createLampPost(-9.5, lz, false));
      lampGroup.add(createLampPost(9.5, lz + 8, true));
    }
    scene.add(lampGroup);

    // BERHAMPUR UNIVERSITY GATE (Scene 1)
    const berhampurGate = new THREE.Group();
    berhampurGateRef.current = berhampurGate;

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.05 });
    const bLeftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 11, 1.8), stoneMat);
    bLeftPillar.position.set(-9.5, 5.5, -30);
    bLeftPillar.castShadow = true;
    berhampurGate.add(bLeftPillar);

    const bRightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.8, 11, 1.8), stoneMat);
    bRightPillar.position.set(9.5, 5.5, -30);
    bRightPillar.castShadow = true;
    berhampurGate.add(bRightPillar);

    const bArch = new THREE.Mesh(new THREE.BoxGeometry(22, 2.2, 2.4), stoneMat);
    bArch.position.set(0, 10.8, -30);
    bArch.castShadow = true;
    berhampurGate.add(bArch);

    const capMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.3 });
    [-9.5, 9.5].forEach((px) => {
      const pillarCap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 2.2), capMat);
      pillarCap.position.set(px, 11.1, -30);
      berhampurGate.add(pillarCap);
    });

    const berhampurTextTex = createSignTexture(
      "BERHAMPUR UNIVERSITY",
      "BHANJA BIHAR • ESTD. 1966 • ODISHA",
      "#065f46",
      "#ffffff",
      "#facc15"
    );
    const bSignBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(19, 2.4),
      new THREE.MeshBasicMaterial({ map: berhampurTextTex, side: THREE.DoubleSide })
    );
    bSignBoard.position.set(0, 10.8, -28.7);
    berhampurGate.add(bSignBoard);
    scene.add(berhampurGate);

    // NITW MAIN GATE (Scene 3)
    const nitwGate = new THREE.Group();
    nitwGateRef.current = nitwGate;

    const nitwPillarMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25, metalness: 0.08 });
    const nitwLeftPillar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13, 2.4), nitwPillarMat);
    nitwLeftPillar.position.set(-10.5, 6.5, -28);
    nitwLeftPillar.castShadow = true;
    nitwGate.add(nitwLeftPillar);

    const nitwRightPillar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 13, 2.4), nitwPillarMat);
    nitwRightPillar.position.set(10.5, 6.5, -28);
    nitwRightPillar.castShadow = true;
    nitwGate.add(nitwRightPillar);

    const nitwArch = new THREE.Mesh(new THREE.BoxGeometry(24, 2.8, 2.8), nitwPillarMat);
    nitwArch.position.set(0, 12, -28);
    nitwArch.castShadow = true;
    nitwGate.add(nitwArch);

    const nitwCapMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.3, metalness: 0.1 });
    [-10.5, 10.5].forEach((px) => {
      const nitwPillarCap = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 2.8), nitwCapMat);
      nitwPillarCap.position.set(px, 13.1, -28);
      nitwGate.add(nitwPillarCap);
    });

    const nitwTextTex = createSignTexture(
      "NITW",
      "NATIONAL INSTITUTE OF TECHNOLOGY WARANGAL • ESTD. 1959",
      "#1e3a8a",
      "#ffffff",
      "#f59e0b"
    );
    const nitwSignBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(21, 2.8),
      new THREE.MeshBasicMaterial({ map: nitwTextTex, side: THREE.DoubleSide })
    );
    nitwSignBoard.position.set(0, 12, -26.5);
    nitwGate.add(nitwSignBoard);

    nitwGate.visible = false;
    scene.add(nitwGate);

    // ==========================================
    // THE FOUR PROJECT BUILDINGS — 2x2 NITW CAMPUS QUAD LAYOUT
    // All four buildings sit cleanly on grassy lawns OFF the road (|X| >= 20, road spans -8..+8).
    // A landscaped circular roundabout plaza with the campus fountain sits at (0, -36).
    // ==========================================
    const campusBuildingsGroup = new THREE.Group();
    campusBuildingsGroupRef.current = campusBuildingsGroup;
    buildingMeshesRef.current = [];

    const createProjectBuilding = (
      id: string,
      name: string,
      signTitle: string,
      signSubtitle: string,
      x: number,
      z: number,
      bannerColor: string,
      accentColor: string,
      rotationY = 0
    ) => {
      const bGroup = new THREE.Group();

      const foundMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.7 });
      const foundBase = new THREE.Mesh(new THREE.BoxGeometry(15, 0.5, 13), foundMat);
      foundBase.position.y = 0.25;
      foundBase.receiveShadow = true;
      bGroup.add(foundBase);

      const buildingMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.3,
        metalness: 0.08
      });
      const buildingMesh = new THREE.Mesh(new THREE.BoxGeometry(13, 8.5, 11), buildingMat);
      buildingMesh.position.y = 4.75;
      buildingMesh.castShadow = true;
      buildingMesh.receiveShadow = true;
      bGroup.add(buildingMesh);

      const accentBandMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(bannerColor).lerp(new THREE.Color(0xf8fafc), 0.6),
        roughness: 0.4
      });
      const accentBand = new THREE.Mesh(new THREE.BoxGeometry(13.1, 1.0, 11.1), accentBandMat);
      accentBand.position.y = 1.0;
      bGroup.add(accentBand);

      const pillarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 });
      [-4.5, -1.5, 1.5, 4.5].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 5.5, 10), pillarMat);
        pillar.position.set(px, 3.25, 5.6);
        pillar.castShadow = true;
        bGroup.add(pillar);
      });

      const porchMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.7 });
      for (let s = 0; s < 3; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(8 - s * 0.5, 0.25, 1.5 - s * 0.3), porchMat);
        step.position.set(0, 0.63 + s * 0.25, 6.5 + s * 0.4);
        step.receiveShadow = true;
        bGroup.add(step);
      }

      const doorMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        roughness: 0.1,
        transparent: true,
        opacity: 0.65,
        metalness: 0.4
      });
      const doorL = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.8), doorMat);
      doorL.position.set(-0.8, 2.6, 5.52);
      bGroup.add(doorL);

      const doorR = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.8), doorMat);
      doorR.position.set(0.8, 2.6, 5.52);
      bGroup.add(doorR);

      const doorFrameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.0, 0.1), doorFrameMat);
      doorFrame.position.set(0, 2.6, 5.48);
      bGroup.add(doorFrame);

      const winGlassMat = new THREE.MeshStandardMaterial({
        color: 0x93c5fd,
        roughness: 0.1,
        transparent: true,
        opacity: 0.6,
        metalness: 0.3
      });
      const winFrameMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3 });

      [-4.2, -2.5, 2.5, 4.2].forEach((wx) => {
        [3.2, 6.2].forEach((wy) => {
          const wFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.8, 0.12), winFrameMat);
          wFrame.position.set(wx, wy, 5.52);
          bGroup.add(wFrame);

          const wGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.5), winGlassMat);
          wGlass.position.set(wx, wy, 5.58);
          bGroup.add(wGlass);
        });
      });

      [-3.0, 0, 3.0].forEach((wz) => {
        [3.5, 6.0].forEach((wy) => {
          const sFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 1.3), winFrameMat);
          sFrameL.position.set(-6.52, wy, wz);
          bGroup.add(sFrameL);

          const sFrameR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.6, 1.3), winFrameMat);
          sFrameR.position.set(6.52, wy, wz);
          bGroup.add(sFrameR);
        });
      });

      const fasciaMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(bannerColor).lerp(new THREE.Color(0x1e293b), 0.3),
        roughness: 0.3
      });
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(13.6, 1.0, 11.6), fasciaMat);
      fascia.position.y = 9.5;
      bGroup.add(fascia);

      const corniceMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0 });
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(14.0, 0.2, 12.0), corniceMat);
      cornice.position.y = 10.05;
      bGroup.add(cornice);

      const mastMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.5 });
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.0, 8), mastMat);
      mast.position.set(0, 11.5, 0);
      bGroup.add(mast);

      const beaconMat = new THREE.MeshStandardMaterial({
        color: bannerColor,
        emissive: bannerColor,
        emissiveIntensity: 1.0
      });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), beaconMat);
      beacon.position.set(0, 13.2, 0);
      bGroup.add(beacon);

      const glowRingMat = new THREE.MeshBasicMaterial({
        color: bannerColor,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide
      });
      const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.2, 20), glowRingMat);
      glowRing.position.set(0, 13.2, 0);
      glowRing.rotation.x = Math.PI / 2;
      bGroup.add(glowRing);

      const signTex = createSignTexture(signTitle, signSubtitle, bannerColor, "#ffffff", accentColor);
      const signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 2.2),
        new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
      );
      signMesh.position.set(0, 7.2, 5.54);
      signMesh.userData = { id, name };
      bGroup.add(signMesh);

      bGroup.position.set(x, 0, z);
      bGroup.rotation.y = rotationY;
      bGroup.userData = { id, name };

      buildingMeshesRef.current.push(
        { id, name, mesh: bGroup },
        { id, name, mesh: buildingMesh },
        { id, name, mesh: signMesh }
      );

      return bGroup;
    };

    // Building 1: EGQAR LAB — Front-West Wing (off road at X = -27, Z = -22)
    campusBuildingsGroup.add(
      createProjectBuilding(
        "egqar",
        "BUILDING 01: EGQAR SEMANTIC LAB",
        "EGQAR LAB",
        "SEMANTIC RETRIEVAL & AMBIGUITY",
        -27,
        -22,
        "#0f766e",
        "#5eead4",
        0.42
      )
    );

    // Building 2: CIVICPULSE CENTER — Front-East Wing (off road at X = +27, Z = -22)
    campusBuildingsGroup.add(
      createProjectBuilding(
        "civicpulse",
        "BUILDING 02: CIVICPULSE CENTER",
        "CIVICPULSE CENTER",
        "CIVIC GIS & GRIEVANCE PLATFORM",
        27,
        -22,
        "#b45309",
        "#fde68a",
        -0.42
      )
    );

    // Building 3: IOT-DDOS OPS — Back-West Wing (off road at X = -21, Z = -50)
    campusBuildingsGroup.add(
      createProjectBuilding(
        "iot-ddos",
        "BUILDING 03: IOT-DDOS DEFENSE OPS",
        "IOT-DDOS DEFENSE OPS",
        "ML FILTERING & RYU SDN CONTROL",
        -21,
        -50,
        "#b91c1c",
        "#fca5a5",
        0.28
      )
    );

    // Building 4: LEDGERGUARD AI LAB — Back-East Wing (off road at X = +21, Z = -50)
    campusBuildingsGroup.add(
      createProjectBuilding(
        "ledgerguard",
        "BUILDING 04: LEDGERGUARD AI LAB",
        "LEDGERGUARD AI",
        "AGENTIC FRAUD, AML & HYBRID RAG",
        21,
        -50,
        "#4338ca",
        "#a5b4fc",
        -0.28
      )
    );

    // Central Roundabout Traffic Island (Z = -36) so fountain sits on green turf surrounded by a paved loop
    const roundaboutRoad = new THREE.Mesh(
      new THREE.RingGeometry(6.5, 12.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x3f4a5c, roughness: 0.7, metalness: 0.08 })
    );
    roundaboutRoad.rotation.x = -Math.PI / 2;
    roundaboutRoad.position.set(0, 0.02, -36);
    roundaboutRoad.receiveShadow = true;
    campusBuildingsGroup.add(roundaboutRoad);

    const roundaboutKerb = new THREE.Mesh(
      new THREE.RingGeometry(6.2, 6.7, 48),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.7 })
    );
    roundaboutKerb.rotation.x = -Math.PI / 2;
    roundaboutKerb.position.set(0, 0.03, -36);
    campusBuildingsGroup.add(roundaboutKerb);

    const roundaboutLawn = new THREE.Mesh(
      new THREE.CircleGeometry(6.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.9 })
    );
    roundaboutLawn.rotation.x = -Math.PI / 2;
    roundaboutLawn.position.set(0, 0.032, -36);
    roundaboutLawn.receiveShadow = true;
    campusBuildingsGroup.add(roundaboutLawn);

    const campusFountain = createFountain(0, -36);
    campusBuildingsGroup.add(campusFountain);

    // Paved walkways linking avenue & roundabout to all 4 buildings
    const walkwayGroup = new THREE.Group();
    walkwayGroup.add(createWalkway(-8.4, -22, -20, -22, 2.6));
    walkwayGroup.add(createWalkway(8.4, -22, 20, -22, 2.6));
    walkwayGroup.add(createWalkway(-8.4, -50, -14.5, -50, 2.6));
    walkwayGroup.add(createWalkway(8.4, -50, 14.5, -50, 2.6));
    walkwayGroup.add(createWalkway(-25, -29, -21, -43, 2.2));
    walkwayGroup.add(createWalkway(25, -29, 21, -43, 2.2));
    campusBuildingsGroup.add(walkwayGroup);

    // Benches around the quad promenades (off road)
    campusBuildingsGroup.add(createBench(-11, -30, Math.PI / 2));
    campusBuildingsGroup.add(createBench(11, -30, -Math.PI / 2));
    campusBuildingsGroup.add(createBench(-11, -42, Math.PI / 2));
    campusBuildingsGroup.add(createBench(11, -42, -Math.PI / 2));

    // Flower beds beside building approaches
    campusBuildingsGroup.add(createFlowerBed(-14, -19.5, 5.5, Math.PI / 2));
    campusBuildingsGroup.add(createFlowerBed(14, -19.5, 5.5, Math.PI / 2));
    campusBuildingsGroup.add(createFlowerBed(-12, -47.5, 5, Math.PI / 2));
    campusBuildingsGroup.add(createFlowerBed(12, -47.5, 5, Math.PI / 2));

    // Campus quad lampposts
    campusBuildingsGroup.add(createLampPost(-12.5, -26, true));
    campusBuildingsGroup.add(createLampPost(12.5, -26, false));
    campusBuildingsGroup.add(createLampPost(-12.5, -45, true));
    campusBuildingsGroup.add(createLampPost(12.5, -45, false));

    campusBuildingsGroup.visible = false;
    scene.add(campusBuildingsGroup);

    // Vehicle (Scenes 1–3)
    const jeepGroup = new THREE.Group();
    jeepGroupRef.current = jeepGroup;

    const jeepBodyMat = new THREE.MeshStandardMaterial({ color: 0x15803d, metalness: 0.6, roughness: 0.3 });
    const jeepBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 5.0), jeepBodyMat);
    jeepBody.position.y = 1.2;
    jeepBody.castShadow = true;
    jeepGroup.add(jeepBody);

    const fenderMat = new THREE.MeshStandardMaterial({ color: 0x1a472a, roughness: 0.4 });
    [
      [-1.3, 1.7],
      [1.3, 1.7],
      [-1.3, -1.7],
      [1.3, -1.7]
    ].forEach(([fx, fz]) => {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 1.0), fenderMat);
      fender.position.set(fx, 0.8, fz);
      jeepGroup.add(fender);
    });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.0, 2.6), jeepBodyMat);
    cabin.position.set(0, 2.1, -0.4);
    cabin.castShadow = true;
    jeepGroup.add(cabin);

    const jeepGlassMat = new THREE.MeshStandardMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.55 });
    const jeepGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.7, 0.1), jeepGlassMat);
    jeepGlass.position.set(0, 2.1, 0.95);
    jeepGlass.rotation.x = 0.2;
    jeepGroup.add(jeepGlass);

    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.5
    });
    [-0.8, 0.8].forEach((hx) => {
      const headlight = new THREE.Mesh(new THREE.CircleGeometry(0.2, 8), headlightMat);
      headlight.position.set(hx, 1.1, 2.52);
      jeepGroup.add(headlight);
    });

    const taillightMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.4
    });
    [-0.8, 0.8].forEach((hx) => {
      const taillight = new THREE.Mesh(new THREE.CircleGeometry(0.15, 8), taillightMat);
      taillight.position.set(hx, 1.1, -2.52);
      taillight.rotation.y = Math.PI;
      jeepGroup.add(taillight);
    });

    const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 20);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
    const hubMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.2 });
    const wheels: THREE.Mesh[] = [];
    wheelsRef.current = wheels;
    [
      [-1.3, 0.55, 1.6],
      [1.3, 0.55, 1.6],
      [-1.3, 0.55, -1.6],
      [1.3, 0.55, -1.6]
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      wheel.castShadow = true;
      jeepGroup.add(wheel);
      wheels.push(wheel);

      const hub = new THREE.Mesh(new THREE.CircleGeometry(0.2, 8), hubMat);
      hub.position.set(wx > 0 ? wx + 0.26 : wx - 0.26, wy, wz);
      hub.rotation.y = wx > 0 ? Math.PI / 2 : -Math.PI / 2;
      jeepGroup.add(hub);
    });

    jeepGroup.position.set(0, 0, -2);
    scene.add(jeepGroup);

    // Crisis Shockwave
    const ringGeo = new THREE.RingGeometry(0.1, 1.2, 40);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0
    });
    const shockwave = new THREE.Mesh(ringGeo, ringMat);
    shockwave.rotation.x = -Math.PI / 2;
    shockwave.position.set(0, 0.2, -28);
    scene.add(shockwave);
    shockwaveRef.current = shockwave;

    // Sky Dome
    const skyGeo = new THREE.SphereGeometry(200, 32, 15, 0, Math.PI * 2, 0, Math.PI / 2);
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 512;
    skyCanvas.height = 256;
    const skyCtx = skyCanvas.getContext("2d");
    if (skyCtx) {
      const grad = skyCtx.createLinearGradient(0, 0, 0, skyCanvas.height);
      grad.addColorStop(0, "#4da6e8");
      grad.addColorStop(0.3, "#87ceeb");
      grad.addColorStop(0.7, "#c3e8fa");
      grad.addColorStop(1.0, "#e8f4fd");
      skyCtx.fillStyle = grad;
      skyCtx.fillRect(0, 0, skyCanvas.width, skyCanvas.height);

      skyCtx.fillStyle = "rgba(255, 255, 255, 0.16)";
      for (let c = 0; c < 8; c++) {
        const cx = ((c * 73 + 29) % 480) + 16;
        const cy = 30 + ((c * 41) % 90);
        const cw = 65 + (c % 4) * 24;
        const ch = 15 + (c % 3) * 6;
        skyCtx.beginPath();
        skyCtx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
        skyCtx.fill();
      }
    }
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w === 0 || h === 0) return;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    let shockwaveScale = 0.1;
    let wasCrisis = false;
    const lookTarget = new THREE.Vector3(0, 4.0, -36);

    const renderFrame = (stepMotion: boolean) => {
      const activeScene = currentSceneRef.current;
      const isCrisis = crisisTriggeredRef.current;
      const buildingId = activeBuildingRef.current;

      const delta = stepMotion ? Math.min(clock.getDelta(), 0.05) : 0;
      const time = stepMotion ? clock.getElapsedTime() : 0;

      if (stepMotion) {
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;
      }

      // Reset shockwave when triggered anew
      if (isCrisis && !wasCrisis) {
        shockwaveScale = 0.1;
      }
      wasCrisis = isCrisis;

      // Animate road lines in transit
      if (stepMotion && (activeScene === 2 || activeScene === 3)) {
        const speed = activeScene === 2 ? 45 : 18;
        roadLinesRef.current.forEach((line) => {
          line.visible = true;
          line.position.z += speed * delta;
          if (line.position.z > 30) {
            line.position.z = -180;
          }
        });
        wheelsRef.current.forEach((wheel) => {
          wheel.rotation.x -= speed * 0.5 * delta;
        });
      } else {
        // Hide road lines passing directly under the Scene 4 landscaped roundabout
        roadLinesRef.current.forEach((line) => {
          line.visible = !(activeScene === 4 && Math.abs(line.position.z + 36) < 13);
        });
      }

      // Crisis shockwave
      if (shockwaveRef.current) {
        const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
        if (isCrisis && stepMotion) {
          shockwaveScale += delta * 25;
          shockwaveRef.current.scale.set(shockwaveScale, shockwaveScale, 1);
          mat.opacity = Math.max(0, 1.0 - shockwaveScale / 25);
        } else if (!isCrisis) {
          mat.opacity = 0;
        }
      }

      // Scene visibility toggles
      if (berhampurGateRef.current) berhampurGateRef.current.visible = activeScene === 1;
      if (nitwGateRef.current) nitwGateRef.current.visible = activeScene === 3;
      if (campusBuildingsGroupRef.current) campusBuildingsGroupRef.current.visible = activeScene === 4;

      // Camera choreography
      if (cameraRef.current && jeepGroupRef.current) {
        if (activeScene === 1) {
          cameraRef.current.position.set(
            mouseRef.current.x * 1.5,
            3.5 + mouseRef.current.y * 0.8,
            15 - Math.sin(time * 0.2) * 2.0
          );
          cameraRef.current.lookAt(0, 4.5, -20);
          jeepGroupRef.current.position.set(0, 0, 0);
        } else if (activeScene === 2) {
          cameraRef.current.position.set(
            -3.8 + mouseRef.current.x * 1.0,
            1.6 + mouseRef.current.y * 0.5,
            7.5
          );
          cameraRef.current.lookAt(0.5, 1.8, -4);
          jeepGroupRef.current.position.set(0, stepMotion ? Math.sin(time * 12) * 0.03 : 0, 0);
        } else if (activeScene === 3) {
          const orbitAngle = time * 0.3;
          cameraRef.current.position.set(
            Math.sin(orbitAngle) * 9 + mouseRef.current.x,
            4.5 + mouseRef.current.y,
            Math.cos(orbitAngle) * 9 + 4
          );
          cameraRef.current.lookAt(0, 5.5, -15);
          jeepGroupRef.current.position.set(0, 0, -8);
        } else if (activeScene === 4) {
          jeepGroupRef.current.position.set(0, -100, 0);

          const lerpFactor = stepMotion ? 0.06 : 1.0;
          if (buildingId === "egqar") {
            cameraRef.current.position.lerp(new THREE.Vector3(-17.5, 3.8, -11.5), lerpFactor);
            lookTarget.lerp(new THREE.Vector3(-27, 4.2, -22), lerpFactor);
            cameraRef.current.lookAt(lookTarget);
          } else if (buildingId === "civicpulse") {
            cameraRef.current.position.lerp(new THREE.Vector3(17.5, 3.8, -11.5), lerpFactor);
            lookTarget.lerp(new THREE.Vector3(27, 4.2, -22), lerpFactor);
            cameraRef.current.lookAt(lookTarget);
          } else if (buildingId === "iot-ddos") {
            cameraRef.current.position.lerp(new THREE.Vector3(-13.5, 3.8, -38.5), lerpFactor);
            lookTarget.lerp(new THREE.Vector3(-21, 4.2, -50), lerpFactor);
            cameraRef.current.lookAt(lookTarget);
          } else if (buildingId === "ledgerguard") {
            cameraRef.current.position.lerp(new THREE.Vector3(13.5, 3.8, -38.5), lerpFactor);
            lookTarget.lerp(new THREE.Vector3(21, 4.2, -50), lerpFactor);
            cameraRef.current.lookAt(lookTarget);
          } else {
            const isNarrow = cameraRef.current.aspect < 1.1;
            const targetOverview = new THREE.Vector3(
              mouseRef.current.x * 2.5,
              (isNarrow ? 15 : 10.5) + mouseRef.current.y * 1.2,
              isNarrow ? 28 : 16
            );
            cameraRef.current.position.lerp(targetOverview, stepMotion ? 0.08 : 1.0);
            lookTarget.lerp(new THREE.Vector3(0, 3.8, -36), stepMotion ? 0.08 : 1.0);
            cameraRef.current.lookAt(lookTarget);
          }
        }
      }

      rendererRef.current?.render(scene, camera);
    };

    const animate = () => {
      if (document.hidden || reducedMotionRef.current) {
        animFrameRef.current = null;
        return;
      }
      renderFrame(true);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !reducedMotionRef.current && animFrameRef.current === null) {
        clock.getDelta();
        animate();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!reducedMotionRef.current) {
      animate();
    } else {
      renderFrame(false);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });

      if (rendererRef.current?.domElement && rendererRef.current.domElement.parentNode === container) {
        container.removeChild(rendererRef.current.domElement);
      }
      rendererRef.current?.dispose();
    };
  }, [webglSupported]);

  // Trigger a single redraw when reducedMotion is enabled and scene/building changes
  useEffect(() => {
    if (!webglSupported || !reducedMotion) return;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const renderer = rendererRef.current;
    if (!scene || !camera || !renderer) return;

    if (berhampurGateRef.current) berhampurGateRef.current.visible = currentScene === 1;
    if (nitwGateRef.current) nitwGateRef.current.visible = currentScene === 3;
    if (campusBuildingsGroupRef.current) campusBuildingsGroupRef.current.visible = currentScene === 4;

    if (currentScene === 4 && jeepGroupRef.current) {
      jeepGroupRef.current.position.set(0, -100, 0);
      if (activeBuilding === "egqar") {
        camera.position.set(-17.5, 3.8, -11.5);
        camera.lookAt(-27, 4.2, -22);
      } else if (activeBuilding === "civicpulse") {
        camera.position.set(17.5, 3.8, -11.5);
        camera.lookAt(27, 4.2, -22);
      } else if (activeBuilding === "iot-ddos") {
        camera.position.set(-13.5, 3.8, -38.5);
        camera.lookAt(-21, 4.2, -50);
      } else if (activeBuilding === "ledgerguard") {
        camera.position.set(13.5, 3.8, -38.5);
        camera.lookAt(21, 4.2, -50);
      } else {
        camera.position.set(0, camera.aspect < 1.1 ? 15 : 10.5, camera.aspect < 1.1 ? 28 : 16);
        camera.lookAt(0, 3.8, -36);
      }
    }
    renderer.render(scene, camera);
  }, [webglSupported, reducedMotion, currentScene, activeBuilding]);

  // 2D Fallback
  useEffect(() => {
    if (webglSupported) return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let angle = 0;

    const render2D = () => {
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;

      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = Math.min(cx, cy) * 0.7;

      ctx.strokeStyle = "rgba(22, 163, 74, 0.25)";
      ctx.lineWidth = 1.5;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius * r) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!reducedMotion) {
        angle += 0.02;
      }
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, angle, angle + 0.35);
      ctx.closePath();
      const gradient = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
      gradient.addColorStop(0, "rgba(22, 163, 74, 0.35)");
      gradient.addColorStop(1, "rgba(22, 163, 74, 0.0)");
      ctx.fillStyle = gradient;
      ctx.fill();

      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px monospace";
      ctx.fillText("LOCATION: NITW CAMPUS // 4 PROJECT BUILDINGS", 24, 36);
      ctx.fillText("1. EGQAR LAB   2. CIVICPULSE   3. IOT-DDOS OPS   4. LEDGERGUARD AI", 24, 58);

      if (!reducedMotion) {
        animId = requestAnimationFrame(render2D);
      }
    };

    render2D();
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [webglSupported, currentScene, reducedMotion]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none select-none z-0">
      {webglSupported ? (
        <div ref={containerRef} className="w-full h-full pointer-events-auto" />
      ) : (
        <canvas ref={fallbackCanvasRef} className="w-full h-full pointer-events-auto" />
      )}

      {/* Floating 3D Building Hover Tooltip */}
      {isInteractive && currentScene === 4 && hoveredBuildingTitle && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 pointer-events-none z-30 animate-bounce">
          <div className="px-4 py-2 rounded-xl bg-slate-900/90 text-white font-mono text-xs font-bold tracking-wider border border-emerald-400 shadow-xl flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>CLICK TO ENTER: {hoveredBuildingTitle}</span>
          </div>
        </div>
      )}
    </div>
  );
};
