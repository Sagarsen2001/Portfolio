import { useEffect, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  COLLECTIBLE_TOKENS,
  ROAD_HALF_WIDTH,
  TOTAL_ROUTE_SPAN,
  WORLD_DESTINATIONS,
  WORLD_END_Z,
  WORLD_START_Z,
  type CollectibleToken,
  type DrivingStatus,
  type GameModeState,
  type GameTelemetry,
  type VehicleInputState,
  type WorldDestination
} from "./gameWorldData";
import { createPlayerCoupe } from "./PlayerCoupe";
import { buildMidnightWorld } from "./WorldEnvironment";

export interface AutoDriveRequest {
  destinationId: string;
  nonce: number;
}

interface VehiclePhysicsState {
  x: number;
  z: number;
  heading: number;
  velocity: number;
  steerAngle: number;
  wheelSpin: number;
  pitch: number;
  roll: number;
}

interface CruiseControlState {
  target: WorldDestination | null;
  docking: boolean;
  hasLeftPlaza: boolean;
  highwayIdleTime: number;
}

interface StepResult {
  isBraking: boolean;
  arrivedDest: WorldDestination | null;
}

interface GameSceneProps {
  mode: GameModeState;
  inputRef: MutableRefObject<VehicleInputState>;
  reducedMotion: boolean;
  portfolioScrollProgress: number;
  discoveredIds: string[];
  collectedIds: string[];
  autoDriveRequest: AutoDriveRequest | null;
  resetNonce: number;
  onTelemetry: (telemetry: GameTelemetry) => void;
  onDiscoverDestination: (dest: WorldDestination) => void;
  onStopAtDestination: (dest: WorldDestination) => void;
  onAutoDriveArrived: (dest: WorldDestination) => void;
  onAutoDockStarted: (dest: WorldDestination) => void;
  onCollectToken: (token: CollectibleToken) => void;
  onReady?: () => void;
}

function getAllowedHalfWidthAtZ(z: number): number {
  for (const dest of WORLD_DESTINATIONS) {
    if (Math.abs(z - dest.z) < 16) {
      return dest.kind === "FINALE" ? 15.5 : 15.0;
    }
  }
  return ROAD_HALF_WIDTH - 1.1;
}

function normalizeAngle(rad: number): number {
  return Math.atan2(Math.sin(rad), Math.cos(rad));
}

function isCarStrikingToken(p: VehiclePhysicsState, tokX: number, tokZ: number): boolean {
  const dx = tokX - p.x;
  const dz = tokZ - p.z;
  const cosH = Math.cos(p.heading);
  const sinH = Math.sin(p.heading);
  const localX = dx * cosH - dz * sinH;
  const localZ = dx * sinH + dz * cosH;
  return Math.abs(localX) < 1.95 && localZ > -3.4 && localZ < 2.9;
}

function findNextTargetToken(
  p: VehiclePhysicsState,
  targetDest: WorldDestination | null,
  collectedSet: Set<string>
): CollectibleToken | null {
  if (!targetDest) return null;
  const goingNorth = targetDest.parkTarget.z < p.z;
  let best: CollectibleToken | null = null;
  let bestDist = Infinity;

  for (const tok of COLLECTIBLE_TOKENS) {
    if (tok.destinationId !== targetDest.id || collectedSet.has(tok.id)) continue;
    const dzAhead = goingNorth ? p.z - tok.z : tok.z - p.z;
    if (dzAhead > 0.5 && dzAhead < 42 && dzAhead < bestDist) {
      bestDist = dzAhead;
      best = tok;
    }
  }
  return best;
}

