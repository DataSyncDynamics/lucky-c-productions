/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface MusicalNote3DProps {
  position?: [number, number, number]
  scale?: number
  noteType?: 'quarter' | 'eighth' | 'sixteenth' | 'beamed'
  rotation?: number
  floatSpeed?: number
  glowIntensity?: number
}

// Create a curved flag using bezier curve
function createFlagGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.3, -0.1, 0.05),
    new THREE.Vector3(0.5, -0.3, 0),
    new THREE.Vector3(0.4, -0.5, -0.02)
  )

  return new THREE.TubeGeometry(curve, 20, 0.03, 8, false)
}

// Note head - elliptical shape (tilted)
function NoteHead({ glowIntensity = 0.3 }: { glowIntensity?: number }) {
  return (
    <group rotation={[0, 0, -0.4]}>
      {/* Main head - ellipsoid */}
      <mesh scale={[1, 0.7, 0.4]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Glow outline */}
      <mesh scale={[1.05, 0.75, 0.45]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.3}
          emissive="#0066FF"
          emissiveIntensity={glowIntensity}
        />
      </mesh>
    </group>
  )
}

// Note stem - slightly tapered
function NoteStem({ height = 1.2 }: { height?: number }) {
  // Create tapered cylinder using lathe geometry
  const points = useMemo(() => [
    new THREE.Vector2(0.025, 0),
    new THREE.Vector2(0.025, height * 0.3),
    new THREE.Vector2(0.022, height * 0.6),
    new THREE.Vector2(0.018, height),
  ], [height])

  return (
    <group position={[0.12, 0.05, 0]}>
      <mesh>
        <latheGeometry args={[points, 12]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Stem edge glow */}
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[0.005, 0.005, height, 8]} />
        <meshStandardMaterial
          color="#0066FF"
          emissive="#0066FF"
          emissiveIntensity={0.5}
          transparent
          opacity={0.6}
        />
      </mesh>
    </group>
  )
}

// Curved flag using bezier curve
function NoteFlag({
  offset = 0,
  glowIntensity = 0.5
}: {
  offset?: number
  glowIntensity?: number
}) {
  const flagGeometry = useMemo(() => createFlagGeometry(), [])

  return (
    <group position={[0.12, 1.2 - offset * 0.25, 0]}>
      {/* Main flag */}
      <mesh geometry={flagGeometry}>
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Flag glow outline */}
      <mesh geometry={flagGeometry} scale={1.1}>
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.25}
          emissive="#0066FF"
          emissiveIntensity={glowIntensity}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

// Quarter note (no flag)
function QuarterNote({ glowIntensity }: { glowIntensity: number }) {
  return (
    <group>
      <NoteHead glowIntensity={glowIntensity} />
      <NoteStem height={1.2} />
    </group>
  )
}

// Eighth note (one flag)
function EighthNote({ glowIntensity }: { glowIntensity: number }) {
  return (
    <group>
      <NoteHead glowIntensity={glowIntensity} />
      <NoteStem height={1.3} />
      <NoteFlag offset={0} glowIntensity={glowIntensity} />
    </group>
  )
}

// Sixteenth note (two flags)
function SixteenthNote({ glowIntensity }: { glowIntensity: number }) {
  return (
    <group>
      <NoteHead glowIntensity={glowIntensity} />
      <NoteStem height={1.4} />
      <NoteFlag offset={0} glowIntensity={glowIntensity} />
      <NoteFlag offset={1} glowIntensity={glowIntensity} />
    </group>
  )
}

// Beamed notes (two notes connected)
function BeamedNotes({ glowIntensity }: { glowIntensity: number }) {
  return (
    <group>
      {/* First note */}
      <group position={[-0.2, 0, 0]}>
        <NoteHead glowIntensity={glowIntensity} />
        <NoteStem height={1.2} />
      </group>

      {/* Second note */}
      <group position={[0.2, 0, 0]}>
        <NoteHead glowIntensity={glowIntensity} />
        <NoteStem height={1.0} />
      </group>

      {/* Connecting beam */}
      <mesh position={[0, 1.15, 0]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.55, 0.08, 0.04]} />
        <meshStandardMaterial
          color="#1a1a1a"
          metalness={0.85}
          roughness={0.15}
        />
      </mesh>

      {/* Beam glow */}
      <mesh position={[0, 1.15, 0]} rotation={[0, 0, 0.25]} scale={[1.02, 1.1, 1.2]}>
        <boxGeometry args={[0.55, 0.08, 0.04]} />
        <meshStandardMaterial
          color="#0066FF"
          transparent
          opacity={0.2}
          emissive="#0066FF"
          emissiveIntensity={glowIntensity}
        />
      </mesh>
    </group>
  )
}

export default function MusicalNote3D({
  position = [0, 0, 0],
  scale = 1,
  noteType = 'eighth',
  rotation = 0,
  floatSpeed = 1,
  glowIntensity = 0.5,
}: MusicalNote3DProps) {
  const groupRef = useRef<THREE.Group>(null)
  const initialY = position[1]

  useFrame((state) => {
    if (!groupRef.current) return

    const time = state.clock.elapsedTime

    // Floating animation
    groupRef.current.position.y = initialY + Math.sin(time * floatSpeed) * 0.15

    // Gentle rotation
    groupRef.current.rotation.z = rotation + Math.sin(time * floatSpeed * 0.5) * 0.1
    groupRef.current.rotation.y = Math.sin(time * floatSpeed * 0.3) * 0.15
  })

  // Select note component based on type
  const NoteComponent = useMemo(() => {
    switch (noteType) {
      case 'quarter':
        return QuarterNote
      case 'eighth':
        return EighthNote
      case 'sixteenth':
        return SixteenthNote
      case 'beamed':
        return BeamedNotes
      default:
        return EighthNote
    }
  }, [noteType])

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <NoteComponent glowIntensity={glowIntensity} />
    </group>
  )
}

// Helper component to create a group of floating notes
export function FloatingNotesGroup({
  scrollOffset,
  visibility = 1,
}: {
  scrollOffset: number
  visibility: number
}) {
  const groupRef = useRef<THREE.Group>(null)

  const notes = useMemo(() => [
    { pos: [2.5, 1.2, -0.5] as [number, number, number], type: 'eighth' as const, scale: 0.4, speed: 1.2 },
    { pos: [3, 0.5, 0.3] as [number, number, number], type: 'quarter' as const, scale: 0.35, speed: 0.9 },
    { pos: [2.8, -0.3, -0.2] as [number, number, number], type: 'sixteenth' as const, scale: 0.3, speed: 1.5 },
    { pos: [-2.5, 0.8, 0.2] as [number, number, number], type: 'beamed' as const, scale: 0.35, speed: 1.1 },
    { pos: [-2.8, -0.5, -0.3] as [number, number, number], type: 'eighth' as const, scale: 0.32, speed: 0.8 },
    { pos: [1.8, -0.8, 0.5] as [number, number, number], type: 'quarter' as const, scale: 0.28, speed: 1.3 },
  ], [])

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.scale.setScalar(visibility)
    }
  })

  return (
    <group ref={groupRef}>
      {notes.map((note, i) => (
        <MusicalNote3D
          key={i}
          position={note.pos}
          noteType={note.type}
          scale={note.scale * visibility}
          floatSpeed={note.speed}
          glowIntensity={0.3 + visibility * 0.3}
        />
      ))}
    </group>
  )
}
