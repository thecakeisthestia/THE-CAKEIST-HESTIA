"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function Strawberry({
  position,
  rotation,
  scale = 1,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <Float speed={1.8} rotationIntensity={0.45} floatIntensity={0.65}>
      <group position={position} rotation={rotation} scale={scale}>
        {/* Strawberry body */}
        <mesh castShadow position={[0, 0, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.17, 0.34, 20]} />
          <meshStandardMaterial
            color="#e11d48"
            roughness={0.32}
            metalness={0.05}
          />
        </mesh>
        {/* Rounded top */}
        <mesh castShadow position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.165, 20, 16]} />
          <meshStandardMaterial
            color="#e11d48"
            roughness={0.32}
            metalness={0.05}
          />
        </mesh>
        {/* Green leaves (calyx) */}
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i * Math.PI * 2) / 5;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.08, 0.27, Math.sin(angle) * 0.08]}
              rotation={[0.45, angle, 0.2]}
            >
              <coneGeometry args={[0.055, 0.14, 6]} />
              <meshStandardMaterial color="#3f7d43" roughness={0.5} />
            </mesh>
          );
        })}
      </group>
    </Float>
  );
}

function Cherry({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <Float speed={2.1} rotationIntensity={0.35} floatIntensity={0.7}>
      <group position={position} scale={scale}>
        <mesh castShadow>
          <sphereGeometry args={[0.13, 20, 20]} />
          <meshPhysicalMaterial
            color="#9f1239"
            roughness={0.14}
            clearcoat={0.9}
            clearcoatRoughness={0.1}
          />
        </mesh>
        {/* Stem */}
        <mesh position={[0.03, 0.2, 0]} rotation={[0, 0, -0.22]}>
          <cylinderGeometry args={[0.012, 0.015, 0.28, 8]} />
          <meshStandardMaterial color="#4d7c0f" roughness={0.6} />
        </mesh>
      </group>
    </Float>
  );
}

function CreamSwirl({
  position,
  color = "#FFF7EB",
  scale = 1,
}: {
  position: [number, number, number];
  color?: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0, 0]}>
        <torusGeometry args={[0.075, 0.042, 12, 24]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
      <mesh castShadow position={[0, 0.055, 0]}>
        <coneGeometry args={[0.065, 0.11, 16]} />
        <meshStandardMaterial color={color} roughness={0.38} />
      </mesh>
    </group>
  );
}

function BirthdayCake({ reducedMotion }: { reducedMotion: boolean }) {
  const cakeGroupRef = useRef<THREE.Group>(null);
  const flameRef = useRef<THREE.Mesh>(null);

  const swirlPositions = useMemo(() => {
    const count = 10;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i * Math.PI * 2) / count;
      return [Math.cos(angle) * 0.72, 0.98, Math.sin(angle) * 0.72] as [
        number,
        number,
        number
      ];
    });
  }, []);

  const lowerPearls = useMemo(() => {
    const count = 18;
    return Array.from({ length: count }).map((_, i) => {
      const angle = (i * Math.PI * 2) / count;
      return [Math.cos(angle) * 1.18, -0.27, Math.sin(angle) * 1.18] as [
        number,
        number,
        number
      ];
    });
  }, []);

  useFrame((state, delta) => {
    if (!cakeGroupRef.current) return;

    if (!reducedMotion) {
      cakeGroupRef.current.rotation.y += delta * 0.25;
      // Subtle mouse parallax
      const targetX = state.pointer.y * 0.14;
      const targetZ = -state.pointer.x * 0.14;
      cakeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        cakeGroupRef.current.rotation.x,
        targetX,
        0.05
      );
      cakeGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        cakeGroupRef.current.rotation.z,
        targetZ,
        0.05
      );
    }

    if (flameRef.current && !reducedMotion) {
      const t = state.clock.elapsedTime;
      flameRef.current.scale.y = 1 + Math.sin(t * 9) * 0.12;
      flameRef.current.scale.x = 1 + Math.cos(t * 7) * 0.06;
    }
  });

  return (
    <group ref={cakeGroupRef} position={[0, -0.15, 0]}>
      {/* Rose-Gold & Porcelain Cake Stand */}
      <mesh receiveShadow castShadow position={[0, -0.38, 0]}>
        <cylinderGeometry args={[1.45, 1.38, 0.08, 48]} />
        <meshStandardMaterial
          color="#FFF7EB"
          roughness={0.22}
          metalness={0.12}
        />
      </mesh>
      <mesh castShadow position={[0, -0.44, 0]}>
        <torusGeometry args={[1.42, 0.03, 16, 48]} />
        <meshStandardMaterial color="#D9A08C" roughness={0.25} metalness={0.65} />
      </mesh>
      <mesh castShadow position={[0, -0.76, 0]}>
        <cylinderGeometry args={[0.24, 0.52, 0.68, 32]} />
        <meshStandardMaterial color="#D9A08C" roughness={0.28} metalness={0.55} />
      </mesh>
      <mesh receiveShadow position={[0, -1.12, 0]}>
        <cylinderGeometry args={[0.76, 0.82, 0.07, 36]} />
        <meshStandardMaterial color="#D9A08C" roughness={0.28} metalness={0.55} />
      </mesh>

      {/* Bottom Tier (Pastel Pink Buttercream) */}
      <mesh castShadow receiveShadow position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.18, 1.2, 0.72, 48]} />
        <meshStandardMaterial color="#F7C8D8" roughness={0.48} />
      </mesh>

      {/* Rose-Gold Sugar Pearls around bottom rim */}
      {lowerPearls.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <sphereGeometry args={[0.048, 12, 12]} />
          <meshStandardMaterial
            color="#D9A08C"
            roughness={0.22}
            metalness={0.7}
          />
        </mesh>
      ))}

      {/* Top Tier (Cream & Pink Ombre) */}
      <mesh castShadow receiveShadow position={[0, 0.68, 0]}>
        <cylinderGeometry args={[0.84, 0.86, 0.56, 48]} />
        <meshStandardMaterial color="#FCE8EF" roughness={0.42} />
      </mesh>

      {/* Rich Chocolate Ganache Drip Layer on Top */}
      <mesh castShadow position={[0, 0.94, 0]}>
        <cylinderGeometry args={[0.855, 0.855, 0.09, 48]} />
        <meshPhysicalMaterial
          color="#5C352A"
          roughness={0.22}
          clearcoat={0.65}
        />
      </mesh>

      {/* Chocolate Drips */}
      {[0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4].map((angle, i) => {
        const dripLen = 0.16 + (i % 3) * 0.09;
        return (
          <mesh
            key={i}
            castShadow
            position={[
              Math.cos(angle) * 0.85,
              0.92 - dripLen / 2,
              Math.sin(angle) * 0.85,
            ]}
          >
            <capsuleGeometry args={[0.045, dripLen, 6, 12]} />
            <meshPhysicalMaterial
              color="#5C352A"
              roughness={0.2}
              clearcoat={0.7}
            />
          </mesh>
        );
      })}

      {/* Piped Whipped Cream Swirls */}
      {swirlPositions.map((pos, idx) => (
        <CreamSwirl
          key={idx}
          position={pos}
          color={idx % 2 === 0 ? "#FFF7EB" : "#F7C8D8"}
          scale={0.95}
        />
      ))}

      {/* Center Rose-Gold Candle */}
      <mesh castShadow position={[0, 1.18, 0]}>
        <cylinderGeometry args={[0.042, 0.045, 0.42, 16]} />
        <meshStandardMaterial color="#D9A08C" roughness={0.25} metalness={0.6} />
      </mesh>
      {/* Candle Wick */}
      <mesh position={[0, 1.42, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.06, 8]} />
        <meshStandardMaterial color="#3b231b" />
      </mesh>
      {/* Warm Candle Flame */}
      <mesh ref={flameRef} position={[0, 1.5, 0]}>
        <coneGeometry args={[0.045, 0.14, 16]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={2.2}
          roughness={0.1}
        />
      </mesh>
      <pointLight
        position={[0, 1.6, 0]}
        intensity={1.1}
        distance={3.5}
        color="#fde68a"
      />
    </group>
  );
}

