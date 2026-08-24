'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Html, useAnimations } from '@react-three/drei';
import { useRef, useState, useEffect } from 'react';
import * as THREE from 'three';

function Molecule() {
  const groupRef = useRef<THREE.Group>(null);
  const atoms = useRef<THREE.Mesh[]>([]);
  const bonds = useRef<THREE.Mesh[]>([]);
  const [hovered, setHovered] = useState(false);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.15;
      groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.3) * 0.1;
    }
  });

  const colors = ['#3a9d85', '#5ab3a1', '#2d7d6a', '#8cc9c0'];

  return (
    <group ref={groupRef} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        const radius = 2.5;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Math.sin(i * 1.5) * 0.5;

        return (
          <group key={i} position={[x, y, z]}>
            <mesh
              castShadow
              receiveShadow
              onClick={() => setHovered(!hovered)}
            >
              <sphereGeometry args={[0.45, 32, 32]} />
              <meshStandardMaterial
                color={colors[i % colors.length]}
                metalness={0.1}
                roughness={0.3}
                emissive={colors[i % colors.length]}
                emissiveIntensity={hovered ? 0.3 : 0.1}
              />
            </mesh>
            <Html
              position={[0, 0.8, 0]}
              transform
              style={{
                opacity: hovered ? 1 : 0,
                transition: 'opacity 0.3s ease',
                pointerEvents: 'none',
              }}
            >
              <span className="text-xs font-medium text-navy-600 dark:text-navy-300 bg-white/90 dark:bg-navy-900/90 px-1.5 py-0.5 rounded">
                {['O', 'C', 'N', 'H', 'S', 'P'][i]}
              </span>
            </Html>
          </group>
        );
      })}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const next = (i + 1) % 6;
        const angle = (i / 6) * Math.PI * 2;
        const nextAngle = (next / 6) * Math.PI * 2;
        const radius = 2.5;
        const x1 = Math.cos(angle) * radius;
        const z1 = Math.sin(angle) * radius;
        const y1 = Math.sin(i * 1.5) * 0.5;
        const x2 = Math.cos(nextAngle) * radius;
        const z2 = Math.sin(nextAngle) * radius;
        const y2 = Math.sin(next * 1.5) * 0.5;

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const midZ = (z1 + z2) / 2;

        return (
          <mesh
            key={`bond-${i}`}
            position={[midX, midY, midZ]}
            rotation={[
              0,
              Math.atan2(z2 - z1, x2 - x1) - Math.PI / 2,
              Math.acos((y2 - y1) / Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2)),
            ]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[0.08, 0.08, Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2), 8]} />
            <meshStandardMaterial
              color="#2d7d6a"
              metalness={0.2}
              roughness={0.4}
              transparent
              opacity={0.6}
            />
          </mesh>
        );
      })}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial
          color="#3a9d85"
          metalness={0.05}
          roughness={0.8}
          transparent
          opacity={0.15}
        />
      </mesh>
    </group>
  );
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 7]} intensity={1.2} castShadow>
        <directionalLight.shadow.mapSize width={1024} height={1024} />
      </directionalLight>
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#5ab3a1" />
      <pointLight position={[5, -5, 5]} intensity={0.3} color="#8cc9c0" />
    </>
  );
}

function CameraControls() {
  return null;
}

export function HeroScene() {
  return (
    <div className="relative w-full h-full min-h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 35 }}
        shadows
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        className="w-full h-full"
      >
        <color attach="background" args={[0]} />
        <fog attach="fog" args={['#1a1f2b', 5, 20]} />
        <Lights />
        <Molecule />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-t from-surface-dark/60 via-transparent to-transparent pointer-events-none" />
    </div>
  );
}

export function HeroSceneLight() {
  return (
    <div className="relative w-full h-full min-h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 35 }}
        shadows
        gl={{ antialias: true, alpha: true }}
        className="w-full h-full"
      >
        <color attach="background" args={[0]} />
        <fog attach="fog" args={['#f0f7f6', 5, 20]} />
        <Lights />
        <Molecule />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-t from-surface-light/60 via-transparent to-transparent pointer-events-none" />
    </div>
  );
}