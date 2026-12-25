import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface NightDriveCanvasProps {
  scrollProgress: number;
  reducedMotion: boolean;
  onReady?: () => void;
}

function createRadialGlowTexture(
  innerColor: string,
  midColor: string,
  outerColor: string,
  size = 256
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 2, half, half, half);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.35, midColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural equirectangular environment texture so metallic clearcoat bodywork,
 * tinted glass, and wet asphalt tire grooves catch real moonlight & amber horizon reflections.
 */
function createNightEnvironmentTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0.0, "#050914");
    sky.addColorStop(0.38, "#0b1a34");
    sky.addColorStop(0.49, "#1b365d");
    sky.addColorStop(0.52, "#0d1729");
    sky.addColorStop(1.0, "#040710");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 256);

    // Moon specular reflection lobe in upper sky
    const moonSpec = ctx.createRadialGradient(340, 68, 4, 340, 68, 56);
    moonSpec.addColorStop(0, "rgba(244, 247, 252, 0.95)");
    moonSpec.addColorStop(0.3, "rgba(201, 217, 240, 0.42)");
    moonSpec.addColorStop(1, "rgba(16, 36, 61, 0)");
    ctx.fillStyle = moonSpec;
    ctx.fillRect(280, 10, 120, 120);

    // Warm golden streetlight horizon reflections around flanks
    [76, 178, 295, 422].forEach((hx) => {
      const amber = ctx.createRadialGradient(hx, 124, 2, hx, 124, 32);
      amber.addColorStop(0, "rgba(245, 189, 103, 0.65)");
      amber.addColorStop(0.45, "rgba(245, 189, 103, 0.16)");
      amber.addColorStop(1, "rgba(16, 36, 61, 0)");
      ctx.fillStyle = amber;
      ctx.fillRect(hx - 35, 90, 70, 70);
    });

    // Cool cyan city rim sheen along horizon
    const cyan = ctx.createLinearGradient(0, 114, 0, 134);
    cyan.addColorStop(0, "rgba(112, 214, 255, 0)");
    cyan.addColorStop(0.5, "rgba(112, 214, 255, 0.22)");
    cyan.addColorStop(1, "rgba(112, 214, 255, 0)");
    ctx.fillStyle = cyan;
    ctx.fillRect(0, 114, 512, 20);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMoonTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(220, 210, 30, 256, 256, 256);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.65, "#e6eefb");
    grad.addColorStop(1, "#c4d5ef");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const maria: [number, number, number, number][] = [
      [185, 190, 68, 0.11],
      [300, 175, 52, 0.09],
      [255, 295, 76, 0.09],
      [155, 315, 42, 0.07],
      [345, 275, 46, 0.08],
      [215, 130, 36, 0.06]
    ];
    maria.forEach(([x, y, r, alpha]) => {
      const mGrad = ctx.createRadialGradient(x, y, 4, x, y, r);
      mGrad.addColorStop(0, `rgba(110, 134, 168, ${alpha})`);
      mGrad.addColorStop(1, "rgba(110, 134, 168, 0)");
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAsphaltTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = 256;
  colorCanvas.height = 256;
  const cCtx = colorCanvas.getContext("2d");

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = 256;
  roughCanvas.height = 256;
  const rCtx = roughCanvas.getContext("2d");

  if (cCtx && rCtx) {
    cCtx.fillStyle = "#0a111e";
    cCtx.fillRect(0, 0, 256, 256);

    rCtx.fillStyle = "rgb(112, 112, 112)";
    rCtx.fillRect(0, 0, 256, 256);

    // Glossy damp tire grooves in driving lanes so streetlights & moon shimmer cleanly
    [48, 86, 170, 208].forEach((gx) => {
      const grooveGrad = rCtx.createLinearGradient(gx - 18, 0, gx + 18, 0);
      grooveGrad.addColorStop(0, "rgba(42, 42, 42, 0)");
      grooveGrad.addColorStop(0.5, "rgba(38, 38, 38, 0.92)");
      grooveGrad.addColorStop(1, "rgba(42, 42, 42, 0)");
      rCtx.fillStyle = grooveGrad;
      rCtx.fillRect(gx - 18, 0, 36, 256);
    });

    for (let i = 0; i < 4200; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137 + Math.floor(i / 256) * 19) % 256;
      const v = 12 + (i % 18);
      cCtx.fillStyle = `rgb(${v}, ${v + 6}, ${v + 15})`;
      cCtx.fillRect(x, y, 2, 2);

      const rv = 48 + (i % 55);
      rCtx.fillStyle = `rgba(${rv}, ${rv}, ${rv}, 0.35)`;
      rCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 48);
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 48);
  roughnessMap.needsUpdate = true;

  return { map, roughnessMap };
}

