"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { createCakeTextures, type CakeTextureSet } from "./cakeTextures";

export interface CakeExperienceProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  dragRotRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
}

const SLICE_ANGLE = Math.PI / 4; // 45-degree triangular wedge
const SLICE_START = -SLICE_ANGLE / 2;
const MAIN_START = SLICE_ANGLE / 2;
const MAIN_LEN = Math.PI * 2 - SLICE_ANGLE;
const CAKE_RADIUS = 1.52;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function bell(a: number, b: number, c: number, d: number, x: number): number {
  return smoothstep(a, b, x) * (1 - smoothstep(c, d, x));
}

/**
 * Sculpted realistic strawberry using LatheGeometry + PBR seed-dimpled skin + 6-leaf calyx
 */
function RealisticStrawberry({
  textures,
  position,
  scale = 1,
  rotation = [0, 0, 0],
}: {
  textures: CakeTextureSet;
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}) {
  const berryGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, -0.15),
      new THREE.Vector2(0.045, -0.13),
      new THREE.Vector2(0.105, -0.05),
      new THREE.Vector2(0.125, 0.04),
      new THREE.Vector2(0.105, 0.11),
      new THREE.Vector2(0.055, 0.14),
      new THREE.Vector2(0.0, 0.145),
    ];
    return new THREE.LatheGeometry(pts, 20);
  }, []);

  useEffect(() => () => berryGeo.dispose(), [berryGeo]);

  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh geometry={berryGeo} castShadow receiveShadow rotation={[Math.PI, 0, 0]}>
        <meshPhysicalMaterial
          map={textures.strawberryMap}
          bumpMap={textures.strawberryBump}
          bumpScale={0.015}
          roughness={0.26}
          metalness={0.02}
          clearcoat={0.65}
          clearcoatRoughness={0.18}
        />
      </mesh>
      {/* 6-leaf green calyx */}
      <group position={[0, -0.115, 0]}>
        {Array.from({ length: 6 }).map((_, idx) => {
          const a = (idx / 6) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.sin(a) * 0.05, 0.01, Math.cos(a) * 0.05]}
              rotation={[0.55, a, 0]}
            >
              <coneGeometry args={[0.032, 0.11, 5]} />
              <meshStandardMaterial color="#346224" roughness={0.58} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/**
 * Hand-piped buttercream star rosette
 */
function CreamRosette({
  textures,
  position,
  scale = 1,
}: {
  textures: CakeTextureSet;
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow position={[0, 0.05, 0]}>
        <coneGeometry args={[0.14, 0.15, 14]} />
        <meshPhysicalMaterial
          map={textures.creamMap}
          bumpMap={textures.creamBump}
          bumpScale={0.02}
          roughness={0.28}
          sheen={0.75}
          sheenColor="#FFFDF9"
        />
      </mesh>
      <mesh castShadow position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.06, 12, 10]} />
        <meshPhysicalMaterial
          map={textures.creamMap}
          roughness={0.26}
          sheen={0.75}
        />
      </mesh>
    </group>
  );
}

/**
 * Layer segment (either 315° main body or 45° slice wedge)
 */
function CakeLayerMesh({
  radius,
  height,
  isSlice = false,
  materialProps,
  cutFaceTexture,
  showCutFaces = true,
}: {
  radius: number;
  height: number;
  isSlice?: boolean;
  materialProps: React.ComponentProps<"meshPhysicalMaterial">;
  cutFaceTexture?: THREE.Texture;
  showCutFaces?: boolean;
}) {
  const thetaStart = isSlice ? SLICE_START : MAIN_START;
  const thetaLength = isSlice ? SLICE_ANGLE : MAIN_LEN;

  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry
          args={[radius, radius, height, 48, 1, false, thetaStart, thetaLength]}
        />
        <meshPhysicalMaterial {...materialProps} />
      </mesh>

      {showCutFaces &&
        [-1, 1].map((side) => {
          const angle = (side * SLICE_ANGLE) / 2;
          return (
            <mesh
              key={side}
              position={[
                (Math.sin(angle) * radius) / 2,
                0,
                (Math.cos(angle) * radius) / 2,
              ]}
              rotation={[0, angle + Math.PI / 2, 0]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[radius, height * 0.992, 0.008]} />
              <meshStandardMaterial
                map={cutFaceTexture}
                color={cutFaceTexture ? "#FFFFFF" : (materialProps.color as string) || "#4A271D"}
                roughness={0.78}
              />
            </mesh>
          );
        })}
    </group>
  );
}