function FloatingDecorations({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <group>
      {/* Floating Strawberries */}
      <Strawberry
        position={[-1.85, 0.75, 0.4]}
        rotation={[0.2, 0.4, -0.3]}
        scale={1.05}
      />
      <Strawberry
        position={[1.9, 0.35, -0.25]}
        rotation={[-0.2, -0.5, 0.35]}
        scale={0.95}
      />
      <Strawberry
        position={[-1.45, -0.55, 0.95]}
        rotation={[0.3, 0.1, 0.25]}
        scale={0.8}
      />

      {/* Floating Cherries */}
      <Cherry position={[1.55, 1.15, 0.55]} scale={1.1} />
      <Cherry position={[-1.55, 1.25, -0.45]} scale={0.95} />
      <Cherry position={[1.35, -0.65, 0.9]} scale={0.9} />

      {/* Floating Cream Swirls */}
      <Float
        speed={reducedMotion ? 0 : 1.5}
        floatIntensity={reducedMotion ? 0 : 0.5}
      >
        <CreamSwirl position={[-2.1, -0.05, -0.4]} color="#FFF7EB" scale={1.2} />
      </Float>
      <Float
        speed={reducedMotion ? 0 : 1.7}
        floatIntensity={reducedMotion ? 0 : 0.5}
      >
        <CreamSwirl position={[2.15, 0.85, 0.2]} color="#F7C8D8" scale={1.1} />
      </Float>
    </group>
  );
}

export default function CakeScene({
  reducedMotion = false,
}: {
  reducedMotion?: boolean;
}) {
  return (
    <div className="w-full h-full min-h-[380px] sm:min-h-[460px] lg:min-h-[560px]">
      <Canvas
        shadows
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.65, 5.2], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.85} color="#FFF7EB" />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.45}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          color="#fff5f7"
        />
        <directionalLight
          position={[-4, 3, -3]}
          intensity={0.65}
          color="#F7C8D8"
        />

        <BirthdayCake reducedMotion={reducedMotion} />
        {!reducedMotion && <FloatingDecorations reducedMotion={reducedMotion} />}

        <Sparkles
          count={reducedMotion ? 12 : 42}
          scale={5.5}
          size={2.8}
          speed={reducedMotion ? 0 : 0.35}
          opacity={0.65}
          color="#D9A08C"
        />

        <ContactShadows
          position={[0, -1.25, 0]}
          opacity={0.32}
          scale={6}
          blur={2.2}
          far={2.5}
          color="#5C352A"
        />
      </Canvas>
    </div>
  );
}
