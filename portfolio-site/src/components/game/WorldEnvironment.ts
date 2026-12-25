import * as THREE from "three";
import {
  COLLECTIBLE_TOKENS,
  WORLD_DESTINATIONS,
  WORLD_END_Z,
  type WorldDestination
} from "./gameWorldData";
import { createRadialGlowTexture } from "./PlayerCoupe";

export interface DestinationVisualNode {
  destination: WorldDestination;
  beaconRingMat: THREE.MeshBasicMaterial;
  beaconCore: THREE.Mesh;
}

export interface CollectibleVisualNode {
  id: string;
  destinationId: string;
  group: THREE.Group;
  crystal: THREE.Mesh;
  ring: THREE.Mesh;
  collected: boolean;
  strikeTimer: number;
}

export interface WorldHandles {
  skyDome: THREE.Mesh;
  moonGroup: THREE.Group;
  starLayers: THREE.Points[];
  overheadAmberLights: THREE.PointLight[];
  lampZPositions: number[];
  destinationNodes: DestinationVisualNode[];
  collectibleNodes: CollectibleVisualNode[];
  dynamicSignTexture: THREE.CanvasTexture;
  dynamicSignCtx: CanvasRenderingContext2D | null;
  updateDynamicHighwaySign: (nextDestName: string, distanceMeters: number) => void;
}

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

    const moonSpec = ctx.createRadialGradient(340, 68, 4, 340, 68, 56);
    moonSpec.addColorStop(0, "rgba(244, 247, 252, 0.95)");
    moonSpec.addColorStop(0.3, "rgba(201, 217, 240, 0.42)");
    moonSpec.addColorStop(1, "rgba(16, 36, 61, 0)");
    ctx.fillStyle = moonSpec;
    ctx.fillRect(280, 10, 120, 120);

    [76, 178, 295, 422].forEach((hx) => {
      const amber = ctx.createRadialGradient(hx, 124, 2, hx, 124, 32);
      amber.addColorStop(0, "rgba(245, 189, 103, 0.65)");
      amber.addColorStop(0.45, "rgba(245, 189, 103, 0.16)");
      amber.addColorStop(1, "rgba(16, 36, 61, 0)");
      ctx.fillStyle = amber;
      ctx.fillRect(hx - 35, 90, 70, 70);
    });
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
      [345, 275, 46, 0.08]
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

    [48, 86, 170, 208].forEach((gx) => {
      const grooveGrad = rCtx.createLinearGradient(gx - 18, 0, gx + 18, 0);
      grooveGrad.addColorStop(0, "rgba(42, 42, 42, 0)");
      grooveGrad.addColorStop(0.5, "rgba(38, 38, 38, 0.92)");
      grooveGrad.addColorStop(1, "rgba(42, 42, 42, 0)");
      rCtx.fillStyle = grooveGrad;
      rCtx.fillRect(gx - 18, 0, 36, 256);
    });

    for (let i = 0; i < 3600; i++) {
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
  map.repeat.set(3, 330);
  map.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 330);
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

    for (let r = 2; r < 25; r++) {
      for (let c = 1; c < 7; c++) {
        const hash = Math.abs(Math.sin((r * 31 + c * 17 + seed * 13) * 12.9898) * 43758.5453) % 1;
        if (hash > 0.62) {
          ctx.fillStyle =
            hash > 0.87
              ? "rgba(245, 189, 103, 0.82)"
              : hash > 0.74
              ? "rgba(112, 214, 255, 0.52)"
              : "rgba(201, 217, 240, 0.28)";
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

function createSignboardTexture(
  kicker: string,
  title: string,
  accentHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 192;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#071022";
    ctx.fillRect(0, 0, 768, 192);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 752, 176);

    ctx.fillStyle = accentHex;
    ctx.font = "600 24px monospace";
    ctx.textAlign = "center";
    ctx.fillText(kicker.toUpperCase(), 384, 58);

    ctx.fillStyle = "#F4F7FC";
    ctx.font = "700 44px sans-serif";
    ctx.fillText(title.toUpperCase(), 384, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTokenLabelSprite(label: string, colorHex: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "rgba(5, 9, 20, 0.86)";
    ctx.beginPath();
    ctx.roundRect(24, 14, 208, 68, 20);
    ctx.fill();

    ctx.strokeStyle = colorHex;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#F4F7FC";
    ctx.font = label.length > 6 ? "700 25px monospace" : "700 34px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, 49);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 1.05, 1);
  return sprite;
}

function createMountainRange(
  width: number,
  maxHeight: number,
  color: number,
  seed: number
): THREE.Mesh {
  const segments = 64;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const x = (t - 0.5) * width;
    const centerDip = Math.min(1, Math.abs(x) / 36);
    const ridge =
      (Math.sin(t * Math.PI * 5 + seed) * 0.45 +
        Math.cos(t * Math.PI * 11 + seed * 2.1) * 0.3 +
        0.55) *
      maxHeight *
      (0.24 + 0.76 * centerDip);

    positions.push(x, -1, 0);
    positions.push(x, Math.max(2, ridge), 0);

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

  return new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
  );
}

export function buildMidnightWorld(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isMobile: boolean,
  registerTex: <T extends THREE.Texture>(tex: T) => T
): { handles: WorldHandles; disposeEnvironment: () => void } {
  scene.background = new THREE.Color(0x050914);
  scene.fog = new THREE.FogExp2(0x071124, 0.0062);

  // PMREM Environment Map for realistic PBR clearcoat & asphalt reflection
  const envTex = registerTex(createNightEnvironmentTexture());
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const pmremRT = pmremGenerator.fromEquirectangular(envTex);
  scene.environment = pmremRT.texture;
  scene.environmentIntensity = 1.12;

  // Sky Dome
  const skyCanvas = document.createElement("canvas");
  skyCanvas.width = 512;
  skyCanvas.height = 256;
  const skyCtx = skyCanvas.getContext("2d");
  if (skyCtx) {
    const grad = skyCtx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#040711");
    grad.addColorStop(0.45, "#060d1f");
    grad.addColorStop(0.78, "#0c1c36");
    grad.addColorStop(1.0, "#142a4b");
    skyCtx.fillStyle = grad;
    skyCtx.fillRect(0, 0, 512, 256);
  }
  const skyTex = registerTex(new THREE.CanvasTexture(skyCanvas));
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(620, 24, 14),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // Dual-Layer Twinkling Starfield (follows car Z symmetrically inside camera far frustum)
  const makeStarLayer = (count: number, size: number, seedOffset: number) => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const u = Math.abs(Math.sin((i + seedOffset) * 12.9898) * 43758.5453) % 1;
      const v = Math.abs(Math.sin((i + seedOffset) * 78.233) * 19341.123) % 1;
      const theta = u * Math.PI * 2;
      const phi = Math.acos(0.18 + v * 0.82);
      const r = 520;
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi);
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xc9d9f0,
        size,
        sizeAttenuation: false,
        transparent: true,
        opacity: 0.78,
        fog: false
      })
    );
  };

  const starCount = isMobile ? 160 : 320;
  const starLayers = [
    makeStarLayer(starCount, 1.5, 11),
    makeStarLayer(Math.floor(starCount * 0.6), 2.1, 97)
  ];
  starLayers.forEach((s) => scene.add(s));

  // Luminous Full Moon (Chandni Raat) anchored to follow camera Z cleanly
  const moonGroup = new THREE.Group();
  const moonTex = registerTex(createMoonTexture());
  moonGroup.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(9.6, 28, 28),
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
      new THREE.PlaneGeometry(46, 46),
      new THREE.MeshBasicMaterial({
        map: moonHaloTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    )
  );
  const moonOuterTex = registerTex(
    createRadialGlowTexture(
      "rgba(112, 214, 255, 0.14)",
      "rgba(201, 217, 240, 0.08)",
      "rgba(5, 9, 20, 0)"
    )
  );
  const moonOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(105, 105),
    new THREE.MeshBasicMaterial({
      map: moonOuterTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    })
  );
  moonOuter.position.z = -1;
  moonGroup.add(moonOuter);
  moonGroup.position.set(isMobile ? 22 : 48, 44, -220);
  scene.add(moonGroup);

  // Ambient + Moon Directional Light
  scene.add(new THREE.HemisphereLight(0x4c76ad, 0x050914, 0.85));
  const moonLight = new THREE.DirectionalLight(0xc9d9f0, 1.55);
  moonLight.position.set(28, 42, -120);
  scene.add(moonLight);

  const highwayLen = Math.abs(WORLD_END_Z) + 70;
  const worldCenterZ = 24 - highwayLen / 2;

  // Distant Mountain Silhouettes (flanking West/East and Far North)
  const mountainWest = createMountainRange(highwayLen + 140, 44, 0x071021, 1.4);
  mountainWest.rotation.y = Math.PI / 2;
  mountainWest.position.set(-145, 0, worldCenterZ);
  scene.add(mountainWest);

  const mountainEast = createMountainRange(highwayLen + 140, 48, 0x060d1c, 3.1);
  mountainEast.rotation.y = -Math.PI / 2;
  mountainEast.position.set(145, 0, worldCenterZ);
  scene.add(mountainEast);

  const farMountain = createMountainRange(420, 38, 0x060e1e, 2.2);
  farMountain.position.set(0, 0, WORLD_END_Z - 75);
  scene.add(farMountain);

  // Ground Terrain Plane
  const terrain = new THREE.Mesh(
    new THREE.PlaneGeometry(420, highwayLen + 160),
    new THREE.MeshStandardMaterial({ color: 0x060c18, roughness: 0.96, metalness: 0.05 })
  );
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.set(0, -0.02, worldCenterZ);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Reflective Midnight Highway Asphalt spanning the entire extended route
  const { map: asphaltMap, roughnessMap: asphaltRough } = createAsphaltTextures();
  registerTex(asphaltMap);
  registerTex(asphaltRough);

  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltMap,
    roughnessMap: asphaltRough,
    roughness: 0.42,
    metalness: 0.28,
    envMapIntensity: 1.35
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(16, highwayLen), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.005, worldCenterZ);
  road.receiveShadow = true;
  scene.add(road);

  // Continuous Edge Markings
  const shoulderMat = new THREE.MeshBasicMaterial({ color: 0x9ab0ce });
  [-7.4, 7.4].forEach((sx) => {
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.16, highwayLen), shoulderMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(sx, 0.012, worldCenterZ);
    scene.add(line);
  });

  // Instanced Center Dashed Markings & Amber Cat-Eye Reflectors
  const dashCount = Math.ceil(highwayLen / 7.2);
  const dashGeo = new THREE.PlaneGeometry(0.22, 3.3);
  dashGeo.rotateX(-Math.PI / 2);
  const dashMat = new THREE.MeshBasicMaterial({ color: 0xf5bd67 });
  const dashInstanced = new THREE.InstancedMesh(dashGeo, dashMat, dashCount);

  const catEyeGeo = new THREE.BoxGeometry(0.14, 0.03, 0.22);
  const catEyeMat = new THREE.MeshBasicMaterial({ color: 0xf5bd67 });
  const catEyeInstanced = new THREE.InstancedMesh(catEyeGeo, catEyeMat, dashCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < dashCount; i++) {
    const dz = 18 - i * 7.2;
    dummy.position.set(0, 0.014, dz);
    dummy.updateMatrix();
    dashInstanced.setMatrixAt(i, dummy.matrix);

    dummy.position.set(0, 0.018, dz + 3.5);
    dummy.updateMatrix();
    catEyeInstanced.setMatrixAt(i, dummy.matrix);
  }
  dashInstanced.instanceMatrix.needsUpdate = true;
  catEyeInstanced.instanceMatrix.needsUpdate = true;
  scene.add(dashInstanced);
  scene.add(catEyeInstanced);

  // Instanced Streetlights along entire extended route
  const lampSpacing = 26;
  const lampCount = Math.ceil(highwayLen / lampSpacing);
  const lampZPositions: number[] = [];

  const poleGeo = new THREE.CylinderGeometry(0.08, 0.12, 6.2, 7);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: 0.72, roughness: 0.4 });
  const armGeo = new THREE.BoxGeometry(1.7, 0.09, 0.1);
  const bulbGeo = new THREE.BoxGeometry(0.42, 0.08, 0.22);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4a8 });
  const lampPoolTex = registerTex(
    createRadialGlowTexture(
      "rgba(245, 189, 103, 0.42)",
      "rgba(245, 189, 103, 0.14)",
      "rgba(5, 9, 20, 0)"
    )
  );
  const poolGeo = new THREE.PlaneGeometry(7.2, 7.2);
  poolGeo.rotateX(-Math.PI / 2);
  const poolMat = new THREE.MeshBasicMaterial({
    map: lampPoolTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const totalSideLamps = lampCount * 2;
  const polesInst = new THREE.InstancedMesh(poleGeo, poleMat, totalSideLamps);
  const armsInst = new THREE.InstancedMesh(armGeo, poleMat, totalSideLamps);
  const bulbsInst = new THREE.InstancedMesh(bulbGeo, bulbMat, totalSideLamps);
  const poolsInst = new THREE.InstancedMesh(poolGeo, poolMat, totalSideLamps);

  let lIdx = 0;
  for (let i = 0; i < lampCount; i++) {
    const lz = 12 - i * lampSpacing;
    lampZPositions.push(lz);
    ([-1, 1] as const).forEach((side) => {
      dummy.position.set(side * 8.6, 3.1, lz);
      dummy.updateMatrix();
      polesInst.setMatrixAt(lIdx, dummy.matrix);

      dummy.position.set(side * 7.8, 6.1, lz);
      dummy.updateMatrix();
      armsInst.setMatrixAt(lIdx, dummy.matrix);

      dummy.position.set(side * 7.0, 6.03, lz);
      dummy.updateMatrix();
      bulbsInst.setMatrixAt(lIdx, dummy.matrix);

      dummy.position.set(side * 4.8, 0.018, lz);
      dummy.updateMatrix();
      poolsInst.setMatrixAt(lIdx, dummy.matrix);

      lIdx++;
    });
  }
  polesInst.instanceMatrix.needsUpdate = true;
  armsInst.instanceMatrix.needsUpdate = true;
  bulbsInst.instanceMatrix.needsUpdate = true;
  poolsInst.instanceMatrix.needsUpdate = true;
  scene.add(polesInst, armsInst, bulbsInst, poolsInst);

  // Two leapfrogging real amber PointLights illuminating coupe clearcoat smoothly as you drive
  const overheadAmberLights = [
    new THREE.PointLight(0xf5bd67, 5.2, 24, 1.5),
    new THREE.PointLight(0xf5bd67, 5.2, 24, 1.5)
  ];
  overheadAmberLights[0].position.set(-4.8, 5.4, 12);
  overheadAmberLights[1].position.set(4.8, 5.4, -13);
  scene.add(overheadAmberLights[0], overheadAmberLights[1]);

  // Instanced Stylized Midnight Trees
  const treeCount = Math.ceil(highwayLen / 11);
  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 2.2, 6);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x101827, roughness: 0.9 });
  const crownGeo = new THREE.ConeGeometry(1.75, 4.6, 7);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x0b1f33, roughness: 0.85, metalness: 0.1 });

  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
  const crownsInst = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);
  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tz = 16 - i * 11;
    const tx = side * (22 + ((i * 19) % 14));
    const scale = 0.85 + (i % 4) * 0.24;

    dummy.position.set(tx, 1.1 * scale, tz);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(tx, 3.8 * scale, tz);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    crownsInst.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  scene.add(trunksInst, crownsInst);

  // Subtle Dynamic Highway Direction Gantry between Berhampur & NIT Warangal (z = -114)
  const dynamicSignCanvas = document.createElement("canvas");
  dynamicSignCanvas.width = 768;
  dynamicSignCanvas.height = 176;
  const dynamicSignCtx = dynamicSignCanvas.getContext("2d");
  const dynamicSignTexture = registerTex(new THREE.CanvasTexture(dynamicSignCanvas));
  dynamicSignTexture.colorSpace = THREE.SRGBColorSpace;

  const updateDynamicHighwaySign = (nextDestName: string, distanceMeters: number) => {
    if (!dynamicSignCtx) return;
    dynamicSignCtx.fillStyle = "#061022";
    dynamicSignCtx.fillRect(0, 0, 768, 176);
    dynamicSignCtx.strokeStyle = "#F5BD67";
    dynamicSignCtx.lineWidth = 4;
    dynamicSignCtx.strokeRect(8, 8, 752, 160);

    dynamicSignCtx.fillStyle = "#70D6FF";
    dynamicSignCtx.font = "600 22px monospace";
    dynamicSignCtx.textAlign = "center";
    dynamicSignCtx.fillText(`NEXT DESTINATION: ${nextDestName.toUpperCase()}`, 384, 58);

    dynamicSignCtx.fillStyle = "#F5BD67";
    dynamicSignCtx.font = "700 38px sans-serif";
    dynamicSignCtx.fillText(`DISTANCE REMAINING: ${distanceMeters} M`, 384, 122);
    dynamicSignTexture.needsUpdate = true;
  };
  updateDynamicHighwaySign("NIT WARANGAL", 196);

  // Overhead Highway Gantry at z = -114
  const gantry = new THREE.Group();
  const pylonGeo = new THREE.CylinderGeometry(0.18, 0.22, 8.2, 8);
  const pylonMat = new THREE.MeshStandardMaterial({ color: 0x16243a, metalness: 0.78, roughness: 0.3 });
  [-9.2, 9.2].forEach((px) => {
    const post = new THREE.Mesh(pylonGeo, pylonMat);
    post.position.set(px, 4.1, 0);
    gantry.add(post);
  });
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.35, 0.35), pylonMat);
  crossbar.position.set(0, 7.6, 0);
  gantry.add(crossbar);

  const gantryBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(11.4, 2.6),
    new THREE.MeshBasicMaterial({ map: dynamicSignTexture })
  );
  gantryBoard.position.set(0, 6.2, 0.24);
  gantry.add(gantryBoard);
  gantry.position.set(0, 0, -114);
  scene.add(gantry);

  // Build 7 Distinct Open-World Destination Plazas & Unique Architecture
  const destinationNodes: DestinationVisualNode[] = [];
  const buildingPillarMat = new THREE.MeshStandardMaterial({
    color: 0x0c1a30,
    metalness: 0.55,
    roughness: 0.32
  });

  WORLD_DESTINATIONS.forEach((dest) => {
    const destGroup = new THREE.Group();
    const xOffset = dest.kind === "FINALE" ? 0 : dest.plazaSide * 13.8;
    destGroup.position.set(xOffset, 0, dest.z);

    // Pullover Scenic Plaza Pad extending smoothly from the main road
    const plazaWidth = dest.kind === "FINALE" ? 36 : 20;
    const plazaPad = new THREE.Mesh(
      new THREE.PlaneGeometry(plazaWidth, 24),
      new THREE.MeshStandardMaterial({
        color: 0x0d182b,
        roughness: 0.5,
        metalness: 0.35
      })
    );
    plazaPad.rotation.x = -Math.PI / 2;
    plazaPad.position.set(dest.kind === "FINALE" ? 0 : -dest.plazaSide * 3.5, 0.008, 0);
    destGroup.add(plazaPad);

    const accentColorHex = new THREE.Color(dest.accentColor).getHex();
    const accentGlowMat = new THREE.MeshBasicMaterial({ color: accentColorHex });

    // Glowing Pullover Parking Zone Ring right alongside highway edge
    const parkingRingMat = new THREE.MeshBasicMaterial({
      color: accentColorHex,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide
    });
    const parkingRing = new THREE.Mesh(new THREE.RingGeometry(2.4, 2.75, 32), parkingRingMat);
    parkingRing.rotation.x = -Math.PI / 2;
    parkingRing.position.set(dest.parkTarget.x - xOffset, 0.025, 3.8);
    destGroup.add(parkingRing);

    const beaconCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: accentColorHex, wireframe: true })
    );
    beaconCore.position.set(dest.parkTarget.x - xOffset, 1.85, 3.8);
    destGroup.add(beaconCore);

    // Illuminated Signboard Pylon facing driving approach (+Z)
    const signTex = registerTex(createSignboardTexture(dest.missionCode, dest.title, dest.accentColor));
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(9.2, 2.3),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signMesh.position.set(0, 5.4, 5.2);
    destGroup.add(signMesh);

    [-4.3, 4.3].forEach((sx) => {
      const signPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.16, 6.2, 8),
        buildingPillarMat
      );
      signPost.position.set(sx, 3.1, 5.2);
      destGroup.add(signPost);
    });

    // Unique Destination 3D Environment Landmark
    if (dest.id === "berhampur-university") {
      // Triple-arch sandstone-navy university gate + pediment
      [-4.8, -1.6, 1.6, 4.8].forEach((px) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.9, 6.6, 0.9), buildingPillarMat);
        col.position.set(px, 3.3, -2.5);
        destGroup.add(col);
      });
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.2, 1.2), buildingPillarMat);
      lintel.position.set(0, 6.9, -2.5);
      destGroup.add(lintel);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.14, 1.28), accentGlowMat);
      trim.position.set(0, 7.5, -2.5);
      destGroup.add(trim);
    } else if (dest.id === "nit-warangal") {
      // Modern NIT Warangal Institutional Gate & Academic Complex
      const mainHall = new THREE.Mesh(new THREE.BoxGeometry(12, 8.5, 6), buildingPillarMat);
      mainHall.position.set(0, 4.25, -4.5);
      destGroup.add(mainHall);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.2, 6.1), accentGlowMat);
      strip.position.set(0, 8.1, -4.5);
      destGroup.add(strip);

      [-3.5, 3.5].forEach((gx) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 5.5, 1.1), buildingPillarMat);
        pillar.position.set(gx, 2.75, 1.8);
        destGroup.add(pillar);
      });
    } else if (dest.id === "egqar-lab") {
      // Soft-cyan semantic research observatory dome & crystal state sphere
      const domeBase = new THREE.Mesh(
        new THREE.CylinderGeometry(4.6, 5.0, 2.6, 16),
        buildingPillarMat
      );
      domeBase.position.set(0, 1.3, -3.5);
      destGroup.add(domeBase);

      const domeTop = new THREE.Mesh(
        new THREE.SphereGeometry(3.8, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshStandardMaterial({
          color: 0x0b213c,
          metalness: 0.65,
          roughness: 0.25,
          wireframe: true
        })
      );
      domeTop.position.set(0, 2.6, -3.5);
      destGroup.add(domeTop);

      const coreOrb = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.3, 1),
        new THREE.MeshBasicMaterial({ color: 0x70d6ff, wireframe: true })
      );
      coreOrb.position.set(0, 4.8, -3.5);
      destGroup.add(coreOrb);
    } else if (dest.id === "ledgerguard-center") {
      // Financial Intelligence amber glass towers & connected graph pylons
      [-2.8, 2.8].forEach((tx, idx) => {
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(3.6, idx === 0 ? 11.5 : 9.2, 3.6),
          buildingPillarMat
        );
        tower.position.set(tx, idx === 0 ? 5.75 : 4.6, -3.8);
        destGroup.add(tower);
      });
      const skybridge = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.7, 1.6), accentGlowMat);
      skybridge.position.set(0, 7.2, -3.8);
      destGroup.add(skybridge);
    } else if (dest.id === "civicpulse-plaza") {
      // Moonlight-silver GIS concentric amphitheater & beacon needle
      [4.2, 2.8, 1.4].forEach((radius, idx) => {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(radius - 0.16, radius, 28),
          accentGlowMat
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(0, 0.04 + idx * 0.02, -3.2);
        destGroup.add(ring);
      });
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.1, 8.6, 12), buildingPillarMat);
      tower.position.set(0, 4.3, -3.2);
      destGroup.add(tower);
    } else if (dest.id === "iot-ddos-arena") {
      // SDN Cyber Defense perimeter portal arches
      [-3.4, 0, 3.4].forEach((az) => {
        const hexArch = new THREE.Mesh(
          new THREE.TorusGeometry(4.4, 0.22, 6, 14, Math.PI),
          az === 0 ? accentGlowMat : buildingPillarMat
        );
        hexArch.position.set(0, 0.2, -3.5 + az);
        destGroup.add(hexArch);
      });
    } else if (dest.id === "city-overlook") {
      // Futuristic City Skyline Vista across the Horizon (-Z)
      const facadeA = registerTex(createSkylineFacadeTexture(1));
      const facadeB = registerTex(createSkylineFacadeTexture(3));
      const towerMatA = new THREE.MeshBasicMaterial({ map: facadeA });
      const towerMatB = new THREE.MeshBasicMaterial({ map: facadeB });

      const skylineCount = isMobile ? 22 : 38;
      for (let i = 0; i < skylineCount; i++) {
        const spread = (i - skylineCount / 2) * 7.8;
        const distZ = -26 - ((i * 7) % 24);
        const h = 18 + ((i * 19) % 42);
        const w = 5.2 + (i % 4) * 1.4;
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, w),
          i % 2 === 0 ? towerMatA : towerMatB
        );
        tower.position.set(spread, h / 2, distZ);
        destGroup.add(tower);
      }
    }

    scene.add(destGroup);
    destinationNodes.push({
      destination: dest,
      beaconRingMat: parkingRingMat,
      beaconCore
    });
  });

  // Glowing Technological Collectibles sized & positioned directly along driving lanes
  const collectibleNodes: CollectibleVisualNode[] = COLLECTIBLE_TOKENS.map((tok) => {
    const group = new THREE.Group();
    group.position.set(tok.x, 0, tok.z);

    const colorHex = new THREE.Color(tok.color).getHex();
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.86, 0),
      new THREE.MeshBasicMaterial({ color: colorHex, wireframe: true })
    );
    crystal.position.y = 1.3;
    group.add(crystal);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.5, 28),
      new THREE.MeshBasicMaterial({
        color: colorHex,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    group.add(ring);

    const labelSprite = createTokenLabelSprite(tok.label, tok.color);
    labelSprite.position.set(0, 2.75, 0);
    group.add(labelSprite);

    scene.add(group);
    return {
      id: tok.id,
      destinationId: tok.destinationId,
      group,
      crystal,
      ring,
      collected: false,
      strikeTimer: -1
    };
  });

  const handles: WorldHandles = {
    skyDome,
    moonGroup,
    starLayers,
    overheadAmberLights,
    lampZPositions,
    destinationNodes,
    collectibleNodes,
    dynamicSignTexture,
    dynamicSignCtx,
    updateDynamicHighwaySign
  };

  const disposeEnvironment = () => {
    pmremRT.dispose();
    pmremGenerator.dispose();
  };

  return { handles, disposeEnvironment };
}