function EnvironmentLighting({ isDark }: { isDark: boolean }) {
  return (
    <>
      <ambientLight intensity={isDark ? 0.55 : 0.72} color="#FFF4E6" />
      <spotLight
        position={[3.8, 6.2, 4.8]}
        angle={0.44}
        penumbra={0.65}
        intensity={isDark ? 3.2 : 2.6}
        color="#FFF9F1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4.5, 2.2, 2.5]} intensity={1.35} color="#F2C7AA" />
      <pointLight position={[3.2, -1.2, -3.5]} intensity={1.0} color="#C47B45" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[0, 5, 2]}
          scale={[7, 3, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          color="#FFF9F1"
        />
        <Lightformer
          form="circle"
          intensity={1.7}
          position={[-4, 2, 3]}
          scale={3.5}
          color="#F2C7AA"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[4, 1.5, -2]}
          scale={[4, 4, 1]}
          color="#E9A1B0"
        />
      </Environment>
    </>
  );
}

function CakeModel({
  scrollProgressRef,
  pointerRef,
  dragRotRef,
  isMobile,
  reducedMotion,
}: CakeExperienceProps) {
  const textures = useMemo(() => createCakeTextures(), []);

  useEffect(() => {
    return () => {
      Object.values(textures).forEach((tex) => tex.dispose());
    };
  }, [textures]);

  const rootRef = useRef<THREE.Group>(null);
  const mainCakeGroupRef = useRef<THREE.Group>(null);
  const bunGroupRef = useRef<THREE.Group>(null);

  const creamStreamRef = useRef<THREE.Mesh>(null);
  const outerButtercreamRef = useRef<THREE.Group>(null);
  const rosettesGroupRef = useRef<THREE.Group>(null);
  const chocStreamRef = useRef<THREE.Mesh>(null);
  const glazeCapRef = useRef<THREE.Group>(null);
  const dripsGroupRef = useRef<THREE.Group>(null);
  const strawberryGroupRef = useRef<THREE.Group>(null);
  const berryRefs = useRef<(THREE.Group | null)[]>([]);
  const sliceGroupRef = useRef<THREE.Group>(null);
  const sliceCreamRef = useRef<THREE.Group>(null);
  const sliceGlazeRef = useRef<THREE.Group>(null);
  const sliceRosetteRef = useRef<THREE.Group>(null);
  const sliceBerryRef = useRef<THREE.Group>(null);
  const knifeRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);

  const dripSeeds = useMemo(() => {
    const count = 18;
    return Array.from({ length: count }).map((_, i) => {
      const angle = MAIN_START + (i / (count - 1)) * MAIN_LEN;
      const len = 0.24 + ((i * 37) % 11) * 0.045;
      const r = CAKE_RADIUS + 0.055;
      return {
        x: Math.sin(angle) * r,
        z: Math.cos(angle) * r,
        len,
      };
    });
  }, []);

  const strawberryTargets = useMemo(() => {
    const count = 7;
    return Array.from({ length: count }).map((_, i) => {
      const angle = MAIN_START + 0.32 + (i / (count - 1)) * (MAIN_LEN - 0.64);
      const radius = CAKE_RADIUS * 0.7;
      return {
        tx: Math.sin(angle) * radius,
        ty: 0.72,
        tz: Math.cos(angle) * radius,
        // Entry offsets from different 3D directions
        ox: Math.sin(angle) * 2.4,
        oy: 2.0 + (i % 3) * 0.45,
        oz: Math.cos(angle) * 2.4,
        rotY: angle,
      };
    });
  }, []);

  const particleSeeds = useMemo(() => {
    const count = isMobile ? 16 : 30;
    return Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      const r = 2.05 + ((i * 19) % 10) * 0.14;
      const y = -0.75 + ((i * 23) % 12) * 0.16;
      return { a, r, y, kind: i % 3 };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current; // 0..1
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // Exact Sequential Cake-Making Flow:
    // 0.00 - 0.16: Stage 0 - Bare Baked Bun only
    // 0.16 - 0.36: Stage 1 - Cream pours from above onto bun & coats it
    // 0.36 - 0.56: Stage 2 - Chocolate ganache pours from above, fills top & drips
    // 0.56 - 0.74: Stage 3 - Cream rosettes & fresh strawberries decorate the cake
    // 0.74 - 0.88: Stage 4 - Knife cuts cake & separates one slice
    // 0.88 - 1.00: Stage 5 - Main cake fades away, leaving ONLY ONE final piece centered on plate!

    const heroScale = (0.86 + smoothstep(0.0, 0.1, p) * 0.14) * 0.88;

    const creamStreamWeight = bell(0.14, 0.19, 0.29, 0.35, p);
    const creamCoatProgress = smoothstep(0.18, 0.34, p);

    const chocStreamWeight = bell(0.35, 0.4, 0.49, 0.54, p);
    const glazeCapProgress = smoothstep(0.38, 0.48, p);
    const dripsProgress = smoothstep(0.44, 0.55, p);

    const rosetteProgress = smoothstep(0.55, 0.63, p);
    const berryProgress = smoothstep(0.59, 0.72, p);

    const knifeWeight = bell(0.73, 0.78, 0.84, 0.88, p);
    const sliceOut = smoothstep(0.77, 0.86, p);
    const singlePieceStage = smoothstep(0.87, 0.94, p);
    const particleFade = 1 - smoothstep(0.88, 0.97, p);

    // Camera choreography (mobile-safe framing: update FOV dynamically so portrait phones never clip cake!)
    const baseZ = isMobile ? 9.2 : 5.15;
    const targetCamZ =
      baseZ -
      smoothstep(0.05, 0.25, p) * (isMobile ? 0.5 : 0.35) -
      sliceOut * (isMobile ? 1.1 : 0.65) -
      singlePieceStage * (isMobile ? 1.2 : 0.65);
    const targetCamY =
      (isMobile ? 2.15 : 1.65) +
      bell(0.15, 0.3, 0.5, 0.65, p) * 0.32 -
      singlePieceStage * 0.25 +
      pointerRef.current.y * 0.2;
    const targetCamX =
      (isMobile ? 0 : Math.sin(p * Math.PI * 2) * 0.2) +
      pointerRef.current.x * 0.26;

    const cam = state.camera;
    if (cam instanceof THREE.PerspectiveCamera) {
      const targetFov = isMobile ? 54 : 34;
      if (Math.abs(cam.fov - targetFov) > 0.1) {
        cam.fov = targetFov;
        cam.updateProjectionMatrix();
      }
    }
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, targetCamX, dt * 4),
      THREE.MathUtils.lerp(cam.position.y, targetCamY, dt * 4),
      THREE.MathUtils.lerp(cam.position.z, targetCamZ, dt * 4)
    );
    cam.lookAt(0, isMobile ? -0.35 : 0.02, 0);

    if (rootRef.current) {
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, heroScale, dt * 6)
      );

      // Dynamic scroll movement + upward lift at end
      const exitLift = smoothstep(0.95, 1.0, p) * 0.9;
      const mobileDrop = isMobile ? -0.26 : 0;
      const targetPosY = mobileDrop + Math.sin(p * Math.PI * 3) * 0.1 + exitLift;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY,
        dt * 5
      );

      const idleSpin = reducedMotion ? 0 : t * 0.18;
      const scrollSpin = p * Math.PI * 4.2;
      const manualSpin = dragRotRef.current.y;
      const targetAngle = idleSpin + scrollSpin + manualSpin;
      // Orient slice toward camera (+Z) when cutting, then angle 3/4 in final single piece stage!
      const nearestFront = Math.round(targetAngle / (Math.PI * 2)) * (Math.PI * 2);
      const cutRotY = THREE.MathUtils.lerp(targetAngle, nearestFront, sliceOut * 0.94);
      const finalRotY = THREE.MathUtils.lerp(cutRotY, nearestFront - 0.55, singlePieceStage);

      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        finalRotY,
        dt * 5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0.1 + sliceOut * 0.08 + dragRotRef.current.x * 0.25,
        dt * 4
      );
    }

    // Main 315° cake shrinks/recedes cleanly when final single piece stage arrives
    if (mainCakeGroupRef.current) {
      const mainScale = Math.max(0.001, 1 - singlePieceStage);
      mainCakeGroupRef.current.scale.setScalar(mainScale);
      mainCakeGroupRef.current.position.z = -singlePieceStage * 1.8;
      mainCakeGroupRef.current.visible = singlePieceStage < 0.96;
    }

    // Stage 1: Cream Pour Stream from top (y = 2.6 -> 0.55)
    if (creamStreamRef.current) {
      creamStreamRef.current.visible = creamStreamWeight > 0.02;
      creamStreamRef.current.scale.set(
        0.5 + creamStreamWeight * 0.5,
        Math.max(0.01, creamStreamWeight),
        0.5 + creamStreamWeight * 0.5
      );
      creamStreamRef.current.position.y = 1.65 - creamStreamWeight * 0.25;
    }

    // Stage 1: Outer buttercream smoothly coats the bun from top down
    if (outerButtercreamRef.current) {
      outerButtercreamRef.current.visible = creamCoatProgress > 0.02;
      outerButtercreamRef.current.scale.set(1, Math.max(0.001, creamCoatProgress), 1);
      outerButtercreamRef.current.position.y = (1 - creamCoatProgress) * 0.54;
    }

    // Stage 2: Chocolate Pour Stream from top
    if (chocStreamRef.current) {
      chocStreamRef.current.visible = chocStreamWeight > 0.02;
      chocStreamRef.current.scale.set(
        0.5 + chocStreamWeight * 0.5,
        Math.max(0.01, chocStreamWeight),
        0.5 + chocStreamWeight * 0.5
      );
      chocStreamRef.current.position.y = 1.7 - chocStreamWeight * 0.22;
    }

    // Stage 2: Glossy Chocolate Ganache Cap expands across top
    if (glazeCapRef.current) {
      glazeCapRef.current.visible = glazeCapProgress > 0.02;
      const s = Math.max(0.001, glazeCapProgress);
      glazeCapRef.current.scale.set(s, 1, s);
    }

    // Stage 2: Chocolate Drips flow down the sides
    if (dripsGroupRef.current) {
      dripsGroupRef.current.visible = dripsProgress > 0.02;
      dripsGroupRef.current.scale.set(1, Math.max(0.001, dripsProgress), 1);
    }

    // Stage 3: Piped Cream Rosettes
    if (rosettesGroupRef.current) {
      rosettesGroupRef.current.visible = rosetteProgress > 0.02;
      rosettesGroupRef.current.scale.setScalar(Math.max(0.001, rosetteProgress));
    }

    // Stage 3: Strawberries fly in from above & land on rosettes
    if (strawberryGroupRef.current) {
      strawberryGroupRef.current.visible = berryProgress > 0.02;
      berryRefs.current.forEach((bGroup, idx) => {
        if (!bGroup || !strawberryTargets[idx]) return;
        const tgt = strawberryTargets[idx];
        const inv = 1 - berryProgress;
        bGroup.position.set(
          tgt.tx + tgt.ox * inv * 0.5,
          tgt.ty + tgt.oy * inv,
          tgt.tz + tgt.oz * inv * 0.5
        );
        bGroup.rotation.set(inv * 1.1, tgt.rotY + inv * Math.PI, inv * 0.6);
        bGroup.scale.setScalar(0.45 + berryProgress * 0.55);
      });
    }

    // Stage 4: Stainless-steel Cake Knife slices down
    if (knifeRef.current) {
      knifeRef.current.visible = knifeWeight > 0.02;
      knifeRef.current.position.y = THREE.MathUtils.lerp(2.2, 0.22, knifeWeight);
      knifeRef.current.position.z = THREE.MathUtils.lerp(2.6, 0.9, knifeWeight);
      knifeRef.current.rotation.x = THREE.MathUtils.lerp(-0.42, 0.04, knifeWeight);
    }

    // Stage 4 & 5: Triangular 45° Cake Slice slides out, then moves to exact plate center!
    if (sliceGroupRef.current) {
      const pullOutZ = sliceOut * 1.15 * (1 - singlePieceStage);
      const centerZ = singlePieceStage * -0.58; // center the triangular wedge over plate origin!
      sliceGroupRef.current.position.z = pullOutZ + centerZ;
      sliceGroupRef.current.position.y = sliceOut * 0.06 * (1 - singlePieceStage);
      sliceGroupRef.current.scale.setScalar(1 + singlePieceStage * 0.18);
    }

    // Sync 45° slice wedge layers with the exact same making stages!
    if (sliceCreamRef.current) {
      sliceCreamRef.current.visible = creamCoatProgress > 0.02;
      sliceCreamRef.current.scale.set(1, Math.max(0.001, creamCoatProgress), 1);
      sliceCreamRef.current.position.y = (1 - creamCoatProgress) * 0.54;
    }
    if (sliceGlazeRef.current) {
      sliceGlazeRef.current.visible = glazeCapProgress > 0.02;
      const gs = Math.max(0.001, glazeCapProgress);
      sliceGlazeRef.current.scale.set(gs, 1, gs);
    }
    if (sliceRosetteRef.current) {
      sliceRosetteRef.current.visible = rosetteProgress > 0.02;
      sliceRosetteRef.current.scale.setScalar(Math.max(0.001, rosetteProgress));
    }
    if (sliceBerryRef.current) {
      sliceBerryRef.current.visible = berryProgress > 0.02;
      sliceBerryRef.current.scale.setScalar(0.45 + berryProgress * 0.55);
      sliceBerryRef.current.position.y = (1 - berryProgress) * 1.4;
    }

    if (particlesRef.current) {
      particlesRef.current.visible = particleFade > 0.03;
      particlesRef.current.scale.setScalar(Math.max(0.001, particleFade));
      if (!reducedMotion) {
        particlesRef.current.rotation.y = t * 0.1;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.04, 0]}>
      {/* Ceramic Pedestal Plate (clean, no vertical ring) */}
      <group position={[0, -0.76, 0]}>
        <mesh receiveShadow castShadow>
          <cylinderGeometry args={[2.02, 1.5, 0.1, 56]} />
          <meshPhysicalMaterial
            color="#FFFDF8"
            roughness={0.12}
            metalness={0.04}
            clearcoat={0.95}
            clearcoatRoughness={0.06}
          />
        </mesh>
      </group>

      {/* Main 315° Cake Body (Fades away in Stage 5 to leave ONE final slice!) */}
      <group ref={mainCakeGroupRef}>
        {/* Stage 0: Bare Baked Sponge Bun */}
        <group ref={bunGroupRef} position={[0, -0.04, 0]}>
          <CakeLayerMesh
            radius={CAKE_RADIUS}
            height={1.12}
            cutFaceTexture={textures.cutFaceMap}
            materialProps={{
              map: textures.spongeMap,
              bumpMap: textures.spongeBump,
              bumpScale: 0.048,
              roughness: 0.88,
            }}
          />
        </group>

        {/* Stage 1: Cream Pour Stream from above + Buttercream Coating */}
        <mesh ref={creamStreamRef} position={[0, 1.65, 0]} visible={false}>
          <cylinderGeometry args={[0.14, 0.34, 2.2, 20]} />
          <meshPhysicalMaterial
            color="#FFF7EA"
            roughness={0.18}
            clearcoat={0.7}
            sheen={0.8}
          />
        </mesh>

        <group ref={outerButtercreamRef} visible={false}>
          <group position={[0, -0.04, 0]}>
            <CakeLayerMesh
              radius={CAKE_RADIUS + 0.045}
              height={1.14}
              cutFaceTexture={textures.cutFaceMap}
              materialProps={{
                map: textures.creamMap,
                bumpMap: textures.creamBump,
                bumpScale: 0.028,
                roughness: 0.3,
                sheen: 0.75,
                sheenColor: "#FFFDF8",
              }}
            />
          </group>
        </group>

        {/* Stage 2: Chocolate Ganache Pour Stream + Top Cap + Drips */}
        <mesh ref={chocStreamRef} position={[0, 1.7, 0]} visible={false}>
          <cylinderGeometry args={[0.11, 0.28, 2.2, 20]} />
          <meshPhysicalMaterial
            color="#3A1C12"
            roughness={0.08}
            clearcoat={1.0}
            clearcoatRoughness={0.05}
          />
        </mesh>

        <group ref={glazeCapRef} position={[0, 0.54, 0]} visible={false}>
          <CakeLayerMesh
            radius={CAKE_RADIUS + 0.06}
            height={0.08}
            showCutFaces={false}
            materialProps={{
              color: "#3A1C12",
              roughness: 0.12,
              metalness: 0.05,
              clearcoat: 1.0,
              clearcoatRoughness: 0.06,
            }}
          />
          {Array.from({ length: 8 }).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.sin(a) * 0.38, 0.07, Math.cos(a) * 0.38]}
                rotation={[0.4, a, 0.6]}
                castShadow
              >
                <torusGeometry args={[0.09, 0.024, 8, 16, Math.PI * 1.3]} />
                <meshPhysicalMaterial
                  color="#26120B"
                  roughness={0.18}
                  clearcoat={0.7}
                />
              </mesh>
            );
          })}
        </group>

        <group ref={dripsGroupRef} position={[0, 0.52, 0]} visible={false}>
          {dripSeeds.map((d, idx) => (
            <group key={idx} position={[d.x, -d.len / 2, d.z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.042, 0.028, d.len, 10]} />
                <meshPhysicalMaterial
                  color="#3A1C12"
                  roughness={0.1}
                  clearcoat={1}
                  clearcoatRoughness={0.06}
                />
              </mesh>
              <mesh position={[0, -d.len / 2, 0]}>
                <sphereGeometry args={[0.04, 10, 10]} />
                <meshPhysicalMaterial
                  color="#3A1C12"
                  roughness={0.1}
                  clearcoat={1}
                  clearcoatRoughness={0.06}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Stage 3: Piped Cream Rosettes + Fresh Strawberries */}
        <group ref={rosettesGroupRef} visible={false}>
          {strawberryTargets.map((tgt, idx) => (
            <CreamRosette
              key={idx}
              textures={textures}
              position={[tgt.tx, 0.58, tgt.tz]}
              scale={1.32}
            />
          ))}
        </group>

        <group ref={strawberryGroupRef} visible={false}>
          {strawberryTargets.map((tgt, idx) => (
            <group
              key={idx}
              ref={(el) => {
                berryRefs.current[idx] = el;
              }}
              position={[tgt.tx, tgt.ty, tgt.tz]}
            >
              <RealisticStrawberry textures={textures} position={[0, 0, 0]} scale={1.1} />
            </group>
          ))}
          <RealisticStrawberry
            textures={textures}
            position={[0, 0.72, -0.08]}
            scale={1.45}
            rotation={[0.08, 0.3, -0.05]}
          />
        </group>
      </group>

      {/* Removable 45° Slice Wedge (Part of the bare bun in Stage 0, builds up with Stages 1-3, separates in Stage 4, stays centered alone in Stage 5!) */}
      <group ref={sliceGroupRef}>
        {/* Slice Bun */}
        <group position={[0, -0.04, 0]}>
          <CakeLayerMesh
            radius={CAKE_RADIUS}
            height={1.12}
            isSlice
            cutFaceTexture={textures.cutFaceMap}
            materialProps={{
              map: textures.spongeMap,
              bumpMap: textures.spongeBump,
              bumpScale: 0.048,
              roughness: 0.88,
            }}
          />
        </group>

        {/* Slice Cream Coat */}
        <group ref={sliceCreamRef} visible={false}>
          <group position={[0, -0.04, 0]}>
            <CakeLayerMesh
              radius={CAKE_RADIUS + 0.045}
              height={1.14}
              isSlice
              cutFaceTexture={textures.cutFaceMap}
              materialProps={{
                map: textures.creamMap,
                bumpMap: textures.creamBump,
                bumpScale: 0.028,
                roughness: 0.3,
                sheen: 0.75,
              }}
            />
          </group>
        </group>

        {/* Slice Chocolate Glaze */}
        <group ref={sliceGlazeRef} position={[0, 0.54, 0]} visible={false}>
          <CakeLayerMesh
            radius={CAKE_RADIUS + 0.06}
            height={0.08}
            isSlice
            showCutFaces={false}
            materialProps={{
              color: "#3A1C12",
              roughness: 0.12,
              clearcoat: 1.0,
              clearcoatRoughness: 0.06,
            }}
          />
        </group>

        {/* Slice Cream Rosette */}
        <group ref={sliceRosetteRef} visible={false}>
          <CreamRosette
            textures={textures}
            position={[0, 0.58, CAKE_RADIUS * 0.7]}
            scale={1.32}
          />
        </group>

        {/* Slice Strawberry */}
        <group ref={sliceBerryRef} visible={false}>
          <RealisticStrawberry
            textures={textures}
            position={[0, 0.72, CAKE_RADIUS * 0.7]}
            scale={1.1}
          />
        </group>
      </group>

      {/* Stainless-Steel Cake Knife */}
      <group ref={knifeRef} position={[0, 2.2, 2.6]} visible={false}>
        <mesh castShadow position={[0, 0, -0.68]}>
          <boxGeometry args={[0.018, 0.2, 1.55]} />
          <meshStandardMaterial color="#E9EEF2" metalness={0.96} roughness={0.12} />
        </mesh>
        <mesh castShadow position={[0, 0.02, 0.45]}>
          <boxGeometry args={[0.075, 0.11, 0.72]} />
          <meshStandardMaterial color="#382018" roughness={0.42} />
        </mesh>
      </group>

      {/* Subtle Fine Cocoa & Flour Dust Motes */}
      <group ref={particlesRef}>
        {particleSeeds.map((seed, i) => {
          const x = Math.sin(seed.a) * seed.r;
          const z = Math.cos(seed.a) * seed.r;
          return (
            <mesh key={i} position={[x, seed.y, z]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshStandardMaterial
                color={seed.kind === 0 ? "#C47B45" : "#FFF4E6"}
                roughness={0.6}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

export function CakeExperience(
  props: CakeExperienceProps & { isDarkScene: boolean }
) {
  return (
    <Canvas
      shadows
      dpr={props.isMobile ? [1, 1.25] : [1, 1.65]}
      camera={{ position: [0, props.isMobile ? 2.15 : 1.65, props.isMobile ? 9.2 : 5.15], fov: props.isMobile ? 54 : 34 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      className="w-full h-full"
    >
      <EnvironmentLighting isDark={props.isDarkScene} />
      <CakeModel {...props} />
      <ContactShadows
        position={[0, -0.84, 0]}
        opacity={0.46}
        scale={8.5}
        blur={2.3}
        far={2.6}
        color="#1A0E0A"
      />
    </Canvas>
  );
}
