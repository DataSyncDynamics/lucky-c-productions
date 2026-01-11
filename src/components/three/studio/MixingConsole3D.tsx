/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface MixingConsole3DProps {
  position?: [number, number, number]
  scale?: number
  scrollOffset: number
}

// LED Meter segment
function LEDSegment({
  position,
  color,
  intensity,
}: {
  position: [number, number, number]
  color: string
  intensity: number
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.025, 0.012, 0.005]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={intensity}
        transparent
        opacity={intensity > 0.3 ? 1 : 0.4}
      />
    </mesh>
  )
}

// Full LED Meter (vertical bar with gradient)
function LEDMeter({
  position,
  level = 0.5,
}: {
  position: [number, number, number]
  level: number
}) {
  const segments = 12
  const segmentHeight = 0.015

  const getColor = (index: number) => {
    const normalizedIndex = index / segments
    if (normalizedIndex > 0.85) return '#FF0000' // Red (clip)
    if (normalizedIndex > 0.7) return '#FF6600' // Orange
    if (normalizedIndex > 0.55) return '#FFCC00' // Yellow
    return '#00FF00' // Green
  }

  const getIntensity = (index: number, level: number) => {
    const threshold = (index / segments)
    return level >= threshold ? 0.8 : 0.1
  }

  return (
    <group position={position}>
      {/* Meter background */}
      <mesh position={[0, segments * segmentHeight / 2, -0.003]}>
        <boxGeometry args={[0.03, segments * segmentHeight + 0.01, 0.004]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>

      {/* LED segments */}
      {Array.from({ length: segments }).map((_, i) => (
        <LEDSegment
          key={i}
          position={[0, i * segmentHeight + 0.008, 0]}
          color={getColor(i)}
          intensity={getIntensity(i, level)}
        />
      ))}
    </group>
  )
}

// Fader with realistic cap
function ChannelFader({
  position,
  value = 0.7,
}: {
  position: [number, number, number]
  value: number
}) {
  const capRef = useRef<THREE.Group>(null)

  useFrame(() => {
    if (capRef.current) {
      // Animate to value position
      const targetY = value * 0.15
      capRef.current.position.y += (targetY - capRef.current.position.y) * 0.1
    }
  })

  return (
    <group position={position}>
      {/* Fader track */}
      <mesh>
        <boxGeometry args={[0.02, 0.2, 0.008]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Fader slot */}
      <mesh position={[0, 0, 0.005]}>
        <boxGeometry args={[0.004, 0.18, 0.004]} />
        <meshStandardMaterial
          color="#050505"
        />
      </mesh>

      {/* Fader cap */}
      <group ref={capRef}>
        <mesh position={[0, 0, 0.012]}>
          <boxGeometry args={[0.025, 0.02, 0.015]} />
          <meshStandardMaterial
            color="#2a2a2a"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* Cap top indent */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[0.018, 0.008, 0.002]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  )
}

// Small rotary knob for EQ/Pan
function SmallKnob({
  position,
  color = '#2a2a2a',
}: {
  position: [number, number, number]
  color?: string
}) {
  const knobRef = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (knobRef.current) {
      // Subtle animation
      knobRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.5 + position[0] * 5) * 0.8
    }
  })

  return (
    <group ref={knobRef} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.01, 12]} />
        <meshStandardMaterial
          color={color}
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Pointer */}
      <mesh position={[0, 0.01, 0.006]}>
        <boxGeometry args={[0.002, 0.008, 0.004]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  )
}

// Solo/Mute button
function ToggleButton({
  position,
  color,
  isActive,
  label,
}: {
  position: [number, number, number]
  color: string
  isActive: boolean
  label: string
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.02, 0.015, 0.008]} />
      <meshStandardMaterial
        color={isActive ? color : '#1a1a1a'}
        emissive={color}
        emissiveIntensity={isActive ? 0.8 : 0.1}
      />
    </mesh>
  )
}

