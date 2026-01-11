/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface StudioMonitor3DProps {
  position?: [number, number, number]
  scale?: number
  scrollOffset: number
  mirror?: boolean
}

// Woofer driver component with cone and surround
function WooferDriver({
  position,
  size = 0.18,
  isActive,
}: {
  position: [number, number, number]
  size?: number
  isActive: boolean
}) {
  const coneRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (coneRef.current && isActive) {
      // Cone pumping animation
      const pump = Math.sin(state.clock.elapsedTime * 15) * 0.003
      coneRef.current.position.z = position[2] + 0.02 + pump
    }
  })

  // Create cone profile using lathe geometry
  const coneProfile = useMemo(() => {
    const points = []
    const segments = 10
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const r = size * 0.15 + (size * 0.75) * Math.pow(t, 0.7)
      const z = -0.03 * (1 - t * t)
      points.push(new THREE.Vector2(r, z))
    }
    return points
  }, [size])

  return (
    <group position={position}>
      {/* Basket / frame (perforated metal) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 0.95, 0.008, 8, 32]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.2}
        />
      </mesh>

      {/* Surround (rubber ring) */}
      <mesh position={[0, 0, 0.005]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[size * 0.85, 0.025, 12, 32]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.0}
          roughness={0.95}
        />
      </mesh>

      {/* Cone (using lathe geometry) */}
      <mesh ref={coneRef} position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <latheGeometry args={[coneProfile, 32]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.2}
          roughness={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Dust cap (center dome) */}
      <mesh position={[0, 0, 0.015]}>
        <sphereGeometry args={[size * 0.2, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.3}
          roughness={0.5}
        />
      </mesh>

      {/* Inner shadow ring */}
      <mesh position={[0, 0, 0.001]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 0.2, size * 0.75, 32]} />
        <meshStandardMaterial
          color="#050505"
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  )
}

