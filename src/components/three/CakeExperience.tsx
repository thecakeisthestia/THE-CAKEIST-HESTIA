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
  const bottomSpongeRef = useRef<THREE.Group>(null);
  const creamFillingRef = useRef<THREE.Group>(null);
  const middleSpongeRef = useRef<THREE.Group>(null);
  const berryFillingRef = useRef<THREE.Group>(null);
  const topSpongeRef = useRef<THREE.Group>(null);

  const outerButtercreamRef = useRef<THREE.Group>(null);
  const glazeGroupRef = useRef<THREE.Group>(null);
  const strawberryGroupRef = useRef<THREE.Group>(null);
  const berryRefs = useRef<(THREE.Group | null)[]>([]);
  const sliceGroupRef = useRef<THREE.Group>(null);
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

    // Timeline segments:
    // 0.00 - 0.12: Hero (full masterpiece scales 0.78 -> 1.0)
    // 0.12 - 0.24: Scene 01 - Rotating Baked Sponge ("THE ART OF BAKING.")
    // 0.24 - 0.38: Scene 02 - Exploded Cake ("BUILT WITH LOVE, LAYER BY LAYER.")
    // 0.38 - 0.52: Scene 03 - Cream Application ("EVERY DETAIL MATTERS.")
    // 0.52 - 0.66: Scene 04 - Chocolate Dripping ("PURE CHOCOLATE PERFECTION.")
    // 0.66 - 0.80: Scene 05 - Strawberry Decoration ("DECORATED WITH PASSION.")
    // 0.80 - 0.92: Scene 06 - Realistic Cake Cutting ("ONE SLICE. ENDLESS HAPPINESS.")
    // 0.92 - 1.00: Scene 07 - Final Masterpiece ("MADE FOR YOUR SWEETEST MOMENTS.")

    const heroScale = (0.78 + smoothstep(0.0, 0.08, p) * 0.22) * 0.88;
    const explodeWeight = bell(0.22, 0.28, 0.34, 0.4, p);
    // Hero (p < 0.11) shows full decorated cake; Scene 01-02 reveal baked sponge & 5 layers; Scene 03+ builds back up!
    const creamVisible = p < 0.1 ? 1 : smoothstep(0.38, 0.47, p);
    const glazeProgress = p < 0.1 ? 1 : smoothstep(0.51, 0.6, p);
    const berryProgress = p < 0.1 ? 1 : smoothstep(0.65, 0.75, p);
    const knifeWeight = bell(0.79, 0.83, 0.88, 0.92, p);
    const sliceOut = bell(0.82, 0.86, 0.92, 0.96, p);
    const particleFade = 1 - smoothstep(0.9, 0.98, p);

    // Camera choreography (mobile-safe framing so cake never clips or overlaps top text)
    const baseZ = isMobile ? 7.4 : 5.15;
    const targetCamZ =
      baseZ -
      smoothstep(0.04, 0.2, p) * 0.4 +
      explodeWeight * 0.85 -
      bell(0.39, 0.44, 0.5, 0.54, p) * 0.45 -
      sliceOut * 0.75 +
      smoothstep(0.9, 1.0, p) * 0.6;
    const targetCamY =
      (isMobile ? 1.85 : 1.65) +
      explodeWeight * 0.42 +
      sliceOut * 0.16 +
      pointerRef.current.y * 0.2;
    const targetCamX =
      (isMobile ? 0 : Math.sin(p * Math.PI * 2) * 0.28) +
      pointerRef.current.x * 0.28;

    const cam = state.camera;
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, targetCamX, dt * 4),
      THREE.MathUtils.lerp(cam.position.y, targetCamY, dt * 4),
      THREE.MathUtils.lerp(cam.position.z, targetCamZ, dt * 4)
    );
    cam.lookAt(0, isMobile ? -0.15 : 0.05, sliceOut * 0.35);

    if (rootRef.current) {
      rootRef.current.scale.setScalar(
        THREE.MathUtils.lerp(rootRef.current.scale.x, heroScale, dt * 6)
      );

      // Move cake dynamically WITH scroll: gentle vertical travel + exit upward at end of Scene 07
      const exitLift = smoothstep(0.9, 1.0, p) * 1.45;
      const mobileDrop = isMobile ? -0.28 : 0;
      const targetPosY = mobileDrop + Math.sin(p * Math.PI * 3) * 0.14 + exitLift;
      const targetPosX = isMobile ? 0 : Math.sin(p * Math.PI * 2) * 0.22;
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPosY,
        dt * 5
      );
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPosX,
        dt * 5
      );

      const idleSpin = reducedMotion ? 0 : t * 0.18;
      const scrollSpin = p * Math.PI * 5;
      const manualSpin = dragRotRef.current.y;
      const targetAngle = idleSpin + scrollSpin + manualSpin;
      // In Scene 06 (cutting), orient theta=0 slice wedge toward camera (+Z)
      const nearestFront = Math.round(targetAngle / (Math.PI * 2)) * (Math.PI * 2);
      const finalRotY = THREE.MathUtils.lerp(targetAngle, nearestFront, sliceOut * 0.94);

      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        finalRotY,
        dt * 5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0.1 + sliceOut * 0.12 + dragRotRef.current.x * 0.25,
        dt * 4
      );
    }

    // 5 Inner Layers Vertical Explosion (Scene 02)
    if (bottomSpongeRef.current) {
      bottomSpongeRef.current.position.y = THREE.MathUtils.lerp(
        bottomSpongeRef.current.position.y,
        -0.46 - explodeWeight * 0.65,
        dt * 6
      );
    }
    if (creamFillingRef.current) {
      creamFillingRef.current.position.y = THREE.MathUtils.lerp(
        creamFillingRef.current.position.y,
        -0.25 - explodeWeight * 0.28,
        dt * 6
      );
    }
    if (middleSpongeRef.current) {
      middleSpongeRef.current.position.y = THREE.MathUtils.lerp(
        middleSpongeRef.current.position.y,
        -0.04 + explodeWeight * 0.05,
        dt * 6
      );
    }
    if (berryFillingRef.current) {
      berryFillingRef.current.position.y = THREE.MathUtils.lerp(
        berryFillingRef.current.position.y,
        0.14 + explodeWeight * 0.36,
        dt * 6
      );
    }
    if (topSpongeRef.current) {
      topSpongeRef.current.position.y = THREE.MathUtils.lerp(
        topSpongeRef.current.position.y,
        0.36 + explodeWeight * 0.72,
        dt * 6
      );
    }

    // Outer buttercream sleeve & rosettes (Scene 03)
    if (outerButtercreamRef.current) {
      const s = Math.max(0.001, creamVisible);
      outerButtercreamRef.current.visible = creamVisible > 0.03;
      outerButtercreamRef.current.scale.set(1, s, 1);
    }

    // Chocolate glaze & drips (Scene 04)
    if (glazeGroupRef.current) {
      glazeGroupRef.current.visible = glazeProgress > 0.03;
      glazeGroupRef.current.scale.set(1, Math.max(0.001, glazeProgress), 1);
    }

    // Individual strawberries flying in from 3D directions (Scene 05)
    if (strawberryGroupRef.current) {
      strawberryGroupRef.current.visible = berryProgress > 0.02;
      berryRefs.current.forEach((bGroup, idx) => {
        if (!bGroup || !strawberryTargets[idx]) return;
        const tgt = strawberryTargets[idx];
        const inv = 1 - berryProgress;
        bGroup.position.set(
          tgt.tx + tgt.ox * inv,
          tgt.ty + tgt.oy * inv,
          tgt.tz + tgt.oz * inv
        );
        bGroup.rotation.set(inv * 1.4, tgt.rotY + inv * Math.PI, inv * 0.8);
        bGroup.scale.setScalar(0.5 + berryProgress * 0.5);
      });
    }

    // Stainless-steel Cake Knife (Scene 06)
    if (knifeRef.current) {
      knifeRef.current.visible = knifeWeight > 0.02;
      knifeRef.current.position.y = THREE.MathUtils.lerp(2.2, 0.22, knifeWeight);
      knifeRef.current.position.z = THREE.MathUtils.lerp(2.6, 0.9, knifeWeight);
      knifeRef.current.rotation.x = THREE.MathUtils.lerp(-0.42, 0.04, knifeWeight);
    }

    // Triangular 45° Cake Slice moving outward (Scene 06)
    if (sliceGroupRef.current) {
      sliceGroupRef.current.position.z = sliceOut * 1.25;
      sliceGroupRef.current.position.y = sliceOut * 0.14;
      sliceGroupRef.current.rotation.x = sliceOut * 0.09;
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

      {/* 5 Inner Cake Layers (315° main body) */}
      <group ref={bottomSpongeRef} position={[0, -0.46, 0]}>
        <CakeLayerMesh
          radius={CAKE_RADIUS}
          height={0.28}
          materialProps={{
            map: textures.spongeMap,
            bumpMap: textures.spongeBump,
            bumpScale: 0.045,
            roughness: 0.88,
          }}
        />
      </group>

      <group ref={creamFillingRef} position={[0, -0.25, 0]}>
        <CakeLayerMesh
          radius={CAKE_RADIUS - 0.01}
          height={0.14}
          materialProps={{
            map: textures.creamMap,
            bumpMap: textures.creamBump,
            bumpScale: 0.02,
            roughness: 0.3,
            sheen: 0.7,
          }}
        />
      </group>

      <group ref={middleSpongeRef} position={[0, -0.04, 0]}>
        <CakeLayerMesh
          radius={CAKE_RADIUS}
          height={0.26}
          materialProps={{
            map: textures.spongeMap,
            bumpMap: textures.spongeBump,
            bumpScale: 0.045,
            roughness: 0.88,
          }}
        />
      </group>

      <group ref={berryFillingRef} position={[0, 0.14, 0]}>
        <CakeLayerMesh
          radius={CAKE_RADIUS - 0.02}
          height={0.11}
          materialProps={{
            color: "#B91D3A",
            roughness: 0.22,
            clearcoat: 0.6,
          }}
        />
      </group>

      <group ref={topSpongeRef} position={[0, 0.36, 0]}>
        <CakeLayerMesh
          radius={CAKE_RADIUS}
          height={0.32}
          materialProps={{
            map: textures.spongeMap,
            bumpMap: textures.spongeBump,
            bumpScale: 0.045,
            roughness: 0.88,
          }}
        />
      </group>

      {/* Outer Smooth Buttercream Coat + Cut Cross-Section Caps + Hand-Piped Rosettes */}
      <group ref={outerButtercreamRef}>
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
        {/* Top Piped Cream Rosettes */}
        {strawberryTargets.map((tgt, idx) => (
          <CreamRosette
            key={idx}
            textures={textures}
            position={[tgt.tx, 0.58, tgt.tz]}
            scale={1.32}
          />
        ))}
      </group>

      {/* Glossy Chocolate Ganache Cap + 18 Organic Drips + Chocolate Curls */}
      <group ref={glazeGroupRef} position={[0, 0.54, 0]}>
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
        {/* Chocolate Curls / Shavings on Center Top */}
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

      {/* Sculpted Realistic Strawberries */}
      <group ref={strawberryGroupRef}>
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
        {/* Centerpiece Hero Strawberry */}
        <RealisticStrawberry
          textures={textures}
          position={[0, 0.72, -0.08]}
          scale={1.45}
          rotation={[0.08, 0.3, -0.05]}
        />
      </group>

      {/* Removable 45° Slice Wedge (Separates in Scene 06 with Full Layered Cross-Section!) */}
      <group ref={sliceGroupRef}>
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
        <group position={[0, 0.54, 0]}>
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
        <CreamRosette
          textures={textures}
          position={[0, 0.58, CAKE_RADIUS * 0.7]}
          scale={1.32}
        />
        <RealisticStrawberry
          textures={textures}
          position={[0, 0.72, CAKE_RADIUS * 0.7]}
          scale={1.1}
        />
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
      camera={{ position: [0, props.isMobile ? 1.85 : 1.65, props.isMobile ? 7.4 : 5.15], fov: props.isMobile ? 44 : 34 }}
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