function advanceVehicleSimulation(
  p: VehiclePhysicsState,
  inp: VehicleInputState,
  curMode: GameModeState,
  portfolioScroll: number,
  cruise: CruiseControlState,
  collectedSet: Set<string>,
  delta: number
): StepResult {
  if (curMode !== "PLAYING") {
    let portfolioBraking = false;
    if (curMode === "PORTFOLIO") {
      const targetZ =
        WORLD_START_Z - 14 - portfolioScroll * (TOTAL_ROUTE_SPAN - 35);
      const prevZ = p.z;
      const prevSpeed = Math.abs(p.velocity);
      p.x += (0 - p.x) * Math.min(1, delta * 3);
      p.z += (targetZ - p.z) * Math.min(1, delta * 3.5);
      p.heading += (0 - p.heading) * Math.min(1, delta * 3);
      const newVel = delta > 0.0001 ? (prevZ - p.z) / delta : 0;
      p.velocity = Math.abs(newVel) < 0.35 ? 0 : Math.max(-35, Math.min(35, newVel));
      portfolioBraking = prevSpeed > 2.0 && Math.abs(p.velocity) < prevSpeed - 0.1;
      p.steerAngle *= 0.85;
      p.wheelSpin += p.velocity * delta * 2.6;
      const targetPitch = portfolioBraking ? 0.018 : Math.abs(p.velocity) > 3 ? -0.01 : 0;
      p.pitch += (targetPitch - p.pitch) * Math.min(1, delta * 7);
      p.roll *= 0.88;
    } else {
      p.velocity *= 0.88;
      p.pitch *= 0.88;
      p.roll *= 0.88;
    }
    return { isBraking: portfolioBraking, arrivedDest: null };
  }

  // 1. HIGHWAY COLLECTOR CRUISE OR AUTOMATIC DOCKING TO DESTINATION
  if (cruise.target) {
    const tx = cruise.target.parkTarget.x;
    const tz = cruise.target.parkTarget.z;
    const tHeading = cruise.target.parkTarget.heading;
    const dxToPark = tx - p.x;
    const dzToPark = tz - p.z;
    const distToPark = Math.hypot(dxToPark, dzToPark);

    const roadAxisHeading = tz < p.z ? 0 : Math.PI;
    const isAlignedWithRoad =
      Math.abs(normalizeAngle(p.heading - roadAxisHeading)) <= 0.75;

    // If the player presses gas or steers while aligned on the open highway (> 26m out),
    // switch smoothly back from docking to free-hand collector cruising!
    if (
      cruise.docking &&
      distToPark > 26 &&
      isAlignedWithRoad &&
      (inp.forward || inp.left || inp.right)
    ) {
      cruise.docking = false;
    }

    // Final arrival settle directly onto pullover park spot
    if (distToPark < 1.4) {
      p.velocity *= Math.max(0, 1 - 12 * delta);
      p.x += dxToPark * Math.min(1, delta * 7);
      p.z += dzToPark * Math.min(1, delta * 7);
      const parkHeadingDiff = normalizeAngle(tHeading - p.heading);
      p.heading += parkHeadingDiff * Math.min(1, delta * 6);
      p.steerAngle *= Math.max(0, 1 - 10 * delta);
      p.wheelSpin += p.velocity * delta * 2.6;
      p.pitch += (0.022 - p.pitch) * Math.min(1, delta * 8);
      p.roll *= Math.max(0, 1 - 8 * delta);

      if (Math.abs(p.velocity) < 1.1 && distToPark < 0.85) {
        const arrived = cruise.target;
        p.x = tx;
        p.z = tz;
        p.heading = tHeading;
        p.velocity = 0;
        p.steerAngle = 0;
        p.pitch = 0;
        p.roll = 0;
        cruise.target = null;
        cruise.docking = false;
        cruise.hasLeftPlaza = false;
        cruise.highwayIdleTime = 0;
        return { isBraking: true, arrivedDest: arrived };
      }
      return { isBraking: true, arrivedDest: null };
    }

    // Enter automatic docking smoothly during turnarounds or the final 26m approach
    const inDockingPhase = cruise.docking || distToPark <= 26 || !isAlignedWithRoad;

    if (!inDockingPhase) {
      // A) FREE-HAND COLLECTING CRUISE (Player controls A/D lanes + W boost / S brake!)
      const roadAxisHeading = tz < p.z ? 0 : Math.PI;
      const baseCruiseSpeed = 22.5; // ~81 km/h comfortable lane-weaving pace
      const maxBoostSpeed = 36;
      const brakeDecel = 34;
      const handbrakeDecel = 46;
      const isBraking = inp.backward || inp.handbrake;

      if (inp.handbrake) {
        p.velocity = Math.max(0, p.velocity - handbrakeDecel * delta);
      } else if (inp.backward) {
        p.velocity = Math.max(0, p.velocity - brakeDecel * delta);
      } else if (inp.forward) {
        p.velocity = Math.min(maxBoostSpeed, p.velocity + 21 * delta);
      } else {
        // Gentle automatic forward propulsion toward cruise speed
        if (p.velocity < baseCruiseSpeed) {
          p.velocity = Math.min(baseCruiseSpeed, p.velocity + 15 * delta);
        } else {
          p.velocity = Math.max(baseCruiseSpeed, p.velocity - 8 * delta);
        }
      }

      // If user stops manually using brake/handbrake mid-route, auto-dock straight to destination!
      if (isBraking && p.velocity <= 1.2) {
        cruise.docking = true;
      }

      // Full free-hand steering across lanes; if hands-off, smoothly align to strike next tool crystal ahead!
      const nextTokenAhead =
        !inp.left && !inp.right ? findNextTargetToken(p, cruise.target, collectedSet) : null;

      if (inp.left || inp.right) {
        const manualSteer = (inp.left ? 1 : 0) * 0.48 + (inp.right ? -1 : 0) * 0.48;
        p.steerAngle += (manualSteer - p.steerAngle) * Math.min(1, delta * 10);
      } else if (nextTokenAhead) {
        const aimHeading = Math.atan2(-(nextTokenAhead.x - p.x), -(nextTokenAhead.z - p.z));
        const aimDiff = normalizeAngle(aimHeading - p.heading);
        const strikeSteer = Math.max(-0.44, Math.min(0.44, aimDiff * 1.45));
        p.steerAngle += (strikeSteer - p.steerAngle) * Math.min(1, delta * 9.5);
      } else {
        p.steerAngle += (0 - p.steerAngle) * Math.min(1, delta * 10);
      }

      if (Math.abs(p.velocity) > 0.2) {
        const turnFactor = Math.min(1, Math.abs(p.velocity) / 7);
        p.heading += p.steerAngle * turnFactor * delta * 2.25;
      }

      // Gently stabilize heading relative to road axis only when no manual turn or token target exists
      const relHeading = normalizeAngle(p.heading - roadAxisHeading);
      if (!inp.left && !inp.right && !nextTokenAhead) {
        p.heading -= relHeading * Math.min(1, delta * 2.5);
      } else {
        const clampedRel = Math.max(-0.62, Math.min(0.62, relHeading));
        p.heading = roadAxisHeading + clampedRel;
      }

      p.x += -Math.sin(p.heading) * p.velocity * delta;
      p.z += -Math.cos(p.heading) * p.velocity * delta;

      const maxX = getAllowedHalfWidthAtZ(p.z);
      if (p.x > maxX) {
        p.x = maxX;
        p.heading = normalizeAngle(p.heading + 0.08);
      } else if (p.x < -maxX) {
        p.x = -maxX;
        p.heading = normalizeAngle(p.heading - 0.08);
      }
      p.z = Math.max(WORLD_END_Z, Math.min(WORLD_START_Z + 4, p.z));
      p.wheelSpin += p.velocity * delta * 2.6;

      const targetPitch = isBraking ? 0.024 : inp.forward ? -0.016 : 0;
      const targetRoll = -p.steerAngle * Math.min(1, Math.abs(p.velocity) / 14) * 0.055;
      p.pitch += (targetPitch - p.pitch) * Math.min(1, delta * 8);
      p.roll += (targetRoll - p.roll) * Math.min(1, delta * 8);

      return { isBraking, arrivedDest: null };
    }

    // B) DOCKING / FINAL AUTO-PARK CURVE
    const dirZSign = tz < p.z ? -1 : 1;
    const waypointX = distToPark > 26 ? 0 : tx;
    const waypointZ = distToPark > 26 ? tz - dirZSign * 22 : tz;

    const desiredHeading = Math.atan2(-(waypointX - p.x), -(waypointZ - p.z));
    const headingDiff = normalizeAngle(desiredHeading - p.heading);

    const targetSteer = Math.max(-0.46, Math.min(0.46, headingDiff * 1.35));
    p.steerAngle += (targetSteer - p.steerAngle) * Math.min(1, delta * 8.5);

    let targetSpeed = 35;
    if (Math.abs(headingDiff) > 0.72) {
      targetSpeed = 8.5;
    } else if (distToPark < 28) {
      targetSpeed = Math.max(3.5, Math.sqrt(distToPark) * 5.2);
    } else {
      targetSpeed = Math.min(35, Math.max(20, distToPark * 0.72));
    }

    let autoBraking = false;
    if (p.velocity < targetSpeed) {
      p.velocity = Math.min(targetSpeed, p.velocity + 22 * delta);
    } else if (p.velocity > targetSpeed + 0.4) {
      p.velocity = Math.max(targetSpeed, p.velocity - 30 * delta);
      autoBraking = true;
    }

    if (Math.abs(p.velocity) > 0.2) {
      const turnFactor = Math.min(1, Math.abs(p.velocity) / 6.5);
      p.heading += p.steerAngle * turnFactor * delta * 2.25;
    }

    p.x += -Math.sin(p.heading) * p.velocity * delta;
    p.z += -Math.cos(p.heading) * p.velocity * delta;

    const turnSlack = Math.abs(headingDiff) > 0.9 ? 2.6 : 0;
    const maxX = getAllowedHalfWidthAtZ(p.z) + turnSlack;
    p.x = Math.max(-maxX, Math.min(maxX, p.x));
    p.z = Math.max(WORLD_END_Z, Math.min(WORLD_START_Z + 4, p.z));
    p.wheelSpin += p.velocity * delta * 2.6;

    const targetPitch = autoBraking ? 0.025 : p.velocity < targetSpeed - 1 ? -0.017 : 0;
    const targetRoll = -p.steerAngle * Math.min(1, Math.abs(p.velocity) / 14) * 0.055;
    p.pitch += (targetPitch - p.pitch) * Math.min(1, delta * 8);
    p.roll += (targetRoll - p.roll) * Math.min(1, delta * 8);

    return { isBraking: autoBraking, arrivedDest: null };
  }

  // 2. PURE MANUAL PLAYER DRIVING PHYSICS
  const maxForward = 34; // ~122 km/h
  const maxReverse = -11;
  const accelRate = 20;
  const reverseRate = 15;
  const brakeDecel = 34;
  const handbrakeDecel = 46;

  let targetAccel = 0;
  const braking = (inp.backward && p.velocity > 0.6) || inp.handbrake;

  if (inp.forward) {
    targetAccel = accelRate;
  } else if (inp.backward) {
    targetAccel = p.velocity > 0.6 ? -brakeDecel : -reverseRate;
  }

  if (inp.handbrake) {
    const sign = p.velocity >= 0 ? -1 : 1;
    if (Math.abs(p.velocity) > 0.4) {
      p.velocity += sign * handbrakeDecel * delta;
    } else {
      p.velocity = 0;
    }
  } else {
    p.velocity += targetAccel * delta;
  }

  if (!inp.forward && !inp.backward && !inp.handbrake) {
    p.velocity *= Math.max(0, 1 - 1.9 * delta);
    if (Math.abs(p.velocity) < 0.08) p.velocity = 0;
  }

  p.velocity = Math.max(maxReverse, Math.min(maxForward, p.velocity));

  const targetSteer = (inp.left ? 1 : 0) * 0.48 + (inp.right ? -1 : 0) * 0.48;
  p.steerAngle += (targetSteer - p.steerAngle) * Math.min(1, delta * 9.5);

  if (Math.abs(p.velocity) > 0.25) {
    const speedTurnFactor = Math.min(1, Math.abs(p.velocity) / 7.5);
    const reverseDir = p.velocity >= 0 ? 1 : -1;
    const gripBonus = inp.handbrake ? 1.28 : 1.0;
    p.heading += p.steerAngle * speedTurnFactor * reverseDir * gripBonus * delta * 2.1;
  }

  p.x += -Math.sin(p.heading) * p.velocity * delta;
  p.z += -Math.cos(p.heading) * p.velocity * delta;

  if (p.z > WORLD_START_Z + 4) {
    p.z = WORLD_START_Z + 4;
    p.velocity *= 0.2;
  } else if (p.z < WORLD_END_Z) {
    p.z = WORLD_END_Z;
    p.velocity *= 0.2;
  }

  const maxX = getAllowedHalfWidthAtZ(p.z);
  if (p.x > maxX) {
    p.x = maxX;
    p.velocity *= 0.85;
  } else if (p.x < -maxX) {
    p.x = -maxX;
    p.velocity *= 0.85;
  }

  p.wheelSpin += p.velocity * delta * 2.6;

  const targetPitch = braking ? 0.024 : inp.forward && p.velocity < 28 ? -0.016 : 0;
  const targetRoll = -p.steerAngle * Math.min(1, Math.abs(p.velocity) / 14) * 0.055;
  p.pitch += (targetPitch - p.pitch) * Math.min(1, delta * 8);
  p.roll += (targetRoll - p.roll) * Math.min(1, delta * 8);

  return { isBraking: braking || p.velocity < -0.5, arrivedDest: null };
}

