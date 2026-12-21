'use client';

import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { prefersReducedMotion } from '@/lib/motion';

class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function Sculpture({ reducedMotion, isClientPalette }: { reducedMotion: boolean; isClientPalette: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const colors = useMemo(
    () => (isClientPalette
      ? { primary: '#43302E', secondary: '#C1DBE8', accent: '#FFF1B5', wire: '#43302E' }
      : { primary: '#171614', secondary: '#EDE6D8', accent: '#C85A32', wire: '#171614' }),
    [isClientPalette],
  );

  useFrame((state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetY = state.pointer.x * 0.45 + t * 0.14;
    const targetX = -state.pointer.y * 0.32 + Math.sin(t * 0.35) * 0.08;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, Math.min(1, delta * 3.2));
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, Math.min(1, delta * 3.2));
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.18;
      ringRef.current.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.25) * 0.12;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = -t * 0.22;
      coreRef.current.rotation.x = t * 0.15;
    }
  });

  return (
    <Float speed={reducedMotion ? 0 : 1.15} rotationIntensity={reducedMotion ? 0 : 0.15} floatIntensity={reducedMotion ? 0 : 0.35}>
      <group ref={groupRef} scale={0.78}>
        {/* Architectural twisted ribbon monolith */}
        <mesh castShadow receiveShadow>
          <torusKnotGeometry args={[1.18, 0.27, 160, 28, 2, 3]} />
          <meshStandardMaterial color={colors.primary} roughness={0.42} metalness={0.22} />
        </mesh>

        {/* Secondary warm porcelain ring */}
        <mesh ref={ringRef} rotation={[Math.PI * 0.36, 0.4, 0]}>
          <torusGeometry args={[1.92, 0.045, 24, 128]} />
          <meshStandardMaterial color={colors.secondary} roughness={0.5} metalness={0.12} />
        </mesh>

        {/* Hairline precision compass ring */}
        <mesh rotation={[-Math.PI * 0.42, -0.3, 0.2]}>
          <torusGeometry args={[2.22, 0.014, 16, 128]} />
          <meshStandardMaterial color={colors.wire} roughness={0.6} metalness={0.4} transparent opacity={0.55} />
        </mesh>

        {/* Restrained burnt-orange mineral core */}
        <mesh ref={coreRef} position={[0, 0, 0]}>
          <icosahedronGeometry args={[0.52, 1]} />
          <meshStandardMaterial color={colors.accent} roughness={0.28} metalness={0.16} />
        </mesh>
      </group>
    </Float>
  );
}

function hasWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

export function HeroScene3D({ fallback }: { fallback: ReactNode }) {
  const [supported, setSupported] = useState(() => hasWebGL());
  const [reduced] = useState(() => prefersReducedMotion());
  const [isClientPalette, setIsClientPalette] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.palette === 'client',
  );

  useEffect(() => {
    const syncPalette = () => setIsClientPalette(document.documentElement.dataset.palette === 'client');
    const observer = new MutationObserver(syncPalette);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-palette'] });
    return () => observer.disconnect();
  }, []);

  if (!supported) return <>{fallback}</>;

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div className="hero-3d-canvas" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 5.8], fov: 38 }}
          dpr={[1, 1.75]}
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setSupported(false);
            }, false);
          }}
        >
          <ambientLight intensity={0.9} />
          <directionalLight position={[4.5, 5.5, 4.5]} intensity={1.85} color="#FFF8EC" />
          <directionalLight position={[-4.5, -3, 2]} intensity={0.8} color="#FFE5D4" />
          <pointLight position={[2, -1, 3]} intensity={1.1} color={isClientPalette ? '#C1DBE8' : '#C85A32'} />
          <Sculpture reducedMotion={reduced} isClientPalette={isClientPalette} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
