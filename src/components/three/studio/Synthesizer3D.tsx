/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface Synthesizer3DProps {
  position?: [number, number, number]
  scale?: number
  scrollOffset: number
}

// Piano key layout pattern (for one octave starting at C)
// White keys: C, D, E, F, G, A, B
// Black keys: C#, D#, F#, G#, A# (positions 0, 1, 3, 4, 5 relative to white key gaps)
const BLACK_KEY_PATTERN = [true, true, false, true, true, true, false] // Where black keys appear after white keys

// Individual white key
function WhiteKey({
  position,
  isActive,
}: {
  position: [number, number, number]
  isActive: boolean
}) {
  const keyRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (keyRef.current) {
      // Smooth key press animation
      const targetY = isActive ? -0.01 : 0
      keyRef.current.position.y += (targetY - keyRef.current.position.y) * 0.15
    }
  })

  return (
    <mesh ref={keyRef} position={position}>
      <boxGeometry args={[0.055, 0.02, 0.25]} />
      <meshStandardMaterial
        color={isActive ? '#e8e8e8' : '#f5f5f0'}
        metalness={0.1}
        roughness={0.4}
        emissive={isActive ? '#0066FF' : '#000000'}
        emissiveIntensity={isActive ? 0.2 : 0}
      />
    </mesh>
  )
}

// Individual black key
function BlackKey({
  position,
  isActive,
}: {
  position: [number, number, number]
  isActive: boolean
}) {
  const keyRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (keyRef.current) {
      const targetY = isActive ? 0.02 : 0.03
      keyRef.current.position.y += (targetY - keyRef.current.position.y) * 0.15
    }
  })

  return (
    <mesh ref={keyRef} position={position}>
      <boxGeometry args={[0.035, 0.025, 0.15]} />
      <meshStandardMaterial
        color="#0a0a0a"
        metalness={0.7}
        roughness={0.2}
        emissive={isActive ? '#0066FF' : '#000000'}
        emissiveIntensity={isActive ? 0.5 : 0}
      />
    </mesh>
  )
}

// Full keyboard with 25 keys (2 octaves + 1)
function Keyboard({ activeKeys }: { activeKeys: boolean[] }) {
  const whiteKeyPositions = useMemo(() => {
    const positions: [number, number, number][] = []
    const startX = -0.75
    for (let i = 0; i < 15; i++) {
      positions.push([startX + i * 0.06, 0, 0])
    }
    return positions
  }, [])

  const blackKeyPositions = useMemo(() => {
    const positions: { pos: [number, number, number]; index: number }[] = []
    const startX = -0.75
    let blackIndex = 0

    for (let i = 0; i < 14; i++) {
      const octavePosition = i % 7
      if (BLACK_KEY_PATTERN[octavePosition]) {
        positions.push({
          pos: [startX + i * 0.06 + 0.03, 0.03, -0.05],
          index: blackIndex++,
        })
      }
    }
    return positions
  }, [])

  return (
    <group position={[0, 0.08, 0.3]}>
      {/* White keys */}
      {whiteKeyPositions.map((pos, i) => (
        <WhiteKey
          key={`white-${i}`}
          position={pos}
          isActive={activeKeys[i]}
        />
      ))}

      {/* Black keys */}
      {blackKeyPositions.map((item, i) => (
        <BlackKey
          key={`black-${i}`}
          position={item.pos}
          isActive={activeKeys[15 + i]}
        />
      ))}

      {/* Key bed (under keys) */}
      <mesh position={[0.12, -0.015, 0]}>
        <boxGeometry args={[1.0, 0.02, 0.3]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>
    </group>
  )
}

// Pitch/Mod wheel component
function ControlWheel({
  position,
  label,
}: {
  position: [number, number, number]
  label: string
}) {
  const wheelRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (wheelRef.current) {
      // Subtle oscillation
      wheelRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.2
    }
  })

  return (
    <group position={position}>
      {/* Wheel housing */}
      <mesh>
        <boxGeometry args={[0.08, 0.06, 0.12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Wheel */}
      <mesh ref={wheelRef} position={[0, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.06, 16]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Wheel center line */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[0.003, 0.01, 0.05]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  )
}

// Rotary encoder knob
function Knob({
  position,
  size = 0.03,
  color = '#2a2a2a',
}: {
  position: [number, number, number]
  size?: number
  color?: string
}) {
  const knobRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (knobRef.current) {
      knobRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3 + position[0] * 10) * 0.5
    }
  })

  return (
    <group ref={knobRef} position={position}>
      {/* Knob body */}
      <mesh>
        <cylinderGeometry args={[size, size, 0.015, 20]} />
        <meshStandardMaterial
          color={color}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Indicator */}
      <mesh position={[0, 0.01, size * 0.6]}>
        <boxGeometry args={[0.004, 0.005, size * 0.4]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  )
}

