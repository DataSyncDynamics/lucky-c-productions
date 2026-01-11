/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import React, { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getScrollRange, getScrollLerp, SCROLL_SECTIONS } from '@/hooks/useScrollAnimation'
import {
  Turntable3D,
  DrumMachine3D,
  Synthesizer3D,
  FloatingNotesGroup,
} from '@/components/three/studio'

interface BeatsSceneProps {
  scrollRef: React.MutableRefObject<number>
}

// Turntable wrapper with scroll animations
function TurntableSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.05,
    0.05
  )

  const posX = getScrollLerp(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start - 0.05,
    SCROLL_SECTIONS.BEATS.start + 0.05,
    -5,
    -1.8
  )

  useFrame(() => {
    if (!groupRef.current) return

    const targetScale = visibility * 0.8
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )
    groupRef.current.position.x = posX
    groupRef.current.position.y = 0.3
  })

  return (
    <group ref={groupRef}>
      <Turntable3D scrollOffset={scrollOffset} position={[0, 0, 0]} scale={1} />
    </group>
  )
}

// Drum Machine wrapper with scroll animations
function DrumMachineSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.08,
    0.05
  )

  const posX = getScrollLerp(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start - 0.03,
    SCROLL_SECTIONS.BEATS.start + 0.08,
    5,
    1.5
  )

  useFrame(() => {
    if (!groupRef.current) return

    const targetScale = visibility * 0.9
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )
    groupRef.current.position.x = posX
    groupRef.current.position.y = 0.5
    groupRef.current.position.z = -0.5
  })

  return (
    <group ref={groupRef}>
      <DrumMachine3D scrollOffset={scrollOffset} position={[0, 0, 0]} scale={1} />
    </group>
  )
}

// Synthesizer wrapper with scroll animations
function SynthesizerSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.1,
    0.05
  )

  const posY = getScrollLerp(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start - 0.02,
    SCROLL_SECTIONS.BEATS.start + 0.1,
    -3,
    -0.8
  )

  useFrame(() => {
    if (!groupRef.current) return

    const targetScale = visibility * 0.85
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )
    groupRef.current.position.y = posY
    groupRef.current.position.x = 0.2
    groupRef.current.position.z = 0.5
  })

  return (
    <group ref={groupRef}>
      <Synthesizer3D scrollOffset={scrollOffset} position={[0, 0, 0]} scale={1} />
    </group>
  )
}

// Musical Notes wrapper with scroll animations
function MusicalNotesSection({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.12,
    0.05
  )

  useFrame(() => {
    if (!groupRef.current) return
    groupRef.current.scale.setScalar(visibility)
  })

  return (
    <group ref={groupRef}>
      <FloatingNotesGroup scrollOffset={scrollOffset} visibility={visibility} />
    </group>
  )
}

// Animated waveform ribbons (kept from original)
function WaveformRibbons({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const ribbonRefs = useRef<THREE.Mesh[]>([])

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.08,
    0.05
  )

  const ribbonData = useMemo(() => {
    const ribbons = []
    const colors = ['#0066FF', '#00AAFF', '#0044CC']

    for (let r = 0; r < 3; r++) {
      const points = []
      const segments = 50

      for (let i = 0; i <= segments; i++) {
        const t = i / segments
        const x = (t - 0.5) * 8
        const y = Math.sin(t * Math.PI * 4 + r * 2) * 0.3
        const z = r * 0.3 - 0.3
        points.push(new THREE.Vector3(x, y, z))
      }

      ribbons.push({
        points,
        color: colors[r],
        offset: r * 0.5
      })
    }

    return ribbons
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    ribbonRefs.current.forEach((mesh, index) => {
      if (!mesh) return

      const positions = mesh.geometry.attributes.position
      if (positions) {
        for (let i = 0; i < positions.count; i++) {
          const x = positions.getX(i)
          const baseY = Math.sin((x + time * 2 + index) * 0.8) * 0.4
          positions.setY(i, baseY)
        }
        positions.needsUpdate = true
      }
    })

    const targetScale = visibility
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      0.05
    )

    groupRef.current.position.y = -1.2
    groupRef.current.position.x = 0
    groupRef.current.position.z = -1
  })

  return (
    <group ref={groupRef}>
      {ribbonData.map((ribbon, index) => (
        <mesh
          key={index}
          ref={(el) => { if (el) ribbonRefs.current[index] = el }}
          position={[0, 0, ribbon.offset]}
        >
          <tubeGeometry
            args={[
              new THREE.CatmullRomCurve3(ribbon.points),
              64,
              0.05,
              8,
              false
            ]}
          />
          <meshStandardMaterial
            color={ribbon.color}
            metalness={0.6}
            roughness={0.3}
            emissive={ribbon.color}
            emissiveIntensity={0.4}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  )
}

// Equalizer bars (enhanced version)
function EqualizerBars({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const barsRef = useRef<THREE.Mesh[]>([])

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.BEATS.start,
    SCROLL_SECTIONS.BEATS.end,
    0.06,
    0.05
  )

  const barCount = 16

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    barsRef.current.forEach((bar, i) => {
      if (!bar) return

      const height = (Math.sin(time * 3 + i * 0.4) + 1) * 0.4 + 0.2
      bar.scale.y = height * visibility
      bar.position.y = (height * visibility) / 2

      // Color intensity based on height
      const material = bar.material as THREE.MeshStandardMaterial
      material.emissiveIntensity = 0.3 + height * 0.5
    })

    groupRef.current.position.set(0, -1.8, 1.5)
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: barCount }).map((_, i) => {
        const hue = (i / barCount) * 0.15 // Slight color variation
        const color = new THREE.Color().setHSL(0.58 + hue, 0.8, 0.5)

        return (
          <mesh
            key={i}
            ref={(el) => { if (el) barsRef.current[i] = el }}
            position={[(i - barCount / 2) * 0.28, 0, 0]}
          >
            <boxGeometry args={[0.15, 1, 0.15]} />
            <meshStandardMaterial
              color={color}
              metalness={0.7}
              roughness={0.3}
              emissive={color}
              emissiveIntensity={0.5}
            />
          </mesh>
        )
      })}
    </group>
  )
}

export default function BeatsScene({ scrollRef }: BeatsSceneProps) {
  const [scrollOffset, setScrollOffset] = useState(0)

  useFrame(() => {
    setScrollOffset(scrollRef.current)
  })

  return (
    <group>
      {/* Main studio equipment */}
      <TurntableSection scrollOffset={scrollOffset} />
      <DrumMachineSection scrollOffset={scrollOffset} />
      <SynthesizerSection scrollOffset={scrollOffset} />

      {/* Floating elements */}
      <MusicalNotesSection scrollOffset={scrollOffset} />

      {/* Background elements */}
      <WaveformRibbons scrollOffset={scrollOffset} />
      <EqualizerBars scrollOffset={scrollOffset} />
    </group>
  )
}
