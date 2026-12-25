import * as THREE from "three";

export interface CoupeRig {
  root: THREE.Group;
  bodyTilt: THREE.Group;
  wheelRolls: THREE.Group[];
  frontSteerPivots: THREE.Group[];
  tailBarMat: THREE.MeshBasicMaterial;
  redGlowMat: THREE.MeshBasicMaterial;
  brakeStreakMat: THREE.MeshBasicMaterial;
  rearAsphaltGlow: THREE.PointLight;
}

export function createRadialGlowTexture(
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

export function createPlayerCoupe(
  registerTex: <T extends THREE.Texture>(tex: T) => T
): CoupeRig {
  const root = new THREE.Group();
  const bodyTilt = new THREE.Group();
  root.add(bodyTilt);

  const glowTex = registerTex(
    createRadialGlowTexture(
      "rgba(255, 65, 80, 0.95)",
      "rgba(255, 32, 48, 0.38)",
      "rgba(255, 20, 35, 0)"
    )
  );
  const headBeamTex = registerTex(
    createRadialGlowTexture(
      "rgba(240, 246, 255, 0.56)",
      "rgba(182, 212, 255, 0.16)",
      "rgba(10, 20, 38, 0)"
    )
  );
  const brakeReflectionTex = registerTex(
    createRadialGlowTexture(
      "rgba(255, 42, 58, 0.45)",
      "rgba(255, 24, 42, 0.15)",
      "rgba(255, 16, 30, 0)"
    )
  );

  // 1. Wide sculpted lower chassis (-Z forward, +Z rear)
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
    bevelSegments: 4,
    curveSegments: 10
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
  bodyTilt.add(lowerBody);

  // 2. Sculpted rear quarter haunches & front fenders
  const rearHaunchGeo = new THREE.CylinderGeometry(0.42, 0.48, 1.38, 14);
  rearHaunchGeo.rotateX(Math.PI / 2);
  [-0.78, 0.78].forEach((hx) => {
    const haunch = new THREE.Mesh(rearHaunchGeo, paintMat);
    haunch.scale.set(0.65, 0.85, 1.0);
    haunch.position.set(hx, 0.62, 1.38);
    bodyTilt.add(haunch);
  });

  const frontFenderGeo = new THREE.CylinderGeometry(0.36, 0.42, 1.15, 12);
  frontFenderGeo.rotateX(Math.PI / 2);
  [-0.77, 0.77].forEach((fx) => {
    const fender = new THREE.Mesh(frontFenderGeo, paintMat);
    fender.scale.set(0.62, 0.72, 1.0);
    fender.position.set(fx, 0.52, -1.42);
    bodyTilt.add(fender);
  });

  // 3. Fastback cabin frame + dark tinted reflective glass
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
  bodyTilt.add(new THREE.Mesh(cabinFrameGeo, paintMat));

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
  bodyTilt.add(glassMesh);

  // Subtle integrated rear spoiler & side mirrors
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.045, 0.22), paintMat);
  spoiler.position.set(0, 0.92, 2.28);
  spoiler.rotation.x = -0.18;
  bodyTilt.add(spoiler);

  const mirrorGeo = new THREE.BoxGeometry(0.24, 0.075, 0.14);
  [-0.96, 0.96].forEach((mx) => {
    const mirror = new THREE.Mesh(mirrorGeo, paintMat);
    mirror.position.set(mx, 0.84, -0.55);
    bodyTilt.add(mirror);
  });

  // 4. Lower rear diffuser & brushed chrome exhausts
  const diffuserMat = new THREE.MeshStandardMaterial({
    color: 0x050811,
    roughness: 0.65,
    metalness: 0.35
  });
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 0.14), diffuserMat);
  diffuser.position.set(0, 0.3, 2.42);
  bodyTilt.add(diffuser);

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0x9db2ce,
    metalness: 0.95,
    roughness: 0.15
  });
  const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.14, 12);
  [-0.64, 0.64].forEach((ex) => {
    const exhaust = new THREE.Mesh(exhaustGeo, chromeMat);
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(ex, 0.29, 2.47);
    bodyTilt.add(exhaust);
  });

  // 5. Red LED Taillight bar (red strictly reserved for car lighting)
  const tailBarMat = new THREE.MeshBasicMaterial({ color: 0xff2b3a });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.04, 0.04), tailBarMat);
  tailBar.position.set(0, 0.72, 2.47);
  bodyTilt.add(tailBar);

  [-0.76, 0.76].forEach((tx) => {
    const outerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.075, 0.05), tailBarMat);
    outerBlade.position.set(tx, 0.72, 2.475);
    bodyTilt.add(outerBlade);
  });

  const redGlowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xff2434,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  [-0.74, 0.74].forEach((tx) => {
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.5), redGlowMat);
    halo.position.set(tx, 0.72, 2.51);
    bodyTilt.add(halo);
  });

  const brakeStreakMat = new THREE.MeshBasicMaterial({
    map: brakeReflectionTex,
    color: 0xff2434,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const brakeStreak = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 4.4), brakeStreakMat);
  brakeStreak.rotation.x = -Math.PI / 2;
  brakeStreak.position.set(0, 0.024, 4.55);
  root.add(brakeStreak);

  const rearAsphaltGlow = new THREE.PointLight(0xff2b3a, 2.2, 8.5, 1.7);
  rearAsphaltGlow.position.set(0, 0.55, 2.95);
  bodyTilt.add(rearAsphaltGlow);

  // 6. Headlights + Forward Beams
  const headMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fc });
  [-0.7, 0.7].forEach((hx) => {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.05), headMat);
    lamp.position.set(hx, 0.53, -2.46);
    bodyTilt.add(lamp);
  });

  const beamMat = new THREE.MeshBasicMaterial({
    map: headBeamTex,
    color: 0xd8e6fa,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  [-0.6, 0.6].forEach((bx) => {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 17.5), beamMat);
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(bx, 0.03, -11.2);
    root.add(beam);
  });

  const headLightSpot = new THREE.PointLight(0xdceaff, 4.2, 32, 1.55);
  headLightSpot.position.set(0, 0.9, -4.6);
  root.add(headLightSpot);

  // Contact shadow oval
  const underShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 5.0),
    new THREE.MeshBasicMaterial({
      color: 0x010308,
      transparent: true,
      opacity: 0.82,
      depthWrite: false
    })
  );
  underShadow.rotation.x = -Math.PI / 2;
  underShadow.position.set(0, 0.015, 0);
  root.add(underShadow);

  // 7. Wheel Wells, Front Steering Pivots & Multi-Spoke Alloy Wheels
  const wellGeo = new THREE.CylinderGeometry(0.41, 0.41, 0.34, 14);
  wellGeo.rotateZ(Math.PI / 2);
  const wellMat = new THREE.MeshBasicMaterial({ color: 0x020409 });

  const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 22);
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0c111a, roughness: 0.88, metalness: 0.1 });
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.29, 16);
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xadc2dc, metalness: 0.9, roughness: 0.18 });
  const discGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.3, 14);
  const discMat = new THREE.MeshStandardMaterial({ color: 0x3a485d, metalness: 0.8, roughness: 0.35 });
  const spokeGeo = new THREE.BoxGeometry(0.3, 0.028, 0.44);

  const wheelRolls: THREE.Group[] = [];
  const frontSteerPivots: THREE.Group[] = [];

  const wheelSpecs: { pos: [number, number, number]; isFront: boolean }[] = [
    { pos: [-0.95, 0.36, -1.44], isFront: true },
    { pos: [0.95, 0.36, -1.44], isFront: true },
    { pos: [-0.95, 0.36, 1.42], isFront: false },
    { pos: [0.95, 0.36, 1.42], isFront: false }
  ];

  wheelSpecs.forEach(({ pos: [wx, wy, wz], isFront }) => {
    const liner = new THREE.Mesh(wellGeo, wellMat);
    liner.position.set(wx > 0 ? wx - 0.06 : wx + 0.06, wy + 0.02, wz);
    bodyTilt.add(liner);

    const steerPivot = new THREE.Group();
    steerPivot.position.set(wx, wy, wz);
    root.add(steerPivot);
    if (isFront) {
      frontSteerPivots.push(steerPivot);
    }

    const wheelGroup = new THREE.Group();
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.z = Math.PI / 2;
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

    steerPivot.add(wheelGroup);
    wheelRolls.push(wheelGroup);
  });

  return {
    root,
    bodyTilt,
    wheelRolls,
    frontSteerPivots,
    tailBarMat,
    redGlowMat,
    brakeStreakMat,
    rearAsphaltGlow
  };
}
