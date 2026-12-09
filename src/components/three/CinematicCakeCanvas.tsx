"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface CinematicCakeCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
}

const SLICE_ANGLE = Math.PI / 4; // 45-degree slice
const SLICE_START = -SLICE_ANGLE / 2;
const MAIN_START = SLICE_ANGLE / 2;
const MAIN_LEN = Math.PI * 2 - SLICE_ANGLE;
const CAKE_RADIUS = 1.45;

// Smoothstep helper for scene blending
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Bell curve helper: 0 outside [a, d], peaks at 1 between [b, c]
function bell(a: number, b: number, c: number, d: number, x: number): number {
  return smoothstep(a, b, x) * (1 - smoothstep(c, d, x));
}

function Strawberry({
  position,
  scale = 1,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: [number, number, number];
}) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      {/* Berry body */}
      <mesh castShadow position={[0, 0.08, 0]}>
        <coneGeometry args={[0.12, 0.24, 16]} />
        <meshStandardMaterial
          color="#C81E3A"
          roughness={0.38}
          metalness={0.05}
        />
      </mesh>
      {/* Rounded berry top */}
      <mesh castShadow position={[0, -0.02, 0]}>
        <sphereGeometry args={[0.115, 16, 12]} />
        <meshStandardMaterial
          color="#C81E3A"
          roughness={0.38}
          metalness={0.05}
        />
      </mesh>
      {/* Calyx leaves */}
      <mesh position={[0, -0.1, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.13, 0.05, 6]} />
        <meshStandardMaterial color="#3E6B2C" roughness={0.65} />
      </mesh>
    </group>
  );
}

/**
 * Renders a cake layer (either main 315° body or 45° slice) with optional cut-face caps
 */
