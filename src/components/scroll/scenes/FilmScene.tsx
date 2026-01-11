/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import React, { useRef, useMemo, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { getScrollRange, getScrollLerp, SCROLL_SECTIONS } from '@/hooks/useScrollAnimation'

interface FilmSceneProps {
  scrollRef: React.MutableRefObject<number>
}

// Film reel with sprocket holes
function FilmReel({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const innerReelRef = useRef<THREE.Mesh>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.FILM.start,
    SCROLL_SECTIONS.FILM.end,
    0.05,
    0.05
  )

  const posX = getScrollLerp(
    scrollOffset,
    SCROLL_SECTIONS.FILM.start - 0.05,
    SCROLL_SECTIONS.FILM.start + 0.05,
    -5,
    -2
  )

  // Create sprocket holes
  const sprocketHoles = useMemo(() => {
    const holes = []
    const count = 16

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2
      const radius = 0.7
      holes.push({
        position: [Math.cos(angle) * radius, Math.sin(angle) * radius, 0.06] as [number, number, number],
        rotation: [0, 0, angle] as [number, number, number]
      })
    }

    return holes
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Spinning animation
    if (innerReelRef.current) {
      innerReelRef.current.rotation.z = time * 0.5
    }

    // Position
    groupRef.current.position.x = posX
    groupRef.current.position.y = 0.5

    // Wobble
    groupRef.current.rotation.x = Math.sin(time * 0.3) * 0.1 + 0.2
    groupRef.current.rotation.y = Math.cos(time * 0.2) * 0.1

    // Scale
    groupRef.current.scale.setScalar(visibility * 1.2)
  })

  return (
    <group ref={groupRef}>
      {/* Outer rim */}
      <mesh>
        <torusGeometry args={[1, 0.15, 16, 48]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Inner reel structure */}
      <mesh ref={innerReelRef}>
        {/* Center hub */}
        <mesh>
          <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />
          <meshStandardMaterial
            color="#2a2a2a"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>

        {/* Spokes */}
        {Array.from({ length: 5 }).map((_, i) => {
          const angle = (i / 5) * Math.PI * 2
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.5, Math.sin(angle) * 0.5, 0]}
              rotation={[0, 0, angle]}
            >
              <boxGeometry args={[0.6, 0.08, 0.08]} />
              <meshStandardMaterial
                color="#1a1a1a"
                metalness={0.9}
                roughness={0.1}
              />
            </mesh>
          )
        })}

        {/* Sprocket holes */}
        {sprocketHoles.map((hole, i) => (
          <mesh key={i} position={hole.position}>
            <cylinderGeometry args={[0.05, 0.05, 0.15, 8]} />
            <meshStandardMaterial
              color="#0066FF"
              emissive="#0066FF"
              emissiveIntensity={0.5}
            />
          </mesh>
        ))}
      </mesh>

      {/* Glow ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.02, 8, 48]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={1}
          transparent
          opacity={0.8}
        />
      </mesh>
    </group>
  )
}

// Clapboard / slate
function Clapboard({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const clapperRef = useRef<THREE.Mesh>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.FILM.start,
    SCROLL_SECTIONS.FILM.end,
    0.06,
    0.05
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Clapper animation (periodic snap)
    if (clapperRef.current) {
      const snapPhase = (time * 0.5) % 3
      if (snapPhase < 0.2) {
        clapperRef.current.rotation.x = -0.5 + (snapPhase / 0.2) * 0.5
      } else {
        clapperRef.current.rotation.x = 0
      }
    }

    // Position
    groupRef.current.position.set(2, 0.5, 0)
    groupRef.current.rotation.y = -0.3 + Math.sin(time * 0.2) * 0.05

    // Scale
    groupRef.current.scale.setScalar(visibility * 0.8)
  })

  return (
    <group ref={groupRef}>
      {/* Main board */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 1, 0.05]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.3}
          roughness={0.7}
        />
      </mesh>

      {/* Diagonal stripes */}
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[-0.5 + i * 0.3, 0.6, 0.03]}>
          <boxGeometry args={[0.15, 0.2, 0.02]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#ffffff' : '#1a1a1a'}
          />
        </mesh>
      ))}

      {/* Clapper (top piece) */}
      <mesh
        ref={clapperRef}
        position={[0, 0.55, 0]}
      >
        <boxGeometry args={[1.5, 0.15, 0.05]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.3}
          roughness={0.7}
        />
        {/* Clapper stripes */}
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[-0.5 + i * 0.3, 0, 0.03]}>
            <boxGeometry args={[0.15, 0.15, 0.02]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#ffffff' : '#1a1a1a'}
            />
          </mesh>
        ))}
      </mesh>

      {/* Text area glow */}
      <mesh position={[0, -0.1, 0.03]}>
        <planeGeometry args={[1.3, 0.6]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.2}
          transparent
          opacity={0.3}
        />
      </mesh>
    </group>
  )
}

