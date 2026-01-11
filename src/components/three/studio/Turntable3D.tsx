/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Turntable3DProps {
  scrollOffset: number
  position?: [number, number, number]
  scale?: number
}

// Chrome material with high reflection
function useChromeMaterial() {
  return useMemo(() => ({
    color: '#2a2a2a',
    metalness: 0.95,
    roughness: 0.05,
    envMapIntensity: 1.5,
  }), [])
}

// Brushed metal material
function useBrushedMetalMaterial() {
  return useMemo(() => ({
    color: '#3a3a3a',
    metalness: 0.85,
    roughness: 0.25,
  }), [])
}

// Rubber material (for feet, pads)
function useRubberMaterial() {
  return useMemo(() => ({
    color: '#111111',
    metalness: 0.0,
    roughness: 0.95,
  }), [])
}

// Vinyl record material
function useVinylMaterial() {
  return useMemo(() => ({
    color: '#0a0a0a',
    metalness: 0.3,
    roughness: 0.4,
  }), [])
}

// Base chassis of the turntable
function TurntableBase() {
  const chrome = useChromeMaterial()
  const brushed = useBrushedMetalMaterial()
  const rubber = useRubberMaterial()

  return (
    <group>
      {/* Main body - beveled rectangle */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[3.5, 0.2, 2.8]} />
        <meshStandardMaterial {...chrome} />
      </mesh>

      {/* Top plate - slightly raised */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[3.4, 0.04, 2.7]} />
        <meshStandardMaterial {...brushed} />
      </mesh>

      {/* Front bevel */}
      <mesh position={[0, 0.05, 1.35]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[3.4, 0.08, 0.1]} />
        <meshStandardMaterial {...chrome} />
      </mesh>

      {/* Rubber feet - 4 corners */}
      {[
        [-1.5, -0.15, 1.2],
        [1.5, -0.15, 1.2],
        [-1.5, -0.15, -1.2],
        [1.5, -0.15, -1.2],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <cylinderGeometry args={[0.15, 0.18, 0.1, 16]} />
          <meshStandardMaterial {...rubber} />
        </mesh>
      ))}

      {/* Power/brand badge */}
      <mesh position={[1.4, 0.15, 1.2]}>
        <boxGeometry args={[0.4, 0.02, 0.15]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.5}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
    </group>
  )
}