// Tweeter driver with dome and waveguide
function TweeterDriver({
  position,
  size = 0.05,
  isActive,
}: {
  position: [number, number, number]
  size?: number
  isActive: boolean
}) {
  const domeRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (domeRef.current && isActive) {
      // Subtle vibration
      const vibrate = Math.sin(state.clock.elapsedTime * 40) * 0.001
      domeRef.current.position.z = position[2] + 0.01 + vibrate
    }
  })

  return (
    <group position={position}>
      {/* Waveguide (horn shape) */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[size * 2, size * 1.5, 0.015, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Dome */}
      <mesh ref={domeRef} position={[0, 0, 0.01]}>
        <sphereGeometry args={[size, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>

      {/* Dome glow ring */}
      <mesh position={[0, 0, 0.008]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[size * 0.9, size * 1.1, 24]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={isActive ? 0.5 : 0.1}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  )
}

// Bass reflex port
function PortTube({
  position,
  size = 0.04,
}: {
  position: [number, number, number]
  size?: number
}) {
  return (
    <group position={position}>
      {/* Port opening */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[size, size, 0.03, 16]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>

      {/* Inner depth */}
      <mesh position={[0, 0, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[size * 0.9, 16]} />
        <meshStandardMaterial
          color="#000000"
        />
      </mesh>
    </group>
  )
}

// Power LED indicator
function PowerLED({
  position,
  isActive,
}: {
  position: [number, number, number]
  isActive: boolean
}) {
  const ledRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (ledRef.current) {
      // Breathing effect when active
      const breathe = isActive
        ? Math.sin(state.clock.elapsedTime * 2) * 0.3 + 0.7
        : 0.2
      ledRef.current.material.emissiveIntensity = breathe
    }
  })

  return (
    <mesh ref={ledRef} position={position}>
      <sphereGeometry args={[0.008, 8, 8]} />
      <meshStandardMaterial
        color={isActive ? '#00FF66' : '#003311'}
        emissive={isActive ? '#00FF66' : '#003311'}
        emissiveIntensity={isActive ? 0.8 : 0.2}
      />
    </mesh>
  )
}

// Control knob
function ControlKnob({
  position,
  size = 0.015,
}: {
  position: [number, number, number]
  size?: number
}) {
  return (
    <group position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[size, size, 0.01, 12]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Indicator line */}
      <mesh position={[0, 0, size * 0.7]}>
        <boxGeometry args={[0.002, 0.006, size * 0.5]} />
        <meshStandardMaterial
          color="#ffffff"
        />
      </mesh>
    </group>
  )
}

export default function StudioMonitor3D({
  position = [0, 0, 0],
  scale = 1,
  scrollOffset,
  mirror = false,
}: StudioMonitor3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const isActive = scrollOffset > 0.3 && scrollOffset < 0.7

  useFrame((state) => {
    if (!groupRef.current) return

    // Subtle vibration when active
    if (isActive) {
      const vibrate = Math.sin(state.clock.elapsedTime * 20) * 0.002
      groupRef.current.position.x = position[0] + vibrate
    }

    // Floating animation
    const float = Math.sin(state.clock.elapsedTime * 0.5 + (mirror ? Math.PI : 0)) * 0.01
    groupRef.current.position.y = position[1] + float
  })

  return (
    <group
      ref={groupRef}
      position={position}
      scale={[mirror ? -scale : scale, scale, scale]}
    >
      {/* Main cabinet body */}
      <mesh>
        <boxGeometry args={[0.35, 0.5, 0.3]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>

      {/* Front baffle (slightly lighter) */}
      <mesh position={[0, 0, 0.151]}>
        <boxGeometry args={[0.34, 0.49, 0.01]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.2}
          roughness={0.9}
        />
      </mesh>

      {/* Cabinet edges - beveled look */}
      {/* Top edge */}
      <mesh position={[0, 0.255, 0.1]} rotation={[0.3, 0, 0]}>
        <boxGeometry args={[0.35, 0.02, 0.15]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>

      {/* Bottom edge */}
      <mesh position={[0, -0.255, 0.1]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.35, 0.02, 0.15]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.3}
          roughness={0.8}
        />
      </mesh>

      {/* Tweeter (top) */}
      <TweeterDriver
        position={[0, 0.15, 0.15]}
        size={0.04}
        isActive={isActive}
      />

      {/* Woofer (bottom) */}
      <WooferDriver
        position={[0, -0.08, 0.15]}
        size={0.12}
        isActive={isActive}
      />

      {/* Bass reflex port */}
      <PortTube position={[0, -0.2, 0.15]} size={0.03} />

      {/* Brand logo strip */}
      <mesh position={[0, 0.22, 0.16]}>
        <boxGeometry args={[0.15, 0.02, 0.005]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Power LED */}
      <PowerLED position={[0.12, -0.22, 0.16]} isActive={isActive} />

      {/* Back panel details */}
      <group position={[0, 0, -0.15]}>
        {/* Heat sink vents */}
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={i} position={[0, 0.15 - i * 0.04, 0]}>
            <boxGeometry args={[0.2, 0.015, 0.01]} />
            <meshStandardMaterial
              color="#050505"
              metalness={0.5}
              roughness={0.5}
            />
          </mesh>
        ))}

        {/* Control knobs (HF, LF trim) */}
        <ControlKnob position={[-0.08, -0.15, 0.01]} />
        <ControlKnob position={[0.08, -0.15, 0.01]} />

        {/* Power input */}
        <mesh position={[0, -0.2, 0.01]}>
          <boxGeometry args={[0.06, 0.03, 0.01]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Cabinet edge glow */}
      <mesh position={[0, 0, 0.155]}>
        <boxGeometry args={[0.36, 0.51, 0.002]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={isActive ? 0.3 : 0.05}
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  )
}

// Stereo pair helper component
export function StudioMonitorPair({
  position = [0, 0, 0],
  scale = 1,
  scrollOffset,
  spread = 1.5,
}: {
  position?: [number, number, number]
  scale?: number
  scrollOffset: number
  spread?: number
}) {
  return (
    <group position={position}>
      {/* Left monitor */}
      <StudioMonitor3D
        position={[-spread / 2, 0, 0]}
        scale={scale}
        scrollOffset={scrollOffset}
        mirror={false}
      />

      {/* Right monitor */}
      <StudioMonitor3D
        position={[spread / 2, 0, 0]}
        scale={scale}
        scrollOffset={scrollOffset}
        mirror={true}
      />
    </group>
  )
}