// Cinematic camera on dolly track
function FilmCamera({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.FILM.start + 0.03,
    SCROLL_SECTIONS.FILM.end,
    0.07,
    0.05
  )

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Position - slight movement along track
    groupRef.current.position.x = Math.sin(time * 0.3) * 0.3
    groupRef.current.position.y = -1
    groupRef.current.position.z = 1

    // Look direction
    groupRef.current.rotation.y = Math.sin(time * 0.2) * 0.2

    // Scale
    groupRef.current.scale.setScalar(visibility * 0.5)
  })

  return (
    <group ref={groupRef}>
      {/* Camera body */}
      <mesh>
        <boxGeometry args={[1.2, 0.8, 1.5]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Lens */}
      <mesh position={[0, 0, 0.9]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.25, 0.5, 32]} />
        <meshStandardMaterial
          color="#111111"
          metalness={0.95}
          roughness={0.05}
        />
      </mesh>

      {/* Lens glass */}
      <mesh position={[0, 0, 1.15]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.25, 32]} />
        <meshStandardMaterial
          color="#0066FF"
          metalness={0.9}
          roughness={0.1}
          emissive="#0066FF"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Viewfinder */}
      <mesh position={[0.3, 0.5, -0.2]}>
        <boxGeometry args={[0.3, 0.2, 0.4]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Recording indicator */}
      <mesh position={[0.5, 0.35, 0.75]}>
        <sphereGeometry args={[0.05, 16, 16]} />
        <meshStandardMaterial
          color="#FF0000"
          emissive="#FF0000"
          emissiveIntensity={1}
        />
      </mesh>

      {/* Tripod/dolly base */}
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.5, 0.6, 0.3, 6]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Dolly track rails */}
      <group position={[0, -0.8, 0]}>
        <mesh position={[-0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 4, 8]} />
          <meshStandardMaterial
            color="#333333"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
        <mesh position={[0.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 4, 8]} />
          <meshStandardMaterial
            color="#333333"
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      </group>
    </group>
  )
}

// Floating film strips
function FilmStrips({ scrollOffset }: { scrollOffset: number }) {
  const groupRef = useRef<THREE.Group>(null)

  const visibility = getScrollRange(
    scrollOffset,
    SCROLL_SECTIONS.FILM.start,
    SCROLL_SECTIONS.FILM.end,
    0.08,
    0.05
  )

  const strips = useMemo(() => [
    { pos: [3, 1, -1], rotation: 0.3 },
    { pos: [-3, 0.5, -0.5], rotation: -0.2 },
    { pos: [2, -1.5, 0.5], rotation: 0.1 },
  ], [])

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    groupRef.current.children.forEach((child, i) => {
      // Floating animation
      child.position.y = strips[i].pos[1] + Math.sin(time * 0.5 + i) * 0.2
      child.rotation.z = strips[i].rotation + Math.sin(time * 0.3 + i) * 0.1

      // Scale
      child.scale.setScalar(visibility * 0.5)
    })
  })

  return (
    <group ref={groupRef}>
      {strips.map((strip, index) => (
        <group key={index} position={strip.pos as [number, number, number]}>
          {/* Film strip base */}
          <mesh>
            <boxGeometry args={[0.5, 2, 0.02]} />
            <meshStandardMaterial
              color="#1a1a1a"
              metalness={0.5}
              roughness={0.5}
            />
          </mesh>

          {/* Sprocket holes */}
          {Array.from({ length: 6 }).map((_, i) => (
            <group key={i}>
              <mesh position={[-0.18, -0.8 + i * 0.3, 0.02]}>
                <boxGeometry args={[0.06, 0.1, 0.02]} />
                <meshStandardMaterial
                  color="#0066FF"
                  emissive="#0066FF"
                  emissiveIntensity={0.3}
                />
              </mesh>
              <mesh position={[0.18, -0.8 + i * 0.3, 0.02]}>
                <boxGeometry args={[0.06, 0.1, 0.02]} />
                <meshStandardMaterial
                  color="#0066FF"
                  emissive="#0066FF"
                  emissiveIntensity={0.3}
                />
              </mesh>
            </group>
          ))}

          {/* Film frames */}
          {Array.from({ length: 4 }).map((_, i) => (
            <mesh key={i} position={[0, -0.6 + i * 0.4, 0.015]}>
              <planeGeometry args={[0.3, 0.25]} />
              <meshStandardMaterial
                color="#0066FF"
                emissive="#0066FF"
                emissiveIntensity={0.1}
                transparent
                opacity={0.5}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export default function FilmScene({ scrollRef }: FilmSceneProps) {
  const [scrollOffset, setScrollOffset] = useState(0)

  useFrame(() => {
    setScrollOffset(scrollRef.current)
  })

  return (
    <group>
      <FilmReel scrollOffset={scrollOffset} />
      <Clapboard scrollOffset={scrollOffset} />
      <FilmCamera scrollOffset={scrollOffset} />
      <FilmStrips scrollOffset={scrollOffset} />
    </group>
  )
}