// Control panel with buttons and sliders
function ControlPanel({ isPlaying }: { isPlaying: boolean }) {
  const buttonRef = useRef<THREE.Mesh>(null)
  const sliderRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    // Pulsing start/stop button when playing
    if (buttonRef.current && isPlaying) {
      const pulse = Math.sin(state.clock.elapsedTime * 3) * 0.2 + 0.8
      buttonRef.current.material.emissiveIntensity = pulse
    }
  })

  return (
    <group position={[-1.2, 0.16, 0.8]}>
      {/* Start/Stop button */}
      <mesh ref={buttonRef} position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.04, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
          emissive="#0066FF"
          emissiveIntensity={isPlaying ? 0.8 : 0.2}
        />
      </mesh>

      {/* Button ring glow */}
      <mesh position={[0, 0.05, 0]}>
        <torusGeometry args={[0.14, 0.01, 8, 32]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={isPlaying ? 1 : 0.3}
        />
      </mesh>

      {/* Pitch slider track */}
      <mesh position={[0.5, 0.02, 0]}>
        <boxGeometry args={[0.08, 0.02, 0.8]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Pitch slider knob */}
      <mesh ref={sliderRef} position={[0.5, 0.05, 0]}>
        <boxGeometry args={[0.15, 0.04, 0.1]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Speed selector - 33/45 */}
      <mesh position={[1, 0.03, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.03, 16]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Speed indicator dots */}
      <mesh position={[1, 0.05, 0.12]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  )
}

// Platter and vinyl record
function PlatterAssembly({ rotation }: { rotation: number }) {
  const vinyl = useVinylMaterial()
  const brushed = useBrushedMetalMaterial()

  // Create groove rings for vinyl texture
  const grooveRings = useMemo(() => {
    const rings = []
    for (let i = 0; i < 30; i++) {
      const radius = 0.25 + i * 0.035
      rings.push({ radius, opacity: 0.15 + (i % 3) * 0.05 })
    }
    return rings
  }, [])

  return (
    <group position={[0.3, 0.18, -0.2]} rotation={[0, rotation, 0]}>
      {/* Outer platter - chrome edge */}
      <mesh>
        <cylinderGeometry args={[1.3, 1.3, 0.08, 64]} />
        <meshStandardMaterial {...brushed} />
      </mesh>

      {/* Platter edge highlight */}
      <mesh position={[0, 0.04, 0]}>
        <torusGeometry args={[1.28, 0.02, 8, 64]} />
        <meshStandardMaterial
          color="#4a4a4a"
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>

      {/* Slip mat - felt texture */}
      <mesh position={[0, 0.045, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.01, 64]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.0}
          roughness={0.9}
        />
      </mesh>

      {/* Vinyl record */}
      <mesh position={[0, 0.055, 0]}>
        <cylinderGeometry args={[1.15, 1.15, 0.02, 64]} />
        <meshStandardMaterial {...vinyl} />
      </mesh>

      {/* Vinyl groove detail - concentric rings */}
      {grooveRings.map((ring, i) => (
        <mesh key={i} position={[0, 0.066, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ring.radius, ring.radius + 0.008, 64]} />
          <meshStandardMaterial
            color="#151515"
            transparent
            opacity={ring.opacity}
            metalness={0.4}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Record label */}
      <mesh position={[0, 0.068, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.2, 32]} />
        <meshStandardMaterial
          color="#0066FF"
          metalness={0.3}
          roughness={0.6}
          emissive="#0066FF"
          emissiveIntensity={0.15}
        />
      </mesh>

      {/* Center label ring */}
      <mesh position={[0, 0.069, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.15, 0.18, 32]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>

      {/* Spindle */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.08, 16]} />
        <meshStandardMaterial
          color="#3a3a3a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Strobe dots around edge */}
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i / 24) * Math.PI * 2
        const x = Math.cos(angle) * 1.25
        const z = Math.sin(angle) * 1.25
        return (
          <mesh key={i} position={[x, 0.045, z]}>
            <sphereGeometry args={[0.015, 8, 8]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#ffffff"
              emissiveIntensity={0.3}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// Tonearm assembly
function Tonearm({ isPlaying }: { isPlaying: boolean }) {
  const armRef = useRef<THREE.Group>(null)
  const chrome = useChromeMaterial()

  useFrame((state) => {
    if (armRef.current && isPlaying) {
      // Subtle tracking motion
      const wobble = Math.sin(state.clock.elapsedTime * 0.5) * 0.005
      armRef.current.rotation.y = -0.3 + wobble
    }
  })

  return (
    <group position={[1.3, 0.16, -0.8]}>
      {/* Arm base / pivot */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.12, 0.15, 0.1, 24]} />
        <meshStandardMaterial {...chrome} />
      </mesh>

      {/* Height adjustment ring */}
      <mesh position={[0, 0.02, 0]}>
        <torusGeometry args={[0.13, 0.02, 8, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Rotating arm assembly */}
      <group ref={armRef} position={[0, 0.12, 0]} rotation={[0, isPlaying ? -0.3 : 0.5, 0]}>
        {/* Arm tube */}
        <mesh position={[-0.5, 0.02, 0]} rotation={[0, 0, 0.05]}>
          <cylinderGeometry args={[0.015, 0.012, 1.1, 12]} />
          <meshStandardMaterial {...chrome} />
        </mesh>

        {/* Counter weight */}
        <mesh position={[0.15, 0.02, 0]}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 16]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* Headshell */}
        <group position={[-1.0, 0, 0]} rotation={[0, -0.2, -0.1]}>
          <mesh>
            <boxGeometry args={[0.15, 0.03, 0.08]} />
            <meshStandardMaterial {...chrome} />
          </mesh>

          {/* Cartridge */}
          <mesh position={[-0.05, -0.02, 0]}>
            <boxGeometry args={[0.08, 0.04, 0.05]} />
            <meshStandardMaterial
              color="#1a1a1a"
              metalness={0.7}
              roughness={0.3}
            />
          </mesh>

          {/* Stylus / needle */}
          <mesh position={[-0.08, -0.05, 0]} rotation={[0, 0, 0.3]}>
            <coneGeometry args={[0.005, 0.03, 8]} />
            <meshStandardMaterial
              color="#0066FF"
              emissive="#0066FF"
              emissiveIntensity={isPlaying ? 1 : 0.3}
              metalness={0.9}
              roughness={0.1}
            />
          </mesh>
        </group>

        {/* Arm lift lever */}
        <mesh position={[-0.2, -0.03, 0.08]}>
          <boxGeometry args={[0.04, 0.02, 0.06]} />
          <meshStandardMaterial
            color="#2a2a2a"
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Arm rest */}
      <mesh position={[0.3, 0.08, 0.15]}>
        <boxGeometry args={[0.15, 0.06, 0.04]} />
        <meshStandardMaterial {...chrome} />
      </mesh>
    </group>
  )
}

// Target light (strobe illuminator)
function TargetLight({ isPlaying }: { isPlaying: boolean }) {
  return (
    <group position={[-0.8, 0.2, -0.6]}>
      {/* Light housing */}
      <mesh>
        <boxGeometry args={[0.08, 0.04, 0.04]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* LED */}
      <mesh position={[0, -0.01, 0.025]}>
        <sphereGeometry args={[0.015, 8, 8]} />
        <meshStandardMaterial
          color={isPlaying ? '#ff3300' : '#330000'}
          emissive={isPlaying ? '#ff3300' : '#330000'}
          emissiveIntensity={isPlaying ? 1 : 0.2}
        />
      </mesh>
    </group>
  )
}

export default function Turntable3D({
  scrollOffset,
  position = [0, 0, 0],
  scale = 1,
}: Turntable3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const platterRotation = useRef(0)
  const isPlaying = scrollOffset > 0.25 && scrollOffset < 0.45

  useFrame((state, delta) => {
    if (!groupRef.current) return

    // Platter rotation (33 RPM ≈ 0.55 rad/s)
    if (isPlaying) {
      platterRotation.current += delta * 0.55
    }

    // Subtle floating animation
    const float = Math.sin(state.clock.elapsedTime * 0.5) * 0.02
    groupRef.current.position.y = position[1] + float

    // Slight tilt based on scroll
    groupRef.current.rotation.x = 0.1 + Math.sin(scrollOffset * Math.PI) * 0.05
  })

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <TurntableBase />
      <ControlPanel isPlaying={isPlaying} />
      <PlatterAssembly rotation={platterRotation.current} />
      <Tonearm isPlaying={isPlaying} />
      <TargetLight isPlaying={isPlaying} />
    </group>
  )
}