function createSkylineFacadeTexture(seed: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#060e1f";
    ctx.fillRect(0, 0, 128, 256);

    const cols = 8;
    const rows = 26;
    for (let r = 2; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        const hash = Math.abs(Math.sin((r * 31 + c * 17 + seed * 13) * 12.9898) * 43758.5453) % 1;
        if (hash > 0.64) {
          ctx.fillStyle =
            hash > 0.88
              ? "rgba(245, 189, 103, 0.78)"
              : hash > 0.75
              ? "rgba(112, 214, 255, 0.48)"
              : "rgba(201, 217, 240, 0.25)";
          ctx.fillRect(c * 15 + 3, r * 9 + 4, 8, 4);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createMountainRidge(
  width: number,
  maxHeight: number,
  zPos: number,
  color: number,
  seed: number
): THREE.Mesh {
  const segments = 72;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = (t - 0.5) * width;
    const centerDip = Math.min(1, Math.abs(x) / 38);
    const ridge =
      (Math.sin(t * Math.PI * 5 + seed) * 0.45 +
        Math.cos(t * Math.PI * 11 + seed * 2.1) * 0.3 +
        Math.sin(t * Math.PI * 21 + seed * 0.7) * 0.15 +
        0.55) *
      maxHeight *
      (0.24 + 0.76 * centerDip);

    positions.push(x, -1, 0);
    positions.push(x, Math.max(1.5, ridge), 0);

    if (i < segments) {
      const b0 = i * 2;
      const t0 = b0 + 1;
      const b1 = b0 + 2;
      const t1 = b0 + 3;
      indices.push(b0, b1, t0);
      indices.push(t0, b1, t1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, zPos);
  return mesh;
}

function createSportsCoupe(
  glowTex: THREE.CanvasTexture,
  headBeamTex: THREE.CanvasTexture,
  brakeReflectionTex: THREE.CanvasTexture
): {
  group: THREE.Group;
  wheels: THREE.Group[];
  tailBarMat: THREE.MeshBasicMaterial;
  redGlowMat: THREE.MeshBasicMaterial;
  rearAsphaltGlow: THREE.PointLight;
  brakeStreakMat: THREE.MeshBasicMaterial;
} {
  const car = new THREE.Group();
  const wheels: THREE.Group[] = [];

  // 1. Wide sculpted lower chassis (-x = front nose toward -Z, +x = rear tail toward +Z)
  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-2.38, 0.22);
  lowerShape.lineTo(-2.43, 0.41);
  lowerShape.lineTo(-2.16, 0.63);
  lowerShape.lineTo(-0.95, 0.79);
  lowerShape.lineTo(1.58, 0.88);
  lowerShape.lineTo(2.26, 0.91);
  lowerShape.lineTo(2.38, 0.86);
  lowerShape.lineTo(2.41, 0.46);
  lowerShape.lineTo(2.25, 0.22);
  lowerShape.closePath();

  const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 5,
    curveSegments: 12
  });
  lowerGeo.translate(0, 0, -0.89);
  lowerGeo.rotateY(-Math.PI / 2);
  lowerGeo.computeVertexNormals();

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c1629,
    metalness: 0.85,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 1.0
  });
  const lowerBody = new THREE.Mesh(lowerGeo, paintMat);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  car.add(lowerBody);

  // 2. Muscular tapered rear quarter haunches & front fenders
  const rearHaunchGeo = new THREE.CylinderGeometry(0.42, 0.48, 1.38, 16);
  rearHaunchGeo.rotateX(Math.PI / 2);
  [-0.78, 0.78].forEach((hx) => {
    const haunch = new THREE.Mesh(rearHaunchGeo, paintMat);
    haunch.scale.set(0.65, 0.85, 1.0);
    haunch.position.set(hx, 0.62, 1.38);
    car.add(haunch);
  });

  const frontFenderGeo = new THREE.CylinderGeometry(0.36, 0.42, 1.15, 14);
  frontFenderGeo.rotateX(Math.PI / 2);
  [-0.77, 0.77].forEach((fx) => {
    const fender = new THREE.Mesh(frontFenderGeo, paintMat);
    fender.scale.set(0.62, 0.72, 1.0);
    fender.position.set(fx, 0.52, -1.42);
    car.add(fender);
  });

  // 3. Tapered fastback roof pillars + tinted glass cabin (tumblehome realism)
  const cabinRoofShape = new THREE.Shape();
  cabinRoofShape.moveTo(-0.82, 0.78);
  cabinRoofShape.lineTo(-0.14, 1.24);
  cabinRoofShape.lineTo(0.48, 1.23);
  cabinRoofShape.lineTo(1.56, 0.88);
  cabinRoofShape.lineTo(1.42, 0.78);
  cabinRoofShape.closePath();

  const cabinFrameGeo = new THREE.ExtrudeGeometry(cabinRoofShape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.04,
    bevelSegments: 3
  });
  cabinFrameGeo.translate(0, 0, -0.69);
  cabinFrameGeo.rotateY(-Math.PI / 2);

  const cabinFrame = new THREE.Mesh(cabinFrameGeo, paintMat);
  car.add(cabinFrame);

  const glassGeo = new THREE.ExtrudeGeometry(cabinRoofShape, {
    depth: 1.26,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2
  });
  glassGeo.translate(0, 0, -0.63);
  glassGeo.rotateY(-Math.PI / 2);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x050b16,
    metalness: 0.92,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03
  });
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.y = 0.022;
  glassMesh.scale.set(0.96, 1.0, 0.98);
  car.add(glassMesh);

  // Subtle integrated rear ducktail spoiler
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.045, 0.22), paintMat);
  spoiler.position.set(0, 0.92, 2.28);
  spoiler.rotation.x = -0.18;
  car.add(spoiler);

  // Side mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.24, 0.075, 0.14);
  [-0.96, 0.96].forEach((mx) => {
    const mirror = new THREE.Mesh(mirrorGeo, paintMat);
    mirror.position.set(mx, 0.84, -0.55);
    car.add(mirror);
  });

  // 4. Lower matte-carbon rear diffuser, vertical fins & dual brushed-chrome exhausts
  const diffuserMat = new THREE.MeshStandardMaterial({
    color: 0x050811,
    roughness: 0.65,
    metalness: 0.35
  });
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 0.14), diffuserMat);
  diffuser.position.set(0, 0.3, 2.42);
  car.add(diffuser);

  [-0.36, -0.12, 0.12, 0.36].forEach((fx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 0.18), diffuserMat);
    fin.position.set(fx, 0.27, 2.45);
    car.add(fin);
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x9db2ce,
    metalness: 0.95,
    roughness: 0.15
  });
  const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14);
  [-0.64, 0.64].forEach((ex) => {
    const exhaust = new THREE.Mesh(exhaustGeo, chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(ex, 0.29, 2.47);
    car.add(exhaust);
  });

  // Minimalist warm-silver license plate pocket glow
  const plateGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x16243a })
  );
  plateGlow.position.set(0, 0.52, 2.47);
  car.add(plateGlow);

  // 5. Precision Red LED Taillight Signature (red used exclusively for vehicle lights)
  const tailBarMat = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.038, 0.04), tailBarMat);
  tailBar.position.set(0, 0.72, 2.47);
  car.add(tailBar);

  [-0.76, 0.76].forEach((tx) => {
    const outerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.05), tailBarMat);
    outerBlade.position.set(tx, 0.72, 2.475);
    car.add(outerBlade);

    const lowerAccent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.024, 0.04), tailBarMat);
    lowerAccent.position.set(tx, 0.66, 2.475);
    car.add(lowerAccent);
  });

  const redGlowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xff2434,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  [-0.74, 0.74].forEach((tx) => {
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), redGlowMat);
    halo.position.set(tx, 0.72, 2.51);
    car.add(halo);
  });

  // Elongated wet-asphalt red taillight reflection trailing behind bumper
  const brakeStreakMat = new THREE.MeshBasicMaterial({
    map: brakeReflectionTex,
    color: 0xff2434,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const brakeStreak = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.4), brakeStreakMat);
  brakeStreak.rotation.x = -Math.PI / 2;
  brakeStreak.position.set(0, 0.024, 4.55);
  car.add(brakeStreak);

  const rearAsphaltGlow = new THREE.PointLight(0xff2b3a, 2.4, 8.5, 1.7);
  rearAsphaltGlow.position.set(0, 0.55, 2.95);
  car.add(rearAsphaltGlow);

  // 6. Forward Headlights & Soft Ground Light Cones
  const headMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fc });
  [-0.7, 0.7].forEach((hx) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.05), headMat);
    lamp.position.set(hx, 0.53, -2.46);
    car.add(lamp);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xd8e6fa,
    transparent: true,
    opacity: 0.26,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  [-0.58, 0.58].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 16.5), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(bx, 0.028, -10.6);
    car.add(beam);
  });

  const headLightSpot = new THREE.PointLight(0xdceaff, 3.8, 28, 1.6);
  headLightSpot.position.set(0, 0.9, -4.4);
  car.add(headLightSpot);

  // Ground contact shadow oval
  const underShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 5.0),
    new THREE.MeshBasicMaterial({
      color: 0x010308,
      transparent: true,
      opacity: 0.8,
      depthWrite: false
    })
  );
  underShadow.rotation.x = -Math.PI / 2;
  underShadow.position.set(0, 0.014, 0);
  car.add(underShadow);

  // 7. Wheel Wells, Disc Brakes & Multi-Spoke Alloy Wheels
  const wellGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.34, 16);
  wellGeo.rotateZ(Math.PI / 2);
  const wellMat = new THREE.MeshBasicMaterial({ color: 0x020409 });

  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 26);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0c111a, roughness: 0.88, metalness: 0.1 });
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.29, 20);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xadc2dc, metalness: 0.9, roughness: 0.18 });
  const discGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 16);
  const discMat = new THREE.MeshStandardMaterial({ color: 0x3a485d, metalness: 0.8, roughness: 0.35 });
  const spokeGeo = new THREE.BoxGeometry(0.3, 0.028, 0.44);

  const wheelCoords: [number, number, number][] = [
    [-0.95, 0.36, -1.44],
    [0.95, 0.36, -1.44],
    [-0.95, 0.36, 1.42],
    [0.95, 0.36, 1.42]
  ];

  wheelCoords.forEach(([wx, wy, wz]) => {
    // Dark inner wheel well liner so background never bleeds behind tires
    const liner = new THREE.Mesh(wellGeo, wellMat);
    liner.position.set(wx > 0 ? wx - 0.06 : wx + 0.06, wy + 0.02, wz);
    car.add(liner);

    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
    tire.castShadow = true;
    wheelGroup.add(tire);

    const disc = new THREE.Mesh(discGeo, discMat);
    disc.rotation.z = Math.PI / 2;
    wheelGroup.add(disc);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    wheelGroup.add(rim);

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(spokeGeo, rimMat);
      spoke.rotation.x = (s * Math.PI) / 5;
      wheelGroup.add(spoke);
    }

    wheelGroup.position.set(wx, wy, wz);
    car.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  return {
    group: car,
    wheels,
    tailBarMat,
    redGlowMat,
    rearAsphaltGlow,
    brakeStreakMat
  };
}

