/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface DrumMachine3DProps {
  position?: [number, number, number]
  scale?: number
  scrollOffset: number
}

// Rounded box helper using beveled edges
function RoundedBox({
  width,
  height,
  depth,
  radius = 0.05,
  children,
  ...props
}: {
  width: number
  height: number
  depth: number
  radius?: number
  children?: React.ReactNode
  [key: string]: any
}) {
  const shape = useMemo(() => {
    const s = new THREE.Shape()
    const w = width / 2 - radius
    const h = height / 2 - radius

    s.moveTo(-w, -height / 2)
    s.lineTo(w, -height / 2)
    s.quadraticCurveTo(width / 2, -height / 2, width / 2, -h)
    s.lineTo(width / 2, h)
    s.quadraticCurveTo(width / 2, height / 2, w, height / 2)
    s.lineTo(-w, height / 2)
    s.quadraticCurveTo(-width / 2, height / 2, -width / 2, h)
    s.lineTo(-width / 2, -h)
    s.quadraticCurveTo(-width / 2, -height / 2, -w, -height / 2)

    return s
  }, [width, height, radius])

  const extrudeSettings = useMemo(() => ({
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  }), [depth])

  return (
    <mesh {...props}>
      <extrudeGeometry args={[shape, extrudeSettings]} />
      {children}
    </mesh>
  )
}

// Individual drum pad with LED
function DrumPad({
  position,
  isActive,
  color = '#0066FF',
}: {
  position: [number, number, number]
  isActive: boolean
  color?: string
}) {
  const padRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (padRef.current) {
      // Smooth transition for activation
      const targetIntensity = isActive ? 1 : 0.1
      const material = padRef.current.material as THREE.MeshStandardMaterial
      material.emissiveIntensity += (targetIntensity - material.emissiveIntensity) * 0.1
    }
  })

  return (
    <group position={position}>
      {/* Pad base (rubber) */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.22, 0.22, 0.04]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.1}
          roughness={0.9}
        />
      </mesh>

      {/* Pad surface (silicone feel) */}
      <mesh ref={padRef} position={[0, 0, 0.025]}>
        <boxGeometry args={[0.2, 0.2, 0.02]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.2}
          roughness={0.7}
          emissive={color}
          emissiveIntensity={isActive ? 1 : 0.1}
        />
      </mesh>

      {/* LED indicator under pad */}
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[0.18, 0.18, 0.01]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isActive ? 0.8 : 0.05}
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  )
}

// 4x4 Pad grid
function PadGrid({ activePads }: { activePads: boolean[] }) {
  const padColors = useMemo(() => [
    '#0066FF', '#0088FF', '#00AAFF', '#00CCFF',
    '#0066FF', '#0088FF', '#00AAFF', '#00CCFF',
    '#FF6600', '#FF8800', '#FFAA00', '#FFCC00',
    '#FF6600', '#FF8800', '#FFAA00', '#FFCC00',
  ], [])

  return (
    <group position={[-0.35, 0, 0.1]}>
      {Array.from({ length: 16 }).map((_, i) => {
        const row = Math.floor(i / 4)
        const col = i % 4
        const x = col * 0.26
        const y = -row * 0.26

        return (
          <DrumPad
            key={i}
            position={[x, y, 0]}
            isActive={activePads[i]}
            color={padColors[i]}
          />
        )
      })}
    </group>
  )
}

// Display screen with animated content
function DisplayScreen({ scrollOffset }: { scrollOffset: number }) {
  const screenRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    // Subtle flicker effect
    if (screenRef.current) {
      const flicker = Math.sin(state.clock.elapsedTime * 30) * 0.02 + 0.98
      screenRef.current.material.emissiveIntensity = 0.4 * flicker
    }
  })

  return (
    <group position={[0.6, 0.25, 0.06]}>
      {/* Screen bezel */}
      <mesh>
        <boxGeometry args={[0.6, 0.35, 0.02]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* LCD panel */}
      <mesh ref={screenRef} position={[0, 0, 0.015]}>
        <planeGeometry args={[0.55, 0.3]} />
        <meshStandardMaterial
          color="#001133"
          emissive="#0066FF"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Waveform lines */}
      {Array.from({ length: 8 }).map((_, i) => {
        const y = -0.12 + i * 0.035
        const width = 0.4 + Math.sin(i * 0.5 + scrollOffset * 10) * 0.1

        return (
          <mesh key={i} position={[0, y, 0.02]}>
            <boxGeometry args={[width, 0.008, 0.001]} />
            <meshStandardMaterial
              color="#00AAFF"
              emissive="#00AAFF"
              emissiveIntensity={0.8}
            />
          </mesh>
        )
      })}
    </group>
  )
}