export function GameScene({
  mode,
  inputRef,
  reducedMotion,
  portfolioScrollProgress,
  discoveredIds,
  collectedIds,
  autoDriveRequest,
  resetNonce,
  onTelemetry,
  onDiscoverDestination,
  onStopAtDestination,
  onAutoDriveArrived,
  onAutoDockStarted,
  onCollectToken,
  onReady
}: GameSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fallbackCanvasRef = useRef<HTMLCanvasElement>(null);
  const [webglActive, setWebglActive] = useState(true);

  const modeRef = useRef(mode);
  const reducedMotionRef = useRef(reducedMotion);
  const portfolioScrollRef = useRef(portfolioScrollProgress);
  const discoveredRef = useRef<Set<string>>(new Set(discoveredIds));
  const collectedRef = useRef<Set<string>>(new Set(collectedIds));

  const onTelemetryRef = useRef(onTelemetry);
  const onDiscoverRef = useRef(onDiscoverDestination);
  const onStopAtDestRef = useRef(onStopAtDestination);
  const onAutoArrivedRef = useRef(onAutoDriveArrived);
  const onAutoDockStartedRef = useRef(onAutoDockStarted);
  const onCollectRef = useRef(onCollectToken);
  const onReadyRef = useRef(onReady);

  const physicsRef = useRef<VehiclePhysicsState>({
    x: 0,
    z: 2.5,
    heading: -0.06,
    velocity: 0,
    steerAngle: 0,
    wheelSpin: 0,
    pitch: 0,
    roll: 0
  });

  const cruiseRef = useRef<CruiseControlState>({
    target: null,
    docking: false,
    hasLeftPlaza: false,
    highwayIdleTime: 0
  });

  const parkedNoticeDestIdRef = useRef<string | null>("berhampur-university");
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const worldHandlesRef = useRef<ReturnType<typeof buildMidnightWorld>["handles"] | null>(null);
  const snapCameraRef = useRef(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    reducedMotionRef.current = reducedMotion;
  }, [reducedMotion]);

  useEffect(() => {
    portfolioScrollRef.current = portfolioScrollProgress;
  }, [portfolioScrollProgress]);

  useEffect(() => {
    discoveredRef.current = new Set(discoveredIds);
  }, [discoveredIds]);

  useEffect(() => {
    collectedRef.current = new Set(collectedIds);
  }, [collectedIds]);

  useEffect(() => {
    onTelemetryRef.current = onTelemetry;
    onDiscoverRef.current = onDiscoverDestination;
    onStopAtDestRef.current = onStopAtDestination;
    onAutoArrivedRef.current = onAutoDriveArrived;
    onAutoDockStartedRef.current = onAutoDockStarted;
    onCollectRef.current = onCollectToken;
    onReadyRef.current = onReady;
  }, [
    onTelemetry,
    onDiscoverDestination,
    onStopAtDestination,
    onAutoDriveArrived,
    onAutoDockStarted,
    onCollectToken,
    onReady
  ]);

  // Reset Journey to Berhampur University Start
  useEffect(() => {
    if (resetNonce === 0) return;
    cruiseRef.current = {
      target: null,
      docking: false,
      hasLeftPlaza: false,
      highwayIdleTime: 0
    };
    parkedNoticeDestIdRef.current = "berhampur-university";
    physicsRef.current = {
      x: 0,
      z: 2.5,
      heading: -0.06,
      velocity: 0,
      steerAngle: 0,
      wheelSpin: 0,
      pitch: 0,
      roll: 0
    };
    snapCameraRef.current = true;
    worldHandlesRef.current?.collectibleNodes.forEach((node) => {
      node.collected = false;
      node.strikeTimer = -1;
      node.crystal.scale.setScalar(1);
      node.crystal.position.y = 1.3;
      node.ring.scale.setScalar(1);
      (node.ring.material as THREE.MeshBasicMaterial).opacity = 0.8;
      node.group.visible = true;
    });
  }, [resetNonce]);

  // Start Collector Cruise toward requested destination (or park cleanly if reduced-motion)
  useEffect(() => {
    if (!autoDriveRequest) return;
    const dest = WORLD_DESTINATIONS.find((d) => d.id === autoDriveRequest.destinationId);
    if (!dest) return;

    if (reducedMotionRef.current) {
      cruiseRef.current = {
        target: null,
        docking: false,
        hasLeftPlaza: false,
        highwayIdleTime: 0
      };
      parkedNoticeDestIdRef.current = dest.id;
      physicsRef.current = {
        x: dest.parkTarget.x,
        z: dest.parkTarget.z,
        heading: dest.parkTarget.heading,
        velocity: 0,
        steerAngle: 0,
        wheelSpin: physicsRef.current.wheelSpin,
        pitch: 0,
        roll: 0
      };
      snapCameraRef.current = true;
      onAutoArrivedRef.current(dest);
    } else {
      parkedNoticeDestIdRef.current = null;
      cruiseRef.current = {
        target: dest,
        docking: false,
        hasLeftPlaza: true,
        highwayIdleTime: 0
      };
    }
  }, [autoDriveRequest]);

  // Desktop cursor parallax look offset
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseRef.current.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, []);

  /**
   * Shared destination proximity + automatic dock-on-stop evaluator across WebGL & 2D modes.
   */
  const evaluateDestinationProgress = (
    p: VehiclePhysicsState,
    inp: VehicleInputState,
    delta: number
  ) => {
    let nearbyDest: WorldDestination | null = null;
    let nextUndiscovered: WorldDestination | null = null;
    let currentLoc = "Midnight Highway";
    let minDestDist = Infinity;

    for (const dest of WORLD_DESTINATIONS) {
      const distToDest = Math.hypot(p.x - dest.parkTarget.x * 0.6, p.z - dest.z);
      const isDiscovered = discoveredRef.current.has(dest.id);

      if (distToDest < dest.triggerRadius && distToDest < minDestDist) {
        minDestDist = distToDest;
        nearbyDest = dest;
        currentLoc = dest.title;
      }
      if (!isDiscovered && !nextUndiscovered) {
        nextUndiscovered = dest;
      }
    }

    if (!nextUndiscovered) {
      nextUndiscovered =
        WORLD_DESTINATIONS.find((d) => d.z < p.z - 8) ??
        WORLD_DESTINATIONS[WORLD_DESTINATIONS.length - 1];
    }

    const activeNext = cruiseRef.current.target ?? nextUndiscovered;

    if (modeRef.current === "PLAYING" && cruiseRef.current.target === null) {
      if (nearbyDest) {
        cruiseRef.current.hasLeftPlaza = false;
        cruiseRef.current.highwayIdleTime = 0;

        if (!discoveredRef.current.has(nearbyDest.id)) {
          discoveredRef.current.add(nearbyDest.id);
          onDiscoverRef.current(nearbyDest);
        }

        const isStoppedNearDest =
          Math.abs(p.velocity) < 1.6 && !inp.forward && !inp.backward;

        if (isStoppedNearDest && parkedNoticeDestIdRef.current !== nearbyDest.id) {
          parkedNoticeDestIdRef.current = nearbyDest.id;
          p.velocity = 0;
          onStopAtDestRef.current(nearbyDest);
        }
      } else {
        parkedNoticeDestIdRef.current = null;
        if (Math.abs(p.velocity) > 4.0) {
          cruiseRef.current.hasLeftPlaza = true;
          cruiseRef.current.highwayIdleTime = 0;
        }

        // Player stopped on open highway between stops -> auto-dock smoothly to next destination ahead!
        const playerHoldingControls = inp.forward || inp.left || inp.right;
        const playerActivelyReversing = inp.backward && p.velocity < -0.5;
        if (
          cruiseRef.current.hasLeftPlaza &&
          !playerHoldingControls &&
          !playerActivelyReversing &&
          Math.abs(p.velocity) < 1.5
        ) {
          cruiseRef.current.highwayIdleTime += delta;
          if (cruiseRef.current.highwayIdleTime >= 0.45) {
            const aheadDest =
              WORLD_DESTINATIONS.find((d) => d.z < p.z - 6) ??
              WORLD_DESTINATIONS[WORLD_DESTINATIONS.length - 1];
            cruiseRef.current.target = aheadDest;
            cruiseRef.current.docking = true;
            cruiseRef.current.hasLeftPlaza = false;
            cruiseRef.current.highwayIdleTime = 0;
            onAutoDockStartedRef.current(aheadDest);
          }
        } else {
          cruiseRef.current.highwayIdleTime = 0;
        }
      }
    }

    const drivingStatus: DrivingStatus =
      cruiseRef.current.target !== null
        ? cruiseRef.current.docking ||
          Math.hypot(
            cruiseRef.current.target.parkTarget.x - p.x,
            cruiseRef.current.target.parkTarget.z - p.z
          ) <= 26
          ? "DOCKING"
          : "CRUISING"
        : Math.abs(p.velocity) >= 1.5 || inp.forward || inp.backward
        ? "MANUAL"
        : "PARKED";

    return {
      nearbyDest,
      activeNext,
      currentLoc,
      drivingStatus
    };
  };

  // Three.js WebGL Engine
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
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 820);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const { handles, disposeEnvironment } = buildMidnightWorld(
      scene,
      renderer,
      isMobile,
      registerTex
    );
    worldHandlesRef.current = handles;

    const coupe = createPlayerCoupe(registerTex);
    scene.add(coupe.root);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    const targetCamPos = new THREE.Vector3();
    const targetCamLook = new THREE.Vector3();
    const currentCamLook = new THREE.Vector3(0, 1.4, -22);
    let animId: number | null = null;
    let elapsedTotal = 0;
    let lastTelemetryEmit = 0;
    let lastSignDistance = -1;
    let hasSignaledReady = false;

    const renderFrame = (animate: boolean) => {
      const rawDelta = clock.getDelta();
      const delta = animate ? Math.min(rawDelta, 0.05) : 0;
      elapsedTotal += delta;

      const simResult = advanceVehicleSimulation(
        physicsRef.current,
        inputRef.current,
        modeRef.current,
        portfolioScrollRef.current,
        cruiseRef.current,
        collectedRef.current,
        delta
      );

      if (simResult.arrivedDest) {
        parkedNoticeDestIdRef.current = simResult.arrivedDest.id;
        discoveredRef.current.add(simResult.arrivedDest.id);
        onAutoArrivedRef.current(simResult.arrivedDest);
      }

      const p = physicsRef.current;

      // Update vehicle transform, wheel rotation, front steering & brake lighting
      coupe.root.position.set(p.x, 0, p.z);
      coupe.root.rotation.y = p.heading;
      coupe.bodyTilt.rotation.x = p.pitch;
      coupe.bodyTilt.rotation.z = p.roll;

      coupe.frontSteerPivots.forEach((pivot) => {
        pivot.rotation.y = p.steerAngle;
      });
      coupe.wheelRolls.forEach((wheel) => {
        wheel.rotation.x = -p.wheelSpin;
      });

      const brakeIntensity = simResult.isBraking ? 1 : 0.15;
      coupe.tailBarMat.color.setRGB(1, 0.16 + brakeIntensity * 0.12, 0.22 + brakeIntensity * 0.1);
      coupe.redGlowMat.opacity = 0.52 + brakeIntensity * 0.34;
      coupe.brakeStreakMat.opacity = 0.2 + brakeIntensity * 0.24;
      coupe.rearAsphaltGlow.intensity = 2.2 + brakeIntensity * 2.1;

      // Leapfrog overhead amber streetlights along corridor
      const lampZs = handles.lampZPositions;
      let closestIdx = 0;
      let minZDist = Infinity;
      for (let i = 0; i < lampZs.length; i++) {
        const d = Math.abs(lampZs[i] - p.z);
        if (d < minZDist) {
          minZDist = d;
          closestIdx = i;
        }
      }
      handles.overheadAmberLights[0].position.set(-4.8, 5.4, lampZs[closestIdx]);
      if (lampZs[closestIdx + 1] !== undefined) {
        handles.overheadAmberLights[1].position.set(4.8, 5.4, lampZs[closestIdx + 1]);
      }

      // Sky, stars & moon follow seamlessly on the distant horizon
      handles.skyDome.position.z = p.z;
      handles.moonGroup.position.z = p.z - 220;
      handles.starLayers.forEach((layer, idx) => {
        layer.position.z = p.z;
        const mat = layer.material as THREE.PointsMaterial;
        mat.opacity = 0.58 + 0.22 * Math.sin(elapsedTotal * (1.2 + idx * 0.6));
      });

      const { nearbyDest, activeNext, currentLoc, drivingStatus } =
        evaluateDestinationProgress(p, inputRef.current, delta);

      const activeTravelTargetId = cruiseRef.current.target?.id ?? null;

      // Collectibles animation, bumper-strike collision & strike-burst feedback
      handles.collectibleNodes.forEach((cNode) => {
        if (cNode.strikeTimer >= 0) {
          cNode.strikeTimer += delta * 2.8;
          const t = Math.min(1, cNode.strikeTimer);
          cNode.group.visible = true;
          cNode.crystal.position.y = 1.3 + t * 2.4;
          cNode.crystal.rotation.y += delta * 9;
          cNode.crystal.scale.setScalar(1 + t * 0.7);
          cNode.ring.scale.setScalar(1 + t * 2.1);
          (cNode.ring.material as THREE.MeshBasicMaterial).opacity = 0.85 * (1 - t);
          if (t >= 1) {
            cNode.strikeTimer = -1;
            cNode.group.visible = false;
          }
          return;
        }

        const matchesTripTarget =
          activeTravelTargetId === null || cNode.destinationId === activeTravelTargetId;
        if (collectedRef.current.has(cNode.id) || !matchesTripTarget) {
          cNode.group.visible = false;
          return;
        }
        cNode.group.visible = true;
        cNode.crystal.rotation.y = elapsedTotal * 1.8;
        cNode.crystal.position.y = 1.3 + Math.sin(elapsedTotal * 2.8 + cNode.group.position.z) * 0.16;
        cNode.ring.rotation.z = elapsedTotal * 1.2;

        if (
          modeRef.current === "PLAYING" &&
          isCarStrikingToken(p, cNode.group.position.x, cNode.group.position.z)
        ) {
          cNode.collected = true;
          cNode.strikeTimer = 0.001;
          const tok = COLLECTIBLE_TOKENS.find((t) => t.id === cNode.id);
          if (tok) {
            collectedRef.current.add(tok.id);
            onCollectRef.current(tok);
          }
        }
      });

      // Destination beacon pulse animation
      for (const node of handles.destinationNodes) {
        const dest = node.destination;
        const distToDest = Math.hypot(p.x - dest.parkTarget.x * 0.6, p.z - dest.z);
        const isDiscovered = discoveredRef.current.has(dest.id);
        node.beaconCore.rotation.y = elapsedTotal * 1.4;
        node.beaconRingMat.opacity = distToDest < dest.triggerRadius ? 0.95 : isDiscovered ? 0.35 : 0.65;
      }

      const distNextMeters = Math.max(0, Math.round(Math.abs(p.z - activeNext.z)));
      if (
        activeNext.id === "nit-warangal" &&
        Math.abs(distNextMeters - lastSignDistance) >= 3
      ) {
        lastSignDistance = distNextMeters;
        handles.updateDynamicHighwaySign("NIT WARANGAL", distNextMeters);
      }

      // Smooth Mouse Look + Camera Follow
      if (animate) {
        mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.06;
        mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.06;
      }

      const narrow = camera.aspect < 1.0;
      const forwardDirX = -Math.sin(p.heading);
      const forwardDirZ = -Math.cos(p.heading);

      if (modeRef.current === "TITLE") {
        targetCamPos.set(
          p.x - 2.65 + mouseRef.current.x * 0.45,
          narrow ? 2.2 : 1.78 + mouseRef.current.y * 0.22,
          p.z + 6.95
        );
        targetCamLook.set(p.x + 1.2 + mouseRef.current.x * 0.3, 1.35, p.z - 22);
      } else {
        const camBackDist = narrow ? 9.4 : 7.6 + Math.abs(p.velocity) * 0.035;
        const camSideOffset = modeRef.current === "PORTFOLIO" ? (narrow ? -0.35 : -2.1) : 0;
        const camHeight = narrow ? 2.65 : 2.35;

        targetCamPos.set(
          p.x - forwardDirX * camBackDist + camSideOffset + mouseRef.current.x * 0.38,
          camHeight + mouseRef.current.y * 0.16,
          p.z - forwardDirZ * camBackDist
        );
        targetCamLook.set(
          p.x + forwardDirX * 16 + mouseRef.current.x * 0.25,
          1.35,
          p.z + forwardDirZ * 16
        );
      }

      if (snapCameraRef.current || reducedMotionRef.current) {
        camera.position.copy(targetCamPos);
        currentCamLook.copy(targetCamLook);
        camera.lookAt(currentCamLook);
        snapCameraRef.current = false;
      } else {
        const lerpAlpha = Math.min(1, Math.max(0.08, delta * 7.5));
        camera.position.lerp(targetCamPos, lerpAlpha);
        currentCamLook.lerp(targetCamLook, lerpAlpha);
        camera.lookAt(currentCamLook);
      }

      renderer.render(scene, camera);

      if (elapsedTotal - lastTelemetryEmit > 0.08 || !hasSignaledReady) {
        lastTelemetryEmit = elapsedTotal;
        const progress = Math.min(
          1,
          Math.max(0, (WORLD_START_Z - p.z) / TOTAL_ROUTE_SPAN)
        );
        onTelemetryRef.current({
          x: p.x,
          z: p.z,
          heading: p.heading,
          speedKmh: Math.round(Math.abs(p.velocity) * 3.6),
          drivingStatus,
          autoTargetId: cruiseRef.current.target?.id ?? null,
          currentLocationLabel: currentLoc,
          nextDestination: activeNext,
          distanceToNextMeters: distNextMeters,
          nearbyDestinationId: nearbyDest?.id ?? null,
          routeProgress: progress,
          activeMissionName:
            drivingStatus === "DOCKING" && cruiseRef.current.target
              ? `ARRIVING AT ${cruiseRef.current.target.shortLabel.toUpperCase()}`
              : drivingStatus === "CRUISING" && cruiseRef.current.target
              ? `COLLECTING TO ${cruiseRef.current.target.shortLabel.toUpperCase()}`
              : nearbyDest
              ? `${nearbyDest.missionCode}: ${nearbyDest.missionName}`
              : `HEADING TO ${activeNext.shortLabel.toUpperCase()}`
        });
      }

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
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.InstancedMesh ||
          obj instanceof THREE.Points
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        } else if (obj instanceof THREE.Sprite) {
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      texturesToDispose.forEach((t) => t.dispose());
      disposeEnvironment();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      worldHandlesRef.current = null;
    };
  }, [webglActive, inputRef]);

  // Reduced-motion mode HUD sync
  useEffect(() => {
    if (!reducedMotion) return;
    const p = physicsRef.current;
    const nextDest =
      WORLD_DESTINATIONS.find((d) => !discoveredRef.current.has(d.id)) ??
      WORLD_DESTINATIONS[WORLD_DESTINATIONS.length - 1];
    onTelemetryRef.current({
      x: p.x,
      z: p.z,
      heading: p.heading,
      speedKmh: 0,
      drivingStatus: "PARKED",
      autoTargetId: null,
      currentLocationLabel:
        WORLD_DESTINATIONS.find((d) => Math.abs(p.z - d.z) < d.triggerRadius)?.title ??
        "Midnight Highway",
      nextDestination: nextDest,
      distanceToNextMeters: Math.round(Math.abs(p.z - nextDest.z)),
      nearbyDestinationId:
        WORLD_DESTINATIONS.find((d) => Math.abs(p.z - d.z) < d.triggerRadius)?.id ?? null,
      routeProgress: Math.min(1, Math.max(0, (WORLD_START_Z - p.z) / TOTAL_ROUTE_SPAN)),
      activeMissionName: nextDest ? `${nextDest.missionCode}: ${nextDest.missionName}` : "EXPLORE"
    });
  }, [reducedMotion, autoDriveRequest, resetNonce, discoveredIds]);

  // Playable 2D Canvas Fallback when WebGL is unavailable
  useEffect(() => {
    if (webglActive) return;
    const canvas = fallbackCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeFallback = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeFallback();
    window.addEventListener("resize", resizeFallback);

    let animId: number | null = null;
    let lastTime = performance.now();
    let lastEmit2D = 0;

    const drawFallback = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const simResult = advanceVehicleSimulation(
        physicsRef.current,
        inputRef.current,
        modeRef.current,
        portfolioScrollRef.current,
        cruiseRef.current,
        collectedRef.current,
        delta
      );

      if (simResult.arrivedDest) {
        parkedNoticeDestIdRef.current = simResult.arrivedDest.id;
        discoveredRef.current.add(simResult.arrivedDest.id);
        onAutoArrivedRef.current(simResult.arrivedDest);
      }

      const p = physicsRef.current;
      const w = canvas.width;
      const h = canvas.height;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#050914");
      sky.addColorStop(1, "#091426");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      const pxPerMeter = 12;
      const centerX = w * 0.5;
      const carScreenY = h * 0.7;

      ctx.fillStyle = "#0e192b";
      ctx.fillRect(centerX - ROAD_HALF_WIDTH * pxPerMeter, 0, ROAD_HALF_WIDTH * 2 * pxPerMeter, h);

      const startGridZ = Math.floor(p.z / 25) * 25 + 60;
      for (let gz = startGridZ; gz > p.z - 120; gz -= 12) {
        const sy = carScreenY - (p.z - gz) * pxPerMeter;
        ctx.fillStyle = "rgba(245, 189, 103, 0.7)";
        ctx.fillRect(centerX - 2, sy, 4, 24);
      }

      const { nearbyDest, activeNext, currentLoc, drivingStatus } =
        evaluateDestinationProgress(p, inputRef.current, delta);

      const activeTravelTargetId2D = cruiseRef.current.target?.id ?? null;

      COLLECTIBLE_TOKENS.forEach((tok) => {
        const matchesTripTarget =
          activeTravelTargetId2D === null || tok.destinationId === activeTravelTargetId2D;
        if (collectedRef.current.has(tok.id) || !matchesTripTarget) return;
        if (modeRef.current === "PLAYING" && isCarStrikingToken(p, tok.x, tok.z)) {
          collectedRef.current.add(tok.id);
          onCollectRef.current(tok);
          return;
        }
        const sy = carScreenY - (p.z - tok.z) * pxPerMeter;
        if (sy > -40 && sy < h + 40) {
          const sx = centerX + tok.x * pxPerMeter;
          ctx.fillStyle = tok.color;
          ctx.beginPath();
          ctx.arc(sx, sy, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#050914";
          ctx.font = "bold 9px monospace";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(tok.label, sx, sy);
        }
      });

      WORLD_DESTINATIONS.forEach((d) => {
        const sy = carScreenY - (p.z - d.z) * pxPerMeter;
        if (sy > -120 && sy < h + 120) {
          const sx = centerX + (d.kind === "FINALE" ? 0 : d.plazaSide * 13 * pxPerMeter);
          ctx.fillStyle = "rgba(16, 36, 61, 0.9)";
          ctx.strokeStyle = d.accentColor;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(sx - 70, sy - 28, 140, 56, 10);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#F4F7FC";
          ctx.font = "bold 12px monospace";
          ctx.textAlign = "center";
          ctx.fillText(d.shortLabel, sx, sy + 4);
        }
      });

      ctx.save();
      ctx.translate(centerX + p.x * pxPerMeter, carScreenY);
      ctx.rotate(-p.heading);
      ctx.fillStyle = "#162642";
      ctx.fillRect(-14, -26, 28, 52);
      ctx.fillStyle = simResult.isBraking ? "#ff4a59" : "#ff2b3a";
      ctx.fillRect(-12, 22, 24, 4);
      ctx.fillStyle = "#F4F7FC";
      ctx.fillRect(-11, -26, 8, 4);
      ctx.fillRect(3, -26, 8, 4);
      ctx.restore();

      if (now - lastEmit2D > 80) {
        lastEmit2D = now;
        onTelemetryRef.current({
          x: p.x,
          z: p.z,
          heading: p.heading,
          speedKmh: Math.round(Math.abs(p.velocity) * 3.6),
          drivingStatus,
          autoTargetId: cruiseRef.current.target?.id ?? null,
          currentLocationLabel: currentLoc,
          nextDestination: activeNext,
          distanceToNextMeters: Math.round(Math.abs(p.z - activeNext.z)),
          nearbyDestinationId: nearbyDest?.id ?? null,
          routeProgress: Math.min(1, Math.max(0, (WORLD_START_Z - p.z) / TOTAL_ROUTE_SPAN)),
          activeMissionName:
            drivingStatus === "DOCKING" && cruiseRef.current.target
              ? `ARRIVING AT ${cruiseRef.current.target.shortLabel.toUpperCase()}`
              : drivingStatus === "CRUISING" && cruiseRef.current.target
              ? `COLLECTING TO ${cruiseRef.current.target.shortLabel.toUpperCase()}`
              : activeNext.missionName
        });
      }

      onReadyRef.current?.();
      if (!document.hidden && !reducedMotionRef.current) {
        animId = requestAnimationFrame(drawFallback);
      }
    };

    animId = requestAnimationFrame(drawFallback);
    return () => {
      window.removeEventListener("resize", resizeFallback);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [webglActive, inputRef]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden select-none bg-[#050914] pointer-events-none"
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
