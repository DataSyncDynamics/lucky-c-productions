/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import React, { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getScrollRange, getScrollLerp, SCROLL_SECTIONS } from '@/hooks/useScrollAnimation'
import {
  MixingConsole3D,
  StudioMonitorPair,
} from '@/components/three/studio'

interface AudioServicesSceneProps {
  scrollRef: React.MutableRefObject<number>
}

// Mixing console wrapper with scroll animations
function MixingConsoleSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.AUDIO_SERVICES.start,
    SCROLL_SECTIONS.AUDIO_SERVICES.end,
    0.05,
    0.05
  )

  useFrame(() => {
    if (!groupRef.current) return

    const targetScale = visibility * 1.2
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )
    groupRef.current.position.set(0, -0.3, 0.5)
  })

  return (
    <group ref={groupRef}>
      <MixingConsole3D scrollOffset={scrollOffset} position={[0, 0, 0]} scale={1} />
    </group>
  )
}

// Studio monitors wrapper with scroll animations
function StudioMonitorsSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.AUDIO_SERVICES.start + 0.02,
    SCROLL_SECTIONS.AUDIO_SERVICES.end,
    0.06,
    0.05
  )

  useFrame(() => {
    if (!groupRef.current) return

    const targetScale = visibility * 1.0
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )
    groupRef.current.position.set(0, 0.3, -0.5)
  })

  return (
    <group ref={groupRef}>
      <StudioMonitorPair
        position={[0, 0, 0]}
        scale={1}
        scrollOffset={scrollOffset}
        spread={2.5}
      />
    </group>
  )
}

// Spectrum analyzer / EQ visualization
function SpectrumAnalyzer({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const barsRef = useRef<THREE.Mesh[]>([])

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.AUDIO_SERVICES.start,
    SCROLL_SECTIONS.AUDIO_SERVICES.end,
    0.06,
    0.05
  )

  const barCount = 32

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Animate spectrum bars
    barsRef.current.forEach((bar, i) => {
      if (!bar) return

      // Create a wave pattern that moves across the bars
      const phase = (i / barCount) * Math.PI * 2
      const height = (Math.sin(time * 3 + phase) + 1) * 0.5 *
                     (Math.sin(time * 1.5 + phase * 0.5) + 1) * 0.3 + 0.1

      bar.scale.y = height * visibility
      bar.position.y = (height * visibility) / 2

      // Color gradient based on height
      if (bar.material) {
        const intensity = height * 2
        bar.material.emissiveIntensity = intensity
      }
    })

    // Position
    groupRef.current.position.set(0, 1.8, -1.5)
    groupRef.current.rotation.x = -0.1
  })

  return (
    <group ref={groupRef}>
      {/* Background panel */}
      <mesh position={[0, 0.3, -0.1]}>
        <boxGeometry args={[4, 1.2, 0.05]} />
        <meshStandardMaterial
          color="#0a0a0a"
          metalness={0.9}
          roughness={0.1}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Spectrum bars */}
      {Array.from({ length: barCount }).map((_, i) => {
        const x = (i - (barCount - 1) / 2) * 0.12

        // Color gradient from blue to cyan
        const hue = 0.55 + (i / barCount) * 0.1
        const color = new THREE.Color().setHSL(hue, 1, 0.5)

        return (
          <mesh
            key={i}
            ref={(el) => { if (el) barsRef.current[i] = el }}
            position={[x, 0, 0]}
          >
            <boxGeometry args={[0.08, 1, 0.08]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={0.5}
              metalness={0.6}
              roughness={0.4}
            />
          </mesh>
        )
      })}

      {/* Frame glow */}
      <mesh position={[0, 0.3, 0.03]}>
        <planeGeometry args={[4.1, 1.3]} />
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.1}
          emissive="#0066FF"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  )
}