export function NightDriveCanvas({
  scrollProgress,
  reducedMotion,
  onReady
}: NightDriveCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const [webglActive, setWebglActive] = useState<boolean>(true);

  const scrollRef = useRef<number>(scrollProgress);
  const reducedMotionRef = useRef<boolean>(reducedMotion);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const onReadyRef = useRef(onReady);

  useEffect(() => {
    scrollRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  // Subtle cursor parallax on desktop mouse movement
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, []);

  // Three.js WebGL Midnight Scene
  useEffect(() => {
    if (!webglActive || !containerRef.current) return;
    const container = containerRef.current;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance",
        alpha: false
      });
    } catch {
      setWebglActive(false);
      return;
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglActive(false);
    };
    renderer.domElement.addEventListener("webglcontextlost", handleContextLost);

    const texturesToDispose: THREE.Texture[] = [];
    const registerTex = <T extends THREE.Texture>(tex: T): T => {
      texturesToDispose.push(tex);
      return tex;
    };

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const isMobile = width < 768;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x071124, 0.0078);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 440);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // PMREM Environment Map for real PBR reflections on coupe clearcoat, glass, and wet asphalt
    const envTex = registerTex(createNightEnvironmentTexture());
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();
    const pmremRT = pmremGenerator.fromEquirectangular(envTex);
    scene.environment = pmremRT.texture;
    scene.environmentIntensity = 1.15;

    // Midnight Sky Dome
    const skyCanvas = document.createElement("canvas");
    skyCanvas.width = 512;
    skyCanvas.height = 256;
    const skyCtx = skyCanvas.getContext("2d");
    if (skyCtx) {
      const grad = skyCtx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0.0, "#040711");
      grad.addColorStop(0.42, "#060d1f");
      grad.addColorStop(0.76, "#0c1c36");
      grad.addColorStop(1.0, "#142a4b");
      skyCtx.fillStyle = grad;
      skyCtx.fillRect(0, 0, 512, 256);
    }
    const skyTex = registerTex(new THREE.CanvasTexture(skyCanvas));
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(280, 28, 16),
        new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
      )
    );

    // Starfield (subtle dual-layer gentle twinkle)
    const createStarLayer = (count: number, size: number, seedOffset: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const u = Math.abs(Math.sin((i + seedOffset) * 12.9898) * 43758.5453) % 1;
        const v = Math.abs(Math.sin((i + seedOffset) * 78.233) * 19341.123) % 1;
        const theta = u * Math.PI * 2;
        const phi = Math.acos(0.18 + v * 0.82);
        const r = 225;
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.cos(phi);
        positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.PointsMaterial({
        color: 0xc9d9f0,
        size,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.72,
        fog: false
      });
      return { points: new THREE.Points(geo, mat), mat };
    };

    const starCount = isMobile ? 120 : 250;
    const starLayerA = createStarLayer(starCount, 1.5, 11);
    const starLayerB = createStarLayer(Math.floor(starCount * 0.6), 2.1, 97);
    scene.add(starLayerA.points);
    scene.add(starLayerB.points);

    // Full Moon (Chandni Raat)
    const moonGroup = new THREE.Group();
    const moonTex = registerTex(createMoonTexture());
    moonGroup.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(7.2, 32, 32),
        new THREE.MeshBasicMaterial({ map: moonTex, fog: false })
      )
    );

    const moonHaloTex = registerTex(
      createRadialGlowTexture(
        "rgba(244, 247, 252, 0.56)",
        "rgba(201, 217, 240, 0.22)",
        "rgba(5, 9, 20, 0)"
      )
    );
    moonGroup.add(
      new THREE.Mesh(
        new THREE.PlaneGeometry(36, 36),
        new THREE.MeshBasicMaterial({
          map: moonHaloTex,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          fog: false
        })
      )
    );

    const moonOuterHaloTex = registerTex(
      createRadialGlowTexture(
        "rgba(112, 214, 255, 0.14)",
        "rgba(201, 217, 240, 0.08)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const moonOuterHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(82, 82),
      new THREE.MeshBasicMaterial({
        map: moonOuterHaloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    );
    moonOuterHalo.position.z = -1;
    moonGroup.add(moonOuterHalo);
    moonGroup.position.set(isMobile ? 16 : 42, 33, -168);
    scene.add(moonGroup);

    // Midnight Atmospheric Lights
    scene.add(new THREE.HemisphereLight(0x4c76ad, 0x050914, 0.78));

    const moonLight = new THREE.DirectionalLight(0xc9d9f0, 1.55);
    moonLight.position.set(22, 36, -78);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = isMobile ? 512 : 1024;
    moonLight.shadow.mapSize.height = isMobile ? 512 : 1024;
    moonLight.shadow.camera.left = -18;
    moonLight.shadow.camera.right = 18;
    moonLight.shadow.camera.top = 18;
    moonLight.shadow.camera.bottom = -18;
    scene.add(moonLight);

    const rimFill = new THREE.DirectionalLight(0x70d6ff, 0.48);
    rimFill.position.set(-22, 12, 18);
    scene.add(rimFill);

    // Distant Layered Mountains behind Skyline
    scene.add(createMountainRidge(350, 25, -184, 0x071224, 1.2));
    scene.add(createMountainRidge(310, 16, -164, 0x0a1830, 3.8));

    // Futuristic 2-Tier City Skyline + Horizon Urban Light Mist
    const skylineGroup = new THREE.Group();
    const cityGlowTex = registerTex(
      createRadialGlowTexture(
        "rgba(245, 189, 103, 0.22)",
        "rgba(16, 36, 61, 0.24)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const cityHorizonMist = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 48),
      new THREE.MeshBasicMaterial({
        map: cityGlowTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    cityHorizonMist.position.set(0, 12, -148);
    skylineGroup.add(cityHorizonMist);

    const facadeTexA = registerTex(createSkylineFacadeTexture(1));
    const facadeTexB = registerTex(createSkylineFacadeTexture(7));
    const spireBeacons: THREE.MeshBasicMaterial[] = [];

    const towerSpecs: [number, number, number, number, boolean][] = [
      [-68, 22, 8.5, -142, false],
      [-55, 36, 9, -146, true],
      [-43, 21, 7.5, -135, false],
      [-31, 46, 9.5, -148, true],
      [-20, 29, 7, -139, false],
      [-14, 17, 6, -132, false],
      [14, 19, 6.2, -133, false],
      [20, 31, 7.5, -140, false],
      [31, 50, 9.5, -149, true],
      [43, 26, 7.5, -136, false],
      [56, 39, 9, -144, true],
      [69, 23, 8, -137, false]
    ];

    towerSpecs.forEach(([tx, th, tw, tz, hasCrown], idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x091529,
        map: idx % 2 === 0 ? facadeTexA : facadeTexB,
        emissive: 0x10243d,
        emissiveMap: idx % 2 === 0 ? facadeTexA : facadeTexB,
        emissiveIntensity: 0.78,
        roughness: 0.48,
        metalness: 0.45
      });
      const tower = new THREE.Mesh(new THREE.BoxGeometry(tw, th, tw * 0.9), mat);
      tower.position.set(tx, th / 2 - 1, tz);
      skylineGroup.add(tower);

      if (hasCrown) {
        const crownMat = new THREE.MeshBasicMaterial({
          color: idx % 2 === 0 ? 0xf5bd67 : 0x70d6ff
        });
        const crown = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.88, 0.45, tw * 0.8), crownMat);
        crown.position.set(tx, th - 1.2, tz);
        skylineGroup.add(crown);

        const spire = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.25, 7, 6),
          new THREE.MeshBasicMaterial({ color: 0x1e3a62 })
        );
        spire.position.set(tx, th + 2.5, tz);
        skylineGroup.add(spire);

        const beaconMat = new THREE.MeshBasicMaterial({
          color: 0xf5bd67,
          transparent: true,
          opacity: 0.75
        });
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), beaconMat);
        beacon.position.set(tx, th + 6.1, tz);
        skylineGroup.add(beacon);
        spireBeacons.push(beaconMat);
      }
    });
    scene.add(skylineGroup);

    // Dark Ground Plane
    const terrain = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 340),
      new THREE.MeshStandardMaterial({ color: 0x050914, roughness: 0.96, metalness: 0.04 })
    );
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(0, -0.04, -75);
    scene.add(terrain);

    // Reflective Wet-Sheen Asphalt Highway
    const { map: asphaltMap, roughnessMap: asphaltRough } = createAsphaltTextures();
    registerTex(asphaltMap);
    registerTex(asphaltRough);

    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x0d1524,
      map: asphaltMap,
      roughnessMap: asphaltRough,
      roughness: 0.55,
      metalness: 0.42,
      envMapIntensity: 1.35
    });
    const road = new THREE.Mesh(new THREE.PlaneGeometry(16, 260), roadMat);
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, -70);
    road.receiveShadow = true;
    scene.add(road);

    // Continuous Shoulder Lines & Subtle Highway Guardrails
    const shoulderMat = new THREE.MeshBasicMaterial({
      color: 0xc9d9f0,
      transparent: true,
      opacity: 0.34
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x16243a,
      metalness: 0.75,
      roughness: 0.32
    });
    [-1, 1].forEach((side) => {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 260), shoulderMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(side * 7.1, 0.012, -70);
      scene.add(strip);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 260), railMat);
      rail.position.set(side * 7.95, 0.48, -70);
      scene.add(rail);
    });

    // Animated Highway Markings & Cat-Eye Shoulder Reflectors
    const dashMat = new THREE.MeshBasicMaterial({
      color: 0xc9d9f0,
      transparent: true,
      opacity: 0.6
    });
    const amberCenterMat = new THREE.MeshBasicMaterial({
      color: 0xf5bd67,
      transparent: true,
      opacity: 0.74
    });
    const catEyeMat = new THREE.MeshBasicMaterial({ color: 0xf5bd67 });
    const dashGeo = new THREE.PlaneGeometry(0.16, 3.6);
    const catEyeGeo = new THREE.BoxGeometry(0.14, 0.05, 0.24);
    const dashes: THREE.Mesh[] = [];
    const catEyes: THREE.Mesh[] = [];
    const dashLoopLen = 190;
    const dashCount = 19;

    for (let i = 0; i < dashCount; i++) {
      const z = -150 + i * (dashLoopLen / dashCount);
      [-2.4, 2.4].forEach((lx) => {
        const dash = new THREE.Mesh(dashGeo, dashMat);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(lx, 0.015, z);
        scene.add(dash);
        dashes.push(dash);
      });

      const centerDash = new THREE.Mesh(dashGeo, amberCenterMat);
      centerDash.rotation.x = -Math.PI / 2;
      centerDash.position.set(0, 0.015, z);
      scene.add(centerDash);
      dashes.push(centerDash);

      [-7.15, 7.15].forEach((cx) => {
        const stud = new THREE.Mesh(catEyeGeo, catEyeMat);
        stud.position.set(cx, 0.025, z);
        scene.add(stud);
        catEyes.push(stud);
      });
    }

    // Passing Roadside Streetlights with Golden Luminaires & Road Pools
    const lampGlowTex = registerTex(
      createRadialGlowTexture(
        "rgba(245, 189, 103, 0.88)",
        "rgba(245, 189, 103, 0.25)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const asphaltPoolTex = registerTex(
      createRadialGlowTexture(
        "rgba(245, 189, 103, 0.36)",
        "rgba(245, 189, 103, 0.12)",
        "rgba(5, 9, 20, 0)"
      )
    );

    const poleMat = new THREE.MeshStandardMaterial({ color: 0x162236, metalness: 0.78, roughness: 0.28 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfde2a8 });
    const lampHaloMat = new THREE.MeshBasicMaterial({
      map: lampGlowTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const poolMat = new THREE.MeshBasicMaterial({
      map: asphaltPoolTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const poleGeo = new THREE.CylinderGeometry(0.06, 0.1, 6.2, 8);
    const armGeo = new THREE.BoxGeometry(1.9, 0.08, 0.08);
    const bulbGeo = new THREE.BoxGeometry(0.45, 0.1, 0.2);

    const streetlightPairs: THREE.Group[] = [];
    const lampSpacing = 22;
    const lampCount = isMobile ? 7 : 9;

    for (let i = 0; i < lampCount; i++) {
      const pair = new THREE.Group();
      [-1, 1].forEach((side) => {
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.set(side * 8.4, 3.1, 0);
        pair.add(pole);

        const arm = new THREE.Mesh(armGeo, poleMat);
        arm.position.set(side * 7.55, 6.1, 0);
        pair.add(arm);

        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.set(side * 6.75, 6.02, 0);
        pair.add(bulb);

        const halo = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), lampHaloMat);
        halo.position.set(side * 6.75, 5.95, 0.08);
        pair.add(halo);

        const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 12.2), poolMat);
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(side * 5.1, 0.018, 0);
        pair.add(pool);
      });

      pair.position.z = -150 + i * lampSpacing;
      scene.add(pair);
      streetlightPairs.push(pair);
    }

    // Two pooled dynamic golden PointLights for sliding car reflections
    const overheadAmberLights = [
      new THREE.PointLight(0xf5bd67, 8.2, 29, 1.5),
      new THREE.PointLight(0xf5bd67, 8.2, 29, 1.5)
    ];
    overheadAmberLights.forEach((l) => scene.add(l));

    // Roadside Tree Silhouettes
    const treeSilhouetteMat = new THREE.MeshStandardMaterial({ color: 0x06101c, roughness: 0.92 });
    const treeConeGeo = new THREE.ConeGeometry(1.7, 5.5, 7);
    const trees: THREE.Mesh[] = [];
    const treeCount = isMobile ? 10 : 18;
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tree = new THREE.Mesh(treeConeGeo, treeSilhouetteMat);
      const scale = 0.85 + (i % 4) * 0.28;
      tree.scale.set(scale, scale, scale);
      tree.position.set(side * (12.8 + (i % 3) * 3.4), 2.5 * scale, -155 + i * 10.5);
      scene.add(tree);
      trees.push(tree);
    }

    // Subtle Atmospheric Dust Motes in Night Air
    const moteCount = isMobile ? 0 : 24;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (((i * 47) % 20) - 10) * 1.1;
      motePositions[i * 3 + 1] = 0.6 + ((i * 23) % 45) * 0.08;
      motePositions[i * 3 + 2] = -60 + i * 3.2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePositions, 3));
    const moteMat = new THREE.PointsMaterial({
      color: 0xc9d9f0,
      size: 1.8,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.14
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    if (moteCount > 0) scene.add(motes);

    // Hero Sports Coupe
    const glowTex = registerTex(
      createRadialGlowTexture(
        "rgba(255, 68, 80, 0.9)",
        "rgba(255, 36, 52, 0.35)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const headBeamTex = registerTex(
      createRadialGlowTexture(
        "rgba(201, 217, 240, 0.44)",
        "rgba(112, 214, 255, 0.14)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const brakeReflectionTex = registerTex(
      createRadialGlowTexture(
        "rgba(255, 38, 54, 0.65)",
        "rgba(255, 36, 52, 0.22)",
        "rgba(5, 9, 20, 0)"
      )
    );
    const coupe = createSportsCoupe(glowTex, headBeamTex, brakeReflectionTex);
    coupe.group.position.set(1.2, 0, 0);
    scene.add(coupe.group);

    // Resize Handling
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // Animation Loop
    const clock = new THREE.Clock();
    let animId: number | null = null;
    const targetCamPos = new THREE.Vector3();
    const currentCamLook = new THREE.Vector3(0.55, 1.35, -26);
    const targetCamLook = new THREE.Vector3();
    let hasSignaledReady = false;

    const renderFrame = (animateMotion: boolean) => {
      const delta = animateMotion ? Math.min(clock.getDelta(), 0.05) : 0;
      const time = animateMotion ? clock.getElapsedTime() : 0;
      const progress = scrollRef.current;

      if (animateMotion) {
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;
      }

      // Smooth speed curve: energetic highway cruise -> serene slowdown at final city overlook
      const speed = progress < 0.72 ? 27 + Math.sin(progress * Math.PI) * 5 : 27 - (progress - 0.72) * 58;
      const clampedSpeed = Math.max(10, speed);

      // Brake light intensification when slowing near the final overlook
      const brakeFactor = progress > 0.74 ? Math.min(1, (progress - 0.74) / 0.24) : 0;
      coupe.tailBarMat.color.setRGB(1, 0.16 + brakeFactor * 0.1, 0.22 + brakeFactor * 0.08);
      coupe.redGlowMat.opacity = 0.56 + brakeFactor * 0.28;
      coupe.brakeStreakMat.opacity = 0.22 + brakeFactor * 0.2;
      coupe.rearAsphaltGlow.intensity = 2.4 + brakeFactor * 1.8;

      if (animateMotion) {
        asphaltMap.offset.y -= clampedSpeed * delta * 0.18;
        asphaltRough.offset.y -= clampedSpeed * delta * 0.18;

        dashes.forEach((d) => {
          d.position.z += clampedSpeed * delta;
          if (d.position.z > 24) d.position.z -= dashLoopLen;
        });

        catEyes.forEach((s) => {
          s.position.z += clampedSpeed * delta;
          if (s.position.z > 24) s.position.z -= dashLoopLen;
        });

        const totalLampSpan = lampCount * lampSpacing;
        streetlightPairs.forEach((pair) => {
          pair.position.z += clampedSpeed * delta;
          if (pair.position.z > 24) pair.position.z -= totalLampSpan;
        });

        trees.forEach((tree) => {
          tree.position.z += clampedSpeed * delta;
          if (tree.position.z > 24) tree.position.z -= treeCount * 10.5;
        });

        if (moteCount > 0) {
          const posAttr = moteGeo.getAttribute("position") as THREE.BufferAttribute;
          for (let i = 0; i < moteCount; i++) {
            let mz = posAttr.getZ(i) + clampedSpeed * 0.65 * delta;
            if (mz > 14) mz -= 76;
            posAttr.setZ(i, mz);
          }
          posAttr.needsUpdate = true;
        }

        coupe.wheels.forEach((wheel) => {
          wheel.rotation.x -= (clampedSpeed * delta) / 0.36;
        });

        // Subtle suspension & lane breathing
        coupe.group.position.y = Math.sin(time * 3.1) * 0.011;
        coupe.group.position.x = 1.2 + Math.sin(time * 0.52) * 0.075 - mouseRef.current.x * 0.14;
        coupe.group.rotation.z = -mouseRef.current.x * 0.018;
        coupe.group.rotation.y = Math.sin(time * 0.52) * 0.011 - mouseRef.current.x * 0.024;

        starLayerA.mat.opacity = 0.62 + Math.sin(time * 0.85) * 0.14;
        starLayerB.mat.opacity = 0.58 + Math.cos(time * 1.2) * 0.16;

        spireBeacons.forEach((bm, idx) => {
          bm.opacity = 0.45 + 0.4 * Math.sin(time * 1.4 + idx * 1.1);
        });
      }

      // Track nearest 2 streetlight pairs for sliding overhead amber reflections
      const sortedPairs = [...streetlightPairs].sort(
        (a, b) => Math.abs(a.position.z) - Math.abs(b.position.z)
      );
      if (sortedPairs[0]) {
        overheadAmberLights[0].position.set(-4.5, 5.4, sortedPairs[0].position.z);
      }
      if (sortedPairs[1]) {
        overheadAmberLights[1].position.set(4.5, 5.4, sortedPairs[1].position.z);
      }

      // Approach futuristic city skyline smoothly on scroll
      skylineGroup.position.z = progress * 36;

      // Rear-three-quarter Hero camera evolving smoothly into elevated city overlook
      const narrow = camera.aspect < 1.0;
      const baseCamX = narrow ? -0.35 : -2.25;
      const baseCamY = narrow ? 2.25 : 1.68;
      const baseCamZ = narrow ? 8.8 : 6.95;

      targetCamPos.set(
        baseCamX + mouseRef.current.x * 0.45 + progress * 1.1,
        baseCamY + mouseRef.current.y * 0.22 + progress * 1.35,
        baseCamZ + progress * 2.4
      );

      targetCamLook.set(
        (narrow ? 0.2 : 0.65) + mouseRef.current.x * 0.32 - progress * 0.4,
        1.32 + progress * 1.35,
        -26 + progress * 7
      );

      if (animateMotion) {
        camera.position.lerp(targetCamPos, 0.08);
        currentCamLook.lerp(targetCamLook, 0.08);
        camera.lookAt(currentCamLook);
      } else {
        camera.position.copy(targetCamPos);
        camera.lookAt(targetCamLook);
      }

      renderer.render(scene, camera);

      if (!hasSignaledReady) {
        hasSignaledReady = true;
        onReadyRef.current?.();
      }
    };

    const tick = () => {
      if (document.hidden || reducedMotionRef.current) {
        animId = null;
        return;
      }
      renderFrame(true);
      animId = requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && !reducedMotionRef.current && animId === null) {
        clock.getDelta();
        tick();
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (!reducedMotionRef.current) {
      tick();
    } else {
      renderFrame(false);
    }

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      if (animId !== null) cancelAnimationFrame(animId);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
      texturesToDispose.forEach((tex) => tex.dispose());
      pmremRT.dispose();
      pmremGenerator.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [webglActive]);

  // 2D Canvas Fallback when WebGL is unavailable or context is lost
  useEffect(() => {
    if (webglActive) return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number | null = null;
    let offset = 0;

    const draw2D = () => {
      const w = (canvas.width = window.innerWidth);
      const h = (canvas.height = window.innerHeight);
      const horizonY = h * 0.52;

      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#050914");
      sky.addColorStop(0.6, "#091426");
      sky.addColorStop(1, "#10243d");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY);

      for (let i = 0; i < 65; i++) {
        const sx = ((i * 197) % 1000) * 0.001 * w;
        const sy = ((i * 313) % 1000) * 0.00046 * h;
        ctx.fillStyle = i % 3 === 0 ? "rgba(201,217,240,0.7)" : "rgba(112,214,255,0.45)";
        ctx.fillRect(sx, sy, 2, 2);
      }

      const moonX = w * 0.72;
      const moonY = h * 0.22;
      const halo = ctx.createRadialGradient(moonX, moonY, 12, moonX, moonY, 110);
      halo.addColorStop(0, "rgba(244,247,252,0.55)");
      halo.addColorStop(0.4, "rgba(201,217,240,0.16)");
      halo.addColorStop(1, "rgba(5,9,20,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 110, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F4F7FC";
      ctx.beginPath();
      ctx.arc(moonX, moonY, 28, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#081224";
      for (let x = 0; x < w; x += 38) {
        const bh = 28 + ((x * 17) % 64);
        ctx.fillRect(x, horizonY - bh, 32, bh);
      }

      ctx.fillStyle = "#050914";
      ctx.fillRect(0, horizonY, w, h - horizonY);

      const vanishX = w * 0.54;
      ctx.fillStyle = "#0d1628";
      ctx.beginPath();
      ctx.moveTo(vanishX - 24, horizonY);
      ctx.lineTo(vanishX + 24, horizonY);
      ctx.lineTo(w * 0.92, h);
      ctx.lineTo(w * 0.14, h);
      ctx.closePath();
      ctx.fill();

      if (!reducedMotionRef.current) {
        offset = (offset + 0.025) % 1;
      }
      ctx.strokeStyle = "rgba(245, 189, 103, 0.72)";
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const t = ((i + offset) / 8) ** 1.7;
        const y0 = horizonY + t * (h - horizonY);
        const y1 = horizonY + Math.min(1, t + 0.04) * (h - horizonY);
        const x0 = vanishX + (w * 0.53 - vanishX) * t;
        const x1 = vanishX + (w * 0.53 - vanishX) * Math.min(1, t + 0.04);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }

      const carX = w * 0.62;
      const carY = h * 0.78;
      ctx.fillStyle = "#0c1629";
      ctx.beginPath();
      ctx.moveTo(carX - 95, carY + 28);
      ctx.lineTo(carX - 75, carY - 12);
      ctx.lineTo(carX - 30, carY - 38);
      ctx.lineTo(carX + 42, carY - 38);
      ctx.lineTo(carX + 88, carY - 8);
      ctx.lineTo(carX + 95, carY + 28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#ff2b3a";
      ctx.fillRect(carX - 72, carY - 2, 144, 5);

      onReadyRef.current?.();

      if (!reducedMotionRef.current && !document.hidden) {
        animId = requestAnimationFrame(draw2D);
      }
    };

    draw2D();
    window.addEventListener("resize", draw2D);
    return () => {
      window.removeEventListener("resize", draw2D);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [webglActive]);

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none bg-[#050914]"
      aria-hidden="true"
    >
      {webglActive ? (
        <div ref={containerRef} className="w-full h-full" />
      ) : (
        <canvas ref={fallbackCanvasRef} className="w-full h-full" />
      )}
    </div>
  );
}