// Rotary encoder knob
function RotaryKnob({
  position,
  size = 0.08,
}: {
  position: [number, number, number]
  size?: number
}) {
  const knobRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (knobRef.current) {
      // Subtle rotation animation
      knobRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5) * 0.3
    }
  })

  return (
    <group ref={knobRef} position={position}>
      {/* Knob body */}
      <mesh>
        <cylinderGeometry args={[size, size, 0.03, 24]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Knob cap */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[size * 0.8, size * 0.8, 0.02, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>

      {/* Indicator line */}
      <mesh position={[0, 0.035, size * 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <boxGeometry args={[0.015, 0.02, size * 0.3]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  )
}

// Transport buttons (play, stop, record)
function TransportButtons() {
  return (
    <group position={[0.6, -0.15, 0.06]}>
      {/* Play button */}
      <mesh position={[-0.15, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
        <meshStandardMaterial
          color="#00AA00"
          emissive="#00AA00"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Stop button */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.06, 0.06, 0.02]} />
        <meshStandardMaterial
          color="#AA0000"
          emissive="#AA0000"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Record button */}
      <mesh position={[0.15, 0, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
        <meshStandardMaterial
          color="#FF0000"
          emissive="#FF0000"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  )
}

export default function DrumMachine3D({
  position = [0, 0, 0],
  scale = 1,
  scrollOffset,
}: DrumMachine3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [activePads, setActivePads] = useState<boolean[]>(new Array(16).fill(false))
  const beatIndex = useRef(0)

  // Beat pattern animation
  useFrame((state) => {
    if (!groupRef.current) return

    // Animate pads in sequence
    const beatInterval = 0.15 // seconds per beat
    const currentBeat = Math.floor(state.clock.elapsedTime / beatInterval) % 16

    if (currentBeat !== beatIndex.current) {
      beatIndex.current = currentBeat
      const newPads = new Array(16).fill(false)

      // Create a beat pattern
      const pattern = [0, 4, 8, 12, 2, 6, 10, 14, 1, 5, 9, 13, 3, 7, 11, 15]
      newPads[pattern[currentBeat]] = true

      // Also light adjacent pads for ripple effect
      if (currentBeat > 0) {
        newPads[pattern[(currentBeat - 1) % 16]] = true
      }

      setActivePads(newPads)
    }

    // Subtle floating
    const float = Math.sin(state.clock.elapsedTime * 0.4) * 0.015
    groupRef.current.position.y = position[1] + float

    // Slight tilt
    groupRef.current.rotation.x = 0.15 + Math.sin(state.clock.elapsedTime * 0.2) * 0.02
  })

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Main body */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <boxGeometry args={[1.4, 0.08, 1]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Top surface */}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[1.35, 0.01, 0.95]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Front bevel */}
      <mesh position={[0, 0.02, 0.48]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[1.35, 0.04, 0.05]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Pad grid */}
      <group position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <PadGrid activePads={activePads} />
      </group>

      {/* Display screen */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <DisplayScreen scrollOffset={scrollOffset} />
      </group>

      {/* Rotary encoders */}
      <group position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <RotaryKnob position={[0.4, -0.25, 0]} size={0.06} />
        <RotaryKnob position={[0.55, -0.25, 0]} size={0.06} />
        <RotaryKnob position={[0.7, -0.25, 0]} size={0.06} />
        <RotaryKnob position={[0.85, -0.25, 0]} size={0.06} />
      </group>

      {/* Transport buttons */}
      <group rotation={[-Math.PI / 2, 0, 0]}>
        <TransportButtons />
      </group>

      {/* Brand logo glow */}
      <mesh position={[-0.5, 0.055, 0.4]}>
        <boxGeometry args={[0.25, 0.01, 0.06]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Edge glow strip */}
      <mesh position={[0, 0.001, 0.485]}>
        <boxGeometry args={[1.3, 0.005, 0.01]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  )
}