// Control panel with knobs and buttons
function ControlPanel() {
  return (
    <group position={[0, 0.1, -0.1]}>
      {/* Panel surface */}
      <mesh position={[0.1, 0, 0]}>
        <boxGeometry args={[1.2, 0.02, 0.35]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Knob row 1 - Filter/Envelope */}
      {Array.from({ length: 4 }).map((_, i) => (
        <Knob
          key={`knob-row1-${i}`}
          position={[-0.35 + i * 0.12, 0.025, -0.05]}
          size={0.035}
        />
      ))}

      {/* Knob row 2 - Effects */}
      {Array.from({ length: 4 }).map((_, i) => (
        <Knob
          key={`knob-row2-${i}`}
          position={[0.2 + i * 0.12, 0.025, -0.05]}
          size={0.035}
        />
      ))}

      {/* Mode buttons */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={`btn-${i}`} position={[-0.35 + i * 0.08, 0.025, 0.1]}>
          <boxGeometry args={[0.04, 0.015, 0.04]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.5}
            roughness={0.5}
            emissive={i === 0 ? '#0066FF' : '#333333'}
            emissiveIntensity={i === 0 ? 0.8 : 0.1}
          />
        </mesh>
      ))}

      {/* Volume knob (larger) */}
      <Knob position={[0.55, 0.03, 0.08]} size={0.05} color="#1a1a1a" />
    </group>
  )
}

// OLED display screen
function DisplayScreen({ scrollOffset }: { scrollOffset: number }) {
  const screenRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (screenRef.current) {
      // Subtle screen flicker
      const flicker = Math.sin(state.clock.elapsedTime * 25) * 0.02 + 0.98
      screenRef.current.material.emissiveIntensity = 0.5 * flicker
    }
  })

  return (
    <group position={[-0.4, 0.11, -0.08]}>
      {/* Screen bezel */}
      <mesh>
        <boxGeometry args={[0.2, 0.015, 0.1]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* OLED panel */}
      <mesh ref={screenRef} position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 0.08]} />
        <meshStandardMaterial
          color="#000511"
          emissive="#0066FF"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Parameter bars */}
      {Array.from({ length: 4 }).map((_, i) => {
        const width = 0.03 + Math.sin(scrollOffset * 10 + i) * 0.015
        return (
          <mesh key={i} position={[-0.06 + i * 0.04, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.02, width]} />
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

export default function Synthesizer3D({
  position = [0, 0, 0],
  scale = 1,
  scrollOffset,
}: Synthesizer3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [activeKeys, setActiveKeys] = useState<boolean[]>(new Array(25).fill(false))
  const chordIndex = useRef(0)

  // Chord progression animation
  useFrame((state) => {
    if (!groupRef.current) return

    // Animate keys in chord patterns
    const chordInterval = 0.8 // seconds per chord
    const currentChord = Math.floor(state.clock.elapsedTime / chordInterval) % 4

    if (currentChord !== chordIndex.current) {
      chordIndex.current = currentChord
      const newKeys = new Array(25).fill(false)

      // Different chord patterns (white keys indices)
      const chords = [
        [0, 2, 4],      // C major
        [5, 7, 9],      // F major
        [7, 9, 11],     // G major
        [9, 12, 14],    // A minor
      ]

      chords[currentChord].forEach(keyIndex => {
        if (keyIndex < 25) newKeys[keyIndex] = true
      })

      setActiveKeys(newKeys)
    }

    // Subtle floating
    const float = Math.sin(state.clock.elapsedTime * 0.35) * 0.01
    groupRef.current.position.y = position[1] + float

    // Slight rotation
    groupRef.current.rotation.x = 0.15 + Math.sin(state.clock.elapsedTime * 0.2) * 0.02
  })

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Main body */}
      <mesh position={[0.1, 0.04, 0]}>
        <boxGeometry args={[1.3, 0.08, 0.8]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Top surface - angled slightly */}
      <mesh position={[0.1, 0.085, -0.05]} rotation={[-0.05, 0, 0]}>
        <boxGeometry args={[1.25, 0.01, 0.75]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Front panel bevel */}
      <mesh position={[0.1, 0.05, 0.39]} rotation={[0.2, 0, 0]}>
        <boxGeometry args={[1.25, 0.04, 0.05]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Keyboard */}
      <Keyboard activeKeys={activeKeys} />

      {/* Pitch and Mod wheels */}
      <group position={[-0.55, 0.1, 0.2]}>
        <ControlWheel position={[0, 0, 0]} label="PITCH" />
        <ControlWheel position={[0.1, 0, 0]} label="MOD" />
      </group>

      {/* Control panel */}
      <ControlPanel />

      {/* Display */}
      <DisplayScreen scrollOffset={scrollOffset} />

      {/* Brand logo area */}
      <mesh position={[0.5, 0.09, 0.35]}>
        <boxGeometry args={[0.2, 0.005, 0.05]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Edge accent lights */}
      <mesh position={[0.1, 0.002, 0.4]}>
        <boxGeometry args={[1.2, 0.004, 0.008]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Side accents */}
      <mesh position={[-0.55, 0.04, 0]}>
        <boxGeometry args={[0.01, 0.06, 0.7]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.4}
          transparent
          opacity={0.8}
        />
      </mesh>

      <mesh position={[0.75, 0.04, 0]}>
        <boxGeometry args={[0.01, 0.06, 0.7]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.4}
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  )
}