// Waveform display
function WaveformDisplay({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const lineRef = useRef<THREE.Line>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.AUDIO_SERVICES.start + 0.03,
    SCROLL_SECTIONS.AUDIO_SERVICES.end,
    0.07,
    0.05
  )

  // Create waveform geometry
  const waveformGeometry = useMemo(() => {
    const points = []
    const segments = 200

    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      const x = (t - 0.5) * 6
      points.push(new THREE.Vector3(x, 0, 0))
    }

    return new THREE.BufferGeometry().setFromPoints(points)
  }, [])

  useFrame((state) => {
    if (!groupRef.current || !lineRef.current) return

    const time = state.clock.elapsedTime

    // Animate waveform
    const positions = lineRef.current.geometry.attributes.position
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i)
      const y = Math.sin(x * 2 + time * 4) * 0.3 *
                Math.sin(x * 0.5 + time * 2) *
                (1 - Math.abs(x) / 3) * visibility
      positions.setY(i, y)
    }
    positions.needsUpdate = true

    // Position
    groupRef.current.position.set(-2.2, 0.8, 1)
    groupRef.current.scale.setScalar(visibility)
  })

  return (
    <group ref={groupRef}>
      {/* Waveform line */}
      <line ref={lineRef} geometry={waveformGeometry}>
        <lineBasicMaterial
          color="#0066FF"
          linewidth={2}
        />
      </line>

      {/* Glow effect using tube */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[6, 1]} />
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.1}
          emissive="#0066FF"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Time markers */}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[(i - 3) * 1, -0.6, 0]}>
          <boxGeometry args={[0.02, 0.1, 0.01]} />
          <meshStandardMaterial
            color="#444444"
          />
        </mesh>
      ))}
    </group>
  )
}

// Floating plugin icons / gear
function FloatingGear({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.AUDIO_SERVICES.start,
    SCROLL_SECTIONS.AUDIO_SERVICES.end,
    0.08,
    0.05
  )

  const items = useMemo(() => [
    { pos: [3, 1.5, -0.5], scale: 0.3, type: 'knob' },
    { pos: [-3, 1.2, 0], scale: 0.25, type: 'knob' },
    { pos: [2.5, -0.8, 0.5], scale: 0.2, type: 'button' },
    { pos: [-2.5, -0.5, -0.5], scale: 0.25, type: 'button' },
  ], [])

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    groupRef.current.children.forEach((child, i) => {
      const item = items[i]
      if (!item) return

      // Floating animation
      child.position.y = item.pos[1] + Math.sin(time * 0.8 + i) * 0.15
      child.rotation.y = time * 0.3 + i
      child.rotation.z = Math.sin(time * 0.5 + i) * 0.1

      // Scale
      child.scale.setScalar(visibility * item.scale)
    })
  })

  return (
    <group ref={groupRef}>
      {items.map((item, index) => (
        <group key={index} position={item.pos as [number, number, number]}>
          {item.type === 'knob' ? (
            // Rotary knob
            <>
              <mesh>
                <cylinderGeometry args={[1, 1, 0.3, 32]} />
                <meshStandardMaterial
                  color="#2a2a2a"
                  metalness={0.9}
                  roughness={0.1}
                />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <cylinderGeometry args={[0.8, 0.8, 0.05, 32]} />
                <meshStandardMaterial
                  color="#1a1a1a"
                  metalness={0.95}
                  roughness={0.05}
                />
              </mesh>
              {/* Indicator line */}
              <mesh position={[0.5, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <boxGeometry args={[0.4, 0.02, 0.05]} />
                <meshStandardMaterial
                  color="#0066FF"
                  emissive="#0066FF"
                  emissiveIntensity={0.8}
                />
              </mesh>
            </>
          ) : (
            // Button
            <>
              <mesh>
                <cylinderGeometry args={[0.5, 0.5, 0.2, 32]} />
                <meshStandardMaterial
                  color="#0066FF"
                  metalness={0.8}
                  roughness={0.2}
                  emissive="#0066FF"
                  emissiveIntensity={0.3}
                />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <cylinderGeometry args={[0.4, 0.4, 0.05, 32]} />
                <meshStandardMaterial
                  color="#0088FF"
                  emissive="#0088FF"
                  emissiveIntensity={0.5}
                />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  )
}

export default function AudioServicesScene({ scrollRef }: AudioServicesSceneProps) {
  const [scrollOffset, setScrollOffset] = useState(0)

  useFrame(() => {
    setScrollOffset(scrollRef.current)
  })

  return (
    <group>
      {/* Main studio equipment */}
      <MixingConsoleSection scrollOffset={scrollOffset} />
      <StudioMonitorsSection scrollOffset={scrollOffset} />

      {/* Visualizations */}
      <SpectrumAnalyzer scrollOffset={scrollOffset} />
      <WaveformDisplay scrollOffset={scrollOffset} />

      {/* Floating elements */}
      <FloatingGear scrollOffset={scrollOffset} />
    </group>
  )
}