function CakeTierSegment({
  radius,
  height,
  color,
  roughness = 0.72,
  metalness = 0.04,
  clearcoat = 0,
  isSlice = false,
  innerColor,
}: {
  radius: number;
  height: number;
  color: string;
  roughness?: number;
  metalness?: number;
  clearcoat?: number;
  isSlice?: boolean;
  innerColor?: string;
}) {
  const thetaStart = isSlice ? SLICE_START : MAIN_START;
  const thetaLength = isSlice ? SLICE_ANGLE : MAIN_LEN;
  const capColor = innerColor || color;

  return (
    <group>
      <mesh castShadow receiveShadow>
        <cylinderGeometry
          args={[radius, radius, height, 40, 1, false, thetaStart, thetaLength]}
        />
        {clearcoat > 0 ? (
          <meshPhysicalMaterial
            color={color}
            roughness={roughness}
            metalness={metalness}
            clearcoat={clearcoat}
            clearcoatRoughness={0.12}
          />
        ) : (
          <meshStandardMaterial
            color={color}
            roughness={roughness}
            metalness={metalness}
          />
        )}
      </mesh>

      {/* Cut face caps at -SLICE_ANGLE/2 and +SLICE_ANGLE/2 */}
      {[-1, 1].map((side) => {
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
            <boxGeometry args={[radius, height * 0.99, 0.008]} />
            <meshStandardMaterial
              color={capColor}
              roughness={0.85}
              metalness={0.02}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function ContinuousCakeRig({
  scrollProgressRef,
  pointerRef,
  isMobile,
  reducedMotion,
}: CinematicCakeCanvasProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bottomSpongeRef = useRef<THREE.Group>(null);
  const creamLayerRef = useRef<THREE.Group>(null);
  const topSpongeRef = useRef<THREE.Group>(null);
  const fillingLayerRef = useRef<THREE.Group>(null);
  const glazeGroupRef = useRef<THREE.Group>(null);
  const decorationGroupRef = useRef<THREE.Group>(null);
  const sliceGroupRef = useRef<THREE.Group>(null);
  const knifeRef = useRef<THREE.Group>(null);
  const plateRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Group>(null);

  const dripPositions = useMemo(() => {
    const count = 14;
    return Array.from({ length: count }).map((_, i) => {
      const angle = MAIN_START + (i / (count - 1)) * MAIN_LEN;
      const len = 0.24 + ((i * 37) % 10) * 0.032;
      return {
        x: Math.sin(angle) * (CAKE_RADIUS + 0.015),
        z: Math.cos(angle) * (CAKE_RADIUS + 0.015),
        len,
        angle,
      };
    });
  }, []);

  const particleSeeds = useMemo(() => {
    const count = isMobile ? 14 : 26;
    return Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      const r = 1.95 + ((i * 19) % 10) * 0.12;
      const y = -0.6 + ((i * 23) % 12) * 0.16;
      const type = i % 3; // 0: cocoa/chocolate cube, 1: flour pearl, 2: strawberry accent
      return { a, r, y, type, speed: 0.4 + (i % 5) * 0.12 };
    });
  }, [isMobile]);

  useFrame((state, delta) => {
    const p = scrollProgressRef.current; // 0 .. 1
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // Scene weights across 0..1 timeline:
    // 0.00 - 0.14: Hero
    // 0.14 - 0.28: Scene 01 - Art of Baking
    // 0.28 - 0.44: Scene 02 - Built in Layers (Explode & Assemble)
    // 0.44 - 0.60: Scene 03 - Chocolate Dream (Glaze + Drips)
    // 0.60 - 0.76: Scene 04 - Decorated with Passion (Cream + Strawberries + 360)
    // 0.76 - 0.90: Scene 05 - The Perfect Slice (Plate + Knife + Slice Out)
    // 0.90 - 1.00: Scene 06 - Final Masterpiece

    const explodeWeight = bell(0.25, 0.32, 0.39, 0.46, p);
    const glazeProgress = smoothstep(0.42, 0.52, p);
    const decorProgress = smoothstep(0.58, 0.68, p);
    const plateProgress = smoothstep(0.72, 0.78, p);
    const knifeWeight = bell(0.74, 0.79, 0.85, 0.89, p);
    const sliceOut = bell(0.78, 0.83, 0.91, 0.96, p);
    const particleFade = 1 - smoothstep(0.88, 0.97, p);

    // Camera choreography
    const targetCamZ =
      5.2 -
      smoothstep(0.05, 0.24, p) * 0.75 +
      explodeWeight * 0.55 -
      sliceOut * 0.85 +
      smoothstep(0.9, 1.0, p) * 0.4;
    const targetCamY =
      1.35 + explodeWeight * 0.25 + sliceOut * 0.2 + pointerRef.current.y * 0.25;
    const targetCamX = pointerRef.current.x * 0.35;

    const cam = state.camera;
    const nx = THREE.MathUtils.lerp(cam.position.x, targetCamX, dt * 4);
    const ny = THREE.MathUtils.lerp(cam.position.y, targetCamY, dt * 4);
    const nz = THREE.MathUtils.lerp(cam.position.z, targetCamZ, dt * 4);
    cam.position.set(nx, ny, nz);
    cam.lookAt(0, 0.15, sliceOut * 0.35);

    // Root rotation: smooth continuous spin + scene 04 360° showcase + face slice toward camera in scene 05
    if (rootRef.current) {
      const baseSpin = reducedMotion ? 0 : t * 0.18;
      const scrollSpin = p * Math.PI * 4.5;
      // In Scene 05 (sliceOut > 0.1), orient theta=0 toward camera (+Z)
      const sliceTargetRot = Math.round((baseSpin + scrollSpin) / (Math.PI * 2)) * Math.PI * 2;
      const desiredRotY = THREE.MathUtils.lerp(
        baseSpin + scrollSpin,
        sliceTargetRot,
        sliceOut * 0.92
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        desiredRotY,
        dt * 5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        0.12 + sliceOut * 0.1,
        dt * 4
      );
    }

    // Layer separations (Scene 02)
    if (bottomSpongeRef.current) {
      bottomSpongeRef.current.position.y = THREE.MathUtils.lerp(
        bottomSpongeRef.current.position.y,
        -0.44 - explodeWeight * 0.55,
        dt * 6
      );
    }
    if (creamLayerRef.current) {
      creamLayerRef.current.position.y = THREE.MathUtils.lerp(
        creamLayerRef.current.position.y,
        -0.16 - explodeWeight * 0.15,
        dt * 6
      );
      creamLayerRef.current.position.x = THREE.MathUtils.lerp(
        creamLayerRef.current.position.x,
        explodeWeight * -0.35,
        dt * 6
      );
    }
    if (fillingLayerRef.current) {
      fillingLayerRef.current.position.y = THREE.MathUtils.lerp(
        fillingLayerRef.current.position.y,
        0.02 + explodeWeight * 0.22,
        dt * 6
      );
      fillingLayerRef.current.position.x = THREE.MathUtils.lerp(
        fillingLayerRef.current.position.x,
        explodeWeight * 0.32,
        dt * 6
      );
    }
    if (topSpongeRef.current) {
      topSpongeRef.current.position.y = THREE.MathUtils.lerp(
        topSpongeRef.current.position.y,
        0.3 + explodeWeight * 0.68,
        dt * 6
      );
    }

    // Glaze reveal (Scene 03)
    if (glazeGroupRef.current) {
      glazeGroupRef.current.scale.y = Math.max(0.001, glazeProgress);
      glazeGroupRef.current.visible = glazeProgress > 0.02;
    }

    // Decorations & strawberries drop-in (Scene 04)
    if (decorationGroupRef.current) {
      decorationGroupRef.current.position.y = THREE.MathUtils.lerp(
        1.4,
        0,
        decorProgress
      );
      decorationGroupRef.current.scale.setScalar(
        Math.max(0.001, decorProgress)
      );
      decorationGroupRef.current.visible = decorProgress > 0.02;
    }

    // Plate entrance (Scene 05+)
    if (plateRef.current) {
      plateRef.current.scale.setScalar(0.7 + plateProgress * 0.3);
      plateRef.current.position.y = THREE.MathUtils.lerp(-1.2, -0.74, plateProgress);
    }

    // Knife slicing motion (Scene 05)
    if (knifeRef.current) {
      knifeRef.current.visible = knifeWeight > 0.02;
      knifeRef.current.position.y = THREE.MathUtils.lerp(2.2, 0.2, knifeWeight);
      knifeRef.current.position.z = THREE.MathUtils.lerp(2.6, 0.85, knifeWeight);
      knifeRef.current.rotation.x = THREE.MathUtils.lerp(-0.45, 0.05, knifeWeight);
    }

    // Separating slice wedge (Scene 05)
    if (sliceGroupRef.current) {
      sliceGroupRef.current.position.z = sliceOut * 1.15;
      sliceGroupRef.current.position.y = sliceOut * 0.14;
      sliceGroupRef.current.rotation.x = sliceOut * 0.08;
    }

    // Floating particles
    if (particlesRef.current) {
      particlesRef.current.visible = particleFade > 0.03;
      particlesRef.current.scale.setScalar(Math.max(0.001, particleFade));
      if (!reducedMotion) {
        particlesRef.current.rotation.y = t * 0.12;
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#FFF4E6" />
      <spotLight
        position={[3.5, 6, 4.5]}
        angle={0.42}
        penumbra={0.65}
        intensity={2.4}
        color="#FFF9F1"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-4, 2.5, -2]} intensity={1.1} color="#E9A1B0" />
      <pointLight position={[2.5, -1.5, 3]} intensity={0.8} color="#C47B45" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 5, 2]}
          scale={[6, 3, 1]}
          rotation={[Math.PI / 2, 0, 0]}
          color="#FFF4E6"
        />
        <Lightformer
          form="circle"
          intensity={1.5}
          position={[-4, 2, 3]}
          scale={3}
          color="#F2C7AA"
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          position={[4, 1, -3]}
          scale={[4, 4, 1]}
          color="#C47B45"
        />
      </Environment>

      <group ref={rootRef} position={[0, 0.05, 0]}>
        {/* Ceramic Plate */}
        <group ref={plateRef} position={[0, -0.74, 0]}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[1.95, 1.45, 0.1, 48]} />
            <meshPhysicalMaterial
              color="#FFF9F1"
              roughness={0.14}
              metalness={0.04}
              clearcoat={0.9}
              clearcoatRoughness={0.08}
            />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <torusGeometry args={[1.86, 0.03, 12, 48]} />
            <meshStandardMaterial color="#C47B45" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>

        {/* Main Cake (315 degrees) */}
        <group ref={bottomSpongeRef} position={[0, -0.44, 0]}>
          <CakeTierSegment
            radius={CAKE_RADIUS}
            height={0.42}
            color="#3B2118"
            innerColor="#4E2B20"
            roughness={0.84}
          />
        </group>

        <group ref={creamLayerRef} position={[0, -0.16, 0]}>
          <CakeTierSegment
            radius={CAKE_RADIUS + 0.015}
            height={0.14}
            color="#FFF4E6"
            innerColor="#FFF9F1"
            roughness={0.35}
          />
        </group>

        <group ref={fillingLayerRef} position={[0, 0.02, 0]}>
          <CakeTierSegment
            radius={CAKE_RADIUS - 0.02}
            height={0.1}
            color="#B82942"
            innerColor="#C8324D"
            roughness={0.25}
            clearcoat={0.5}
          />
        </group>

        <group ref={topSpongeRef} position={[0, 0.3, 0]}>
          <CakeTierSegment
            radius={CAKE_RADIUS}
            height={0.44}
            color="#382018"
            innerColor="#4E2B20"
            roughness={0.82}
          />
        </group>

        {/* Glossy Chocolate Glaze + Drips */}
        <group ref={glazeGroupRef} position={[0, 0.53, 0]}>
          <CakeTierSegment
            radius={CAKE_RADIUS + 0.03}
            height={0.08}
            color="#24140F"
            innerColor="#2E1913"
            roughness={0.12}
            metalness={0.06}
            clearcoat={1}
          />
          {dripPositions.map((d, idx) => (
            <group key={idx} position={[d.x, -d.len / 2, d.z]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.045, 0.032, d.len, 10]} />
                <meshPhysicalMaterial
                  color="#24140F"
                  roughness={0.1}
                  clearcoat={1}
                />
              </mesh>
              <mesh position={[0, -d.len / 2, 0]}>
                <sphereGeometry args={[0.042, 10, 10]} />
                <meshPhysicalMaterial
                  color="#24140F"
                  roughness={0.1}
                  clearcoat={1}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Buttercream Swirls & Fresh Strawberries (Scene 04+) */}
        <group ref={decorationGroupRef} position={[0, 0.58, 0]}>
          {Array.from({ length: 8 }).map((_, i) => {
            const angle = MAIN_START + 0.25 + (i / 7) * (MAIN_LEN - 0.5);
            const r = CAKE_RADIUS * 0.72;
            const x = Math.sin(angle) * r;
            const z = Math.cos(angle) * r;
            return (
              <group key={i} position={[x, 0, z]}>
                <mesh castShadow position={[0, 0.06, 0]}>
                  <sphereGeometry args={[0.14, 14, 12]} />
                  <meshStandardMaterial color="#FFF4E6" roughness={0.35} />
                </mesh>
                {i % 2 === 0 && (
                  <Strawberry
                    position={[0, 0.22, 0]}
                    scale={0.95}
                    rotation={[0.15, angle, 0.1]}
                  />
                )}
              </group>
            );
          })}
          {/* Centerpiece Strawberry */}
          <Strawberry position={[0, 0.18, -0.15]} scale={1.25} rotation={[0.1, 0, -0.08]} />
        </group>

        {/* Removable 45° Slice Wedge (Moves forward in Scene 05) */}
        <group ref={sliceGroupRef}>
          <group position={[0, -0.44, 0]}>
            <CakeTierSegment
              radius={CAKE_RADIUS}
              height={0.42}
              color="#3B2118"
              innerColor="#4E2B20"
              roughness={0.84}
              isSlice
            />
          </group>
          <group position={[0, -0.16, 0]}>
            <CakeTierSegment
              radius={CAKE_RADIUS + 0.015}
              height={0.14}
              color="#FFF4E6"
              innerColor="#FFF9F1"
              roughness={0.35}
              isSlice
            />
          </group>
          <group position={[0, 0.02, 0]}>
            <CakeTierSegment
              radius={CAKE_RADIUS - 0.02}
              height={0.1}
              color="#B82942"
              innerColor="#C8324D"
              roughness={0.25}
              clearcoat={0.5}
              isSlice
            />
          </group>
          <group position={[0, 0.3, 0]}>
            <CakeTierSegment
              radius={CAKE_RADIUS}
              height={0.44}
              color="#382018"
              innerColor="#4E2B20"
              roughness={0.82}
              isSlice
            />
          </group>
          <group position={[0, 0.53, 0]}>
            <CakeTierSegment
              radius={CAKE_RADIUS + 0.03}
              height={0.08}
              color="#24140F"
              innerColor="#2E1913"
              roughness={0.12}
              clearcoat={1}
              isSlice
            />
          </group>
          <group position={[0, 0.65, CAKE_RADIUS * 0.68]}>
            <mesh castShadow>
              <sphereGeometry args={[0.13, 14, 12]} />
              <meshStandardMaterial color="#FFF4E6" roughness={0.35} />
            </mesh>
            <Strawberry position={[0, 0.16, 0]} scale={0.95} />
          </group>
        </group>

        {/* Metallic Cake Knife (Enters in Scene 05) */}
        <group ref={knifeRef} position={[0, 2.2, 2.6]} visible={false}>
          {/* Blade */}
          <mesh castShadow position={[0, 0, -0.65]}>
            <boxGeometry args={[0.02, 0.18, 1.5]} />
            <meshStandardMaterial
              color="#E8ECEF"
              metalness={0.92}
              roughness={0.14}
            />
          </mesh>
          {/* Rosewood Handle */}
          <mesh castShadow position={[0, 0.02, 0.45]}>
            <boxGeometry args={[0.07, 0.11, 0.72]} />
            <meshStandardMaterial color="#5C352A" roughness={0.45} />
          </mesh>
        </group>

        {/* Floating Ingredients & Cocoa Particles */}
        <group ref={particlesRef}>
          {particleSeeds.map((seed, i) => {
            const x = Math.sin(seed.a) * seed.r;
            const z = Math.cos(seed.a) * seed.r;
            if (seed.type === 0) {
              return (
                <mesh
                  key={i}
                  position={[x, seed.y, z]}
                  rotation={[i * 0.5, i * 0.7, 0]}
                >
                  <boxGeometry args={[0.09, 0.06, 0.09]} />
                  <meshStandardMaterial color="#382018" roughness={0.25} />
                </mesh>
              );
            }
            if (seed.type === 1) {
              return (
                <mesh key={i} position={[x, seed.y, z]}>
                  <sphereGeometry args={[0.045, 8, 8]} />
                  <meshStandardMaterial color="#FFF4E6" roughness={0.7} />
                </mesh>
              );
            }
            return (
              <mesh key={i} position={[x, seed.y, z]}>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshStandardMaterial color="#E9A1B0" roughness={0.4} />
              </mesh>
            );
          })}
        </group>
      </group>

      <ContactShadows
        position={[0, -0.82, 0]}
        opacity={0.42}
        scale={8}
        blur={2.4}
        far={2.5}
        color="#241713"
      />
    </>
  );
}

export function CinematicCakeCanvas(props: CinematicCakeCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={props.isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 1.35, 5.2], fov: 38 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      className="w-full h-full pointer-events-none"
    >
      <ContinuousCakeRig {...props} />
    </Canvas>
  );
}
