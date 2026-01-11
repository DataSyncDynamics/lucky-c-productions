/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import React, { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getScrollRange, getScrollLerp, SCROLL_SECTIONS } from '@/hooks/useScrollAnimation'

interface ArtistsSceneProps {
  scrollRef: React.MutableRefObject<number>
}

// Abstract human silhouette made of geometric shapes
function AbstractHuman({
  position,
  scrollOffset,
  delay = 0
}: {
  position: [number, number, number]
  scrollOffset: number
  delay?: number
}) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.ARTISTS.start + delay,
    SCROLL_SECTIONS.ARTISTS.end,
    0.05,
    0.05
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Subtle breathing animation
    const breathe = Math.sin(time * 1.5 + delay * 2) * 0.02 + 1
    groupRef.current.scale.set(
      visibility * breathe,
      visibility * breathe,
      visibility * breathe
    )

    // Gentle sway
    groupRef.current.rotation.z = Math.sin(time * 0.5 + delay) * 0.05
  })

  return (
    <group ref={groupRef} position={position}>
      {/* Head */}
      <mesh position={[0, 1.8, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
          emissive="#0066FF"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1, 0]}>
        <capsuleGeometry args={[0.25, 0.8, 8, 16]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Left arm */}
      <mesh position={[-0.4, 1.1, 0]} rotation={[0, 0, 0.3]}>
        <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Right arm */}
      <mesh position={[0.4, 1.1, 0]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.08, 0.6, 4, 8]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Glowing outline effect */}
      <mesh position={[0, 1, 0]} scale={1.05}>
        <capsuleGeometry args={[0.25, 0.8, 8, 16]} />
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.2}
          emissive="#0066FF"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}

// Studio microphone
function StudioMicrophone({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.ARTISTS.start,
    SCROLL_SECTIONS.ARTISTS.end,
    0.06,
    0.05
  )

  const posX = getScrollLerp(
    scrollOffset,
    SCROLL_SECTIONS.ARTISTS.start - 0.05,
    SCROLL_SECTIONS.ARTISTS.start + 0.05,
    5,
    2
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Scale with visibility
    groupRef.current.scale.setScalar(visibility * 0.8)

    // Position
    groupRef.current.position.x = posX
    groupRef.current.position.y = 0

    // Subtle rotation
    groupRef.current.rotation.y = Math.sin(time * 0.3) * 0.1
  })

  return (
    <group ref={groupRef}>
      {/* Mic body (capsule shape) */}
      <mesh position={[0, 0, 0]}>
        <capsuleGeometry args={[0.3, 0.8, 16, 32]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Mic grille (top part) */}
      <mesh position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.95}
          roughness={0.05}
          wireframe={false}
        />
      </mesh>

      {/* Grille pattern overlay */}
      <mesh position={[0, 0.6, 0]} scale={1.02}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial
          color="#0066FF"
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* Shock mount ring */}
      <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.45, 0.05, 8, 32]} />
        <meshStandardMaterial
          color="#333333"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Stand connector */}
      <mesh position={[0, -0.7, 0]}>
        <cylinderGeometry args={[0.1, 0.15, 0.4, 16]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Glow ring */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.4, 0.02, 8, 32]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={1}
        />
      </mesh>
    </group>
  )
}

// Floating headphones
function Headphones({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.ARTISTS.start + 0.03,
    SCROLL_SECTIONS.ARTISTS.end,
    0.07,
    0.05
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Floating animation
    groupRef.current.position.y = 1.5 + Math.sin(time * 0.8) * 0.2
    groupRef.current.position.x = -2
    groupRef.current.position.z = 0.5

    // Rotation
    groupRef.current.rotation.y = time * 0.2
    groupRef.current.rotation.x = Math.sin(time * 0.5) * 0.1

    // Scale
    groupRef.current.scale.setScalar(visibility * 0.6)
  })

  return (
    <group ref={groupRef}>
      {/* Headband */}
      <mesh rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.6, 0.08, 16, 32, Math.PI]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Left ear cup */}
      <group position={[-0.6, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.15, 32]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        {/* Cushion */}
        <mesh position={[-0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.25, 0.1, 16, 32]} />
          <meshStandardMaterial
            color="#2a2a2a"
            metalness={0.3}
            roughness={0.8}
          />
        </mesh>
        {/* LED accent */}
        <mesh position={[0.08, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[0.15, 0.2, 32]} />
          <meshStandardMaterial
            color="#0066FF"
            emissive="#0066FF"
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>

      {/* Right ear cup */}
      <group position={[0.6, 0, 0]}>
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.15, 32]} />
          <meshStandardMaterial
            color="#1a1a1a"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        {/* Cushion */}
        <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.25, 0.1, 16, 32]} />
          <meshStandardMaterial
            color="#2a2a2a"
            metalness={0.3}
            roughness={0.8}
          />
        </mesh>
        {/* LED accent */}
        <mesh position={[-0.08, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <ringGeometry args={[0.15, 0.2, 32]} />
          <meshStandardMaterial
            color="#0066FF"
            emissive="#0066FF"
            emissiveIntensity={0.8}
          />
        </mesh>
      </group>
    </group>
  )
}

// Sound wave rings emanating from figures
function SoundWaves({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const wavesRef = useRef<THREE.Mesh[]>([])

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.ARTISTS.start,
    SCROLL_SECTIONS.ARTISTS.end,
    0.05,
    0.05
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    wavesRef.current.forEach((wave, i) => {
      if (!wave) return

      // Expanding rings animation
      const phase = (time * 0.5 + i * 0.3) % 1
      const scale = 0.5 + phase * 2
      wave.scale.set(scale, scale, scale)
      wave.material.opacity = (1 - phase) * 0.3 * visibility
    })

    groupRef.current.position.set(0, 0.5, -1)
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => { if (el) wavesRef.current[i] = el }}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[1, 1.05, 64]} />
          <meshStandardMaterial
            color="#0066FF"
            transparent
            opacity={0.3}
            emissive="#0066FF"
            emissiveIntensity={0.5}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

export default function ArtistsScene({ scrollRef }: ArtistsSceneProps) {
  const [scrollOffset, setScrollOffset] = useState(0)

  useFrame(() => {
    setScrollOffset(scrollRef.current)
  })

  return (
    <group>
      {/* Multiple abstract human figures */}
      <AbstractHuman position={[-1, -1, 0]} scrollOffset={scrollOffset} delay={0} />
      <AbstractHuman position={[0.5, -1, -0.5]} scrollOffset={scrollOffset} delay={0.02} />
      <AbstractHuman position={[1.5, -1, 0.3]} scrollOffset={scrollOffset} delay={0.04} />

      <StudioMicrophone scrollOffset={scrollOffset} />
      <Headphones scrollOffset={scrollOffset} />
      <SoundWaves scrollOffset={scrollOffset} />
    </group>
  )
}