// Single channel strip
function ChannelStrip({
  position,
  index,
  meterLevel,
  faderValue,
  soloActive,
  muteActive,
}: {
  position: [number, number, number]
  index: number
  meterLevel: number
  faderValue: number
  soloActive: boolean
  muteActive: boolean
}) {
  return (
    <group position={position}>
      {/* Channel background */}
      <mesh>
        <boxGeometry args={[0.06, 0.45, 0.02]} />
        <meshStandardMaterial
          color="#151515"
          metalness={0.4}
          roughness={0.6}
        />
      </mesh>

      {/* EQ knobs (3 per channel) */}
      <SmallKnob position={[0, 0.18, 0.015]} color="#FF6600" />
      <SmallKnob position={[0, 0.15, 0.015]} color="#FFCC00" />
      <SmallKnob position={[0, 0.12, 0.015]} color="#00CC00" />

      {/* Pan knob */}
      <SmallKnob position={[0, 0.08, 0.015]} color="#2a2a2a" />

      {/* Solo/Mute buttons */}
      <ToggleButton
        position={[0.012, 0.04, 0.015]}
        color="#FFFF00"
        isActive={soloActive}
        label="S"
      />
      <ToggleButton
        position={[-0.012, 0.04, 0.015]}
        color="#FF0000"
        isActive={muteActive}
        label="M"
      />

      {/* LED Meter */}
      <LEDMeter position={[0.02, -0.05, 0.015]} level={meterLevel} />

      {/* Fader */}
      <ChannelFader position={[-0.01, -0.12, 0.01]} value={faderValue} />

      {/* Channel number */}
      <mesh position={[0, 0.205, 0.015]}>
        <boxGeometry args={[0.04, 0.015, 0.003]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}

// Master section
function MasterSection({
  position,
  leftLevel,
  rightLevel,
}: {
  position: [number, number, number]
  leftLevel: number
  rightLevel: number
}) {
  return (
    <group position={position}>
      {/* Master section background */}
      <mesh>
        <boxGeometry args={[0.15, 0.45, 0.025]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.5}
          roughness={0.5}
        />
      </mesh>

      {/* Master meters (stereo) */}
      <LEDMeter position={[-0.025, 0.05, 0.02]} level={leftLevel} />
      <LEDMeter position={[0.025, 0.05, 0.02]} level={rightLevel} />

      {/* Master fader (larger) */}
      <group position={[0, -0.1, 0.015]}>
        {/* Fader track */}
        <mesh>
          <boxGeometry args={[0.03, 0.2, 0.01]} />
          <meshStandardMaterial
            color="#111111"
            metalness={0.6}
            roughness={0.4}
          />
        </mesh>

        {/* Fader cap */}
        <mesh position={[0, 0.05, 0.015]}>
          <boxGeometry args={[0.04, 0.025, 0.02]} />
          <meshStandardMaterial
            color="#FF0000"
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      </group>

      {/* Transport buttons */}
      <group position={[0, 0.18, 0.02]}>
        {/* Play */}
        <mesh position={[-0.04, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.008, 16]} />
          <meshStandardMaterial
            color="#00AA00"
            emissive="#00AA00"
            emissiveIntensity={0.5}
          />
        </mesh>

        {/* Stop */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.02, 0.02, 0.008]} />
          <meshStandardMaterial
            color="#AA0000"
            emissive="#AA0000"
            emissiveIntensity={0.3}
          />
        </mesh>

        {/* Record */}
        <mesh position={[0.04, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.008, 16]} />
          <meshStandardMaterial
            color="#FF0000"
            emissive="#FF0000"
            emissiveIntensity={0.6}
          />
        </mesh>
      </group>

      {/* MASTER label */}
      <mesh position={[0, 0.205, 0.02]}>
        <boxGeometry args={[0.08, 0.015, 0.003]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  )
}

// Main display screen
function MainDisplay({
  position,
  scrollOffset,
}: {
  position: [number, number, number]
  scrollOffset: number
}) {
  const screenRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (screenRef.current) {
      const flicker = Math.sin(state.clock.elapsedTime * 30) * 0.02 + 0.98
      screenRef.current.material.emissiveIntensity = 0.4 * flicker
    }
  })

  return (
    <group position={position}>
      {/* Screen bezel */}
      <mesh>
        <boxGeometry args={[0.35, 0.1, 0.02]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* LCD panel */}
      <mesh ref={screenRef} position={[0, 0, 0.012]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.32, 0.08]} />
        <meshStandardMaterial
          color="#001122"
          emissive="#0066FF"
          emissiveIntensity={0.4}
        />
      </mesh>

      {/* Waveform visualization */}
      {Array.from({ length: 32 }).map((_, i) => {
        const x = -0.14 + i * 0.009
        const height = Math.abs(Math.sin(scrollOffset * 20 + i * 0.5)) * 0.05 + 0.01
        return (
          <mesh key={i} position={[x, 0, 0.015]}>
            <boxGeometry args={[0.006, height, 0.002]} />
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

export default function MixingConsole3D({
  position = [0, 0, 0],
  scale = 1,
  scrollOffset,
}: MixingConsole3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [meterLevels, setMeterLevels] = useState<number[]>(new Array(8).fill(0.5))
  const [faderValues] = useState<number[]>([0.7, 0.8, 0.6, 0.75, 0.65, 0.9, 0.7, 0.8])

  // Animate meter levels
  useFrame((state) => {
    if (!groupRef.current) return

    // Random meter animation
    const newLevels = meterLevels.map((_, i) => {
      const base = 0.4 + Math.sin(state.clock.elapsedTime * 2 + i) * 0.2
      const random = Math.random() * 0.2
      return Math.min(1, Math.max(0, base + random))
    })
    setMeterLevels(newLevels)

    // Subtle floating
    const float = Math.sin(state.clock.elapsedTime * 0.4) * 0.01
    groupRef.current.position.y = position[1] + float

    // Slight tilt
    groupRef.current.rotation.x = 0.2 + Math.sin(state.clock.elapsedTime * 0.2) * 0.02
  })

  // Master levels (stereo, based on channel mix)
  const masterLeftLevel = meterLevels.slice(0, 4).reduce((a, b) => a + b, 0) / 4
  const masterRightLevel = meterLevels.slice(4, 8).reduce((a, b) => a + b, 0) / 4

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Console body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.9, 0.5, 0.15]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>

      {/* Top surface (angled) */}
      <mesh position={[0, 0.26, 0.04]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[0.88, 0.02, 0.12]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.6}
          roughness={0.4}
        />
      </mesh>

      {/* Rubber side grips */}
      <mesh position={[-0.44, 0, 0]}>
        <boxGeometry args={[0.03, 0.45, 0.12]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.0}
          roughness={0.95}
        />
      </mesh>
      <mesh position={[0.44, 0, 0]}>
        <boxGeometry args={[0.03, 0.45, 0.12]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.0}
          roughness={0.95}
        />
      </mesh>

      {/* Channel strips (8 channels) */}
      <group position={[-0.28, 0, 0.08]}>
        {Array.from({ length: 8 }).map((_, i) => (
          <ChannelStrip
            key={i}
            position={[i * 0.065, 0, 0]}
            index={i}
            meterLevel={meterLevels[i]}
            faderValue={faderValues[i]}
            soloActive={i === 2}
            muteActive={i === 5}
          />
        ))}
      </group>

      {/* Master section */}
      <MasterSection
        position={[0.35, 0, 0.085]}
        leftLevel={masterLeftLevel}
        rightLevel={masterRightLevel}
      />

      {/* Main display */}
      <MainDisplay position={[0, 0.28, 0.08]} scrollOffset={scrollOffset} />

      {/* Brand logo */}
      <mesh position={[-0.35, 0.28, 0.095]}>
        <boxGeometry args={[0.12, 0.02, 0.003]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.6}
        />
      </mesh>

      {/* Edge accent light */}
      <mesh position={[0, -0.25, 0.08]}>
        <boxGeometry args={[0.85, 0.005, 0.005]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  )
}
