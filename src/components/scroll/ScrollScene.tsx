/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useScroll, Float, MeshDistortMaterial, Sphere } from '@react-three/drei'
import * as THREE from 'three'
import { useCursorStore, cursorUtils } from '@/stores/cursorStore'
import {
  getScrollRange,
  getScrollLerp,
  getSectionProgress,
  SCROLL_SECTIONS,
  easeOutCubic,
} from '@/hooks/useScrollAnimation'

// Import scene components
import BeatsScene from './scenes/BeatsScene'
import ArtistsScene from './scenes/ArtistsScene'
import FilmScene from './scenes/FilmScene'
import AudioServicesScene from './scenes/AudioServicesScene'

export default function ScrollScene() {
  const scroll = useScroll()
  const scrollOffset = useRef(0)

  useFrame(() => {
    scrollOffset.current = scroll.offset
  })

  return (
    <>
      {/* Camera Controller */}
      <CameraController scrollRef={scrollOffset} />

      {/* Cursor-following light */}
      <CursorLight />

      {/* Main point light at center */}
      <pointLight position={[0, 0, 0]} intensity={0.3} color="#0066FF" />

      {/* Sound Core - always present but transforms */}
      <SoundCore scrollRef={scrollOffset} />

      {/* Floating accents */}
      <FloatingAccents scrollRef={scrollOffset} />

      {/* Frequency bars */}
      <FrequencyBars scrollRef={scrollOffset} />

      {/* Particles */}
      <Particles scrollRef={scrollOffset} />

      {/* Section-specific 3D scenes */}
      <BeatsScene scrollRef={scrollOffset} />
      <ArtistsScene scrollRef={scrollOffset} />
      <FilmScene scrollRef={scrollOffset} />
      <AudioServicesScene scrollRef={scrollOffset} />
    </>
  )
}

// Camera controller with scroll-based path
function CameraController({ scrollRef }) {
  const { camera } = useThree()
  const setPosition = useCursorStore((state) => state.setPosition)
  const setTouchDevice = useCursorStore((state) => state.setTouchDevice)
  const { smoothX, smoothY } = useCursorStore()

  // Camera path through the experience
  const cameraPath = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 8), // Hero
        new THREE.Vector3(0, 1, 10), // Pull back for transition
        new THREE.Vector3(-2, 0.5, 7), // Beats - slight left
        new THREE.Vector3(2, 0, 7), // Artists - slight right
        new THREE.Vector3(0, -0.5, 6), // Film - center, closer
        new THREE.Vector3(0, 0.5, 8), // Audio Services
        new THREE.Vector3(0, 0, 10), // CTA - pulled back
      ]),
    []
  )

  // Target position for smooth lerping
  const targetPosition = useRef(new THREE.Vector3(0, 0, 8))

  useFrame(() => {
    const offset = scrollRef.current

    // Get position along camera path
    const pathPosition = cameraPath.getPoint(offset)

    // Add cursor parallax (reduced when scrolled down)
    const parallaxStrength = 1 - offset * 0.7
    const parallaxX = smoothX * 0.8 * parallaxStrength
    const parallaxY = smoothY * 0.5 * parallaxStrength

    targetPosition.current.set(
      pathPosition.x + parallaxX,
      pathPosition.y + parallaxY,
      pathPosition.z
    )

    // Smooth camera movement
    camera.position.lerp(targetPosition.current, 0.04)

    // Look at center with slight offset based on scroll
    const lookTarget = new THREE.Vector3(
      getScrollLerp(offset, 0, 1, 0, 0),
      getScrollLerp(offset, 0, 1, 0, -1),
      0
    )
    camera.lookAt(lookTarget)
  })

  // Mouse tracking setup
  useFrame(() => {}, -1) // Priority -1 to run before other useFrames

  // Setup event listeners once
  useMemo(() => {
    if (typeof window === 'undefined') return

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    setTouchDevice(isTouch)

    const handleMouseMove = (e: MouseEvent) => {
      const normalizedX = (e.clientX / window.innerWidth - 0.5) * 2
      const normalizedY = -(e.clientY / window.innerHeight - 0.5) * 2
      setPosition(normalizedX, normalizedY)
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0]
        const normalizedX = (touch.clientX / window.innerWidth - 0.5) * 2
        const normalizedY = -(touch.clientY / window.innerHeight - 0.5) * 2
        setPosition(normalizedX, normalizedY)
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('touchmove', handleTouchMove, { passive: true })

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('touchmove', handleTouchMove)
    }
  }, [setPosition, setTouchDevice])

  return null
}

// Cursor-following light
function CursorLight() {
  const lightRef = useRef<THREE.PointLight>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  useFrame(() => {
    if (!lightRef.current) return

    const targetX = smoothX * 4
    const targetY = smoothY * 3

    lightRef.current.position.x += (targetX - lightRef.current.position.x) * 0.05
    lightRef.current.position.y += (targetY - lightRef.current.position.y) * 0.05
    lightRef.current.position.z = 3

    lightRef.current.intensity = 0.2 + smoothedSpeed * 0.3
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, 3]}
      intensity={0.2}
      color="#0066FF"
      distance={10}
      decay={2}
    />
  )
}

// Sound Core - transforms based on scroll
function SoundCore({ scrollRef }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<any>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  const currentScale = useRef(1)
  const currentDistort = useRef(0.4)
  const currentEmissive = useRef(0.2)

  useFrame((state) => {
    if (!meshRef.current) return

    const offset = scrollRef.current

    // Visibility: full in hero, shrinks during transition
    const heroVisibility = getScrollRange(offset, 0, 0.35, 0.05, 0.15)
    const transitionProgress = getSectionProgress(offset, 0.15, 0.35)

    // Scale: starts at 1, shrinks to 0.4 during transition
    const baseScale = getScrollLerp(offset, 0.15, 0.35, 1, 0.4)

    // Position: moves up-left during transition
    const posX = getScrollLerp(offset, 0.15, 0.35, 0, -3)
    const posY = getScrollLerp(offset, 0.15, 0.35, 0, 2)

    // Cursor interaction (reduced when scrolled)
    const cursorInfluence = 1 - offset * 0.8
    const distanceFromCenter = Math.sqrt(smoothX * smoothX + smoothY * smoothY)
    const proximity = cursorUtils.getInfluence(distanceFromCenter, 1.5) * cursorInfluence

    const targetScale = baseScale * (1 + proximity * 0.1) * heroVisibility
    const targetDistort = 0.3 + proximity * 0.15
    const targetEmissive = 0.2 + smoothedSpeed * 0.2 * cursorInfluence + proximity * 0.15

    // Smooth interpolation
    currentScale.current = cursorUtils.smoothLerp(currentScale.current, targetScale, 0.04)
    currentDistort.current = cursorUtils.smoothLerp(currentDistort.current, targetDistort, 0.04)
    currentEmissive.current = cursorUtils.smoothLerp(currentEmissive.current, targetEmissive, 0.05)

    // Apply transforms
    meshRef.current.position.set(posX, posY, 0)
    meshRef.current.scale.setScalar(Math.max(0.01, currentScale.current))

    if (materialRef.current) {
      materialRef.current.distort = currentDistort.current
      materialRef.current.emissiveIntensity = currentEmissive.current
    }

    // Rotation
    const rotationSpeed = 0.1 + smoothedSpeed * 0.1 * cursorInfluence
    meshRef.current.rotation.y = state.clock.elapsedTime * rotationSpeed
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1
  })

  return (
    <Float speed={2} rotationIntensity={0.15} floatIntensity={0.4}>
      <Sphere ref={meshRef} args={[1.5, 64, 64]} position={[0, 0, 0]}>
        <MeshDistortMaterial
          ref={materialRef}
          color="#0066FF"
          attach="material"
          distort={0.4}
          speed={2}
          roughness={0.2}
          metalness={0.8}
          emissive="#0066FF"
          emissiveIntensity={0.2}
        />
      </Sphere>
    </Float>
  )
}

// Floating accents with scroll-based behavior
function FloatingAccents({ scrollRef }) {
  const groupRef = useRef<THREE.Group>(null)
  const meshRefs = useRef<THREE.Mesh[]>([])
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  const tempVectors = useMemo(
    () => ({
      cursorWorld: new THREE.Vector3(),
      basePos: new THREE.Vector3(),
      direction: new THREE.Vector3(),
      targetPos: new THREE.Vector3(),
    }),
    []
  )

  const shapes = useMemo(() => {
    const items = []
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2
      const radius = 3.5 + Math.random() * 2
      items.push({
        basePosition: [
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 3,
          Math.sin(angle) * radius,
        ] as [number, number, number],
        currentPosition: new THREE.Vector3(
          Math.cos(angle) * radius,
          (Math.random() - 0.5) * 3,
          Math.sin(angle) * radius
        ),
        baseScale: 0.08 + Math.random() * 0.1,
        currentScale: 0.08 + Math.random() * 0.1,
        emissiveIntensity: 0.5,
      })
    }
    return items
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return

    const offset = scrollRef.current

    // Spread out during transition, cluster back for later sections
    const spreadMultiplier = getScrollLerp(offset, 0.15, 0.3, 1, 1.5)

    // Orbit rotation based on scroll
    const orbitAngle = offset * Math.PI * 2
    groupRef.current.rotation.y = orbitAngle * 0.5 + state.clock.elapsedTime * 0.02

    // Cursor world position
    const cursorInfluence = 1 - offset * 0.6
    tempVectors.cursorWorld.set(smoothX * 4 * cursorInfluence, smoothY * 2 * cursorInfluence, 0)

    shapes.forEach((shape, i) => {
      const mesh = meshRefs.current[i]
      if (!mesh) return

      // Apply spread
      tempVectors.basePos.set(
        shape.basePosition[0] * spreadMultiplier,
        shape.basePosition[1],
        shape.basePosition[2] * spreadMultiplier
      )

      const distance = tempVectors.cursorWorld.distanceTo(tempVectors.basePos)
      const influence = cursorUtils.getInfluence(distance, 4) * cursorInfluence

      // Magnetic attraction
      tempVectors.direction.copy(tempVectors.cursorWorld).sub(tempVectors.basePos).normalize()
      const magneticStrength = influence * 0.3

      tempVectors.targetPos.copy(tempVectors.basePos).add(tempVectors.direction.multiplyScalar(magneticStrength))

      // Smooth lerp
      shape.currentPosition.lerp(tempVectors.targetPos, 0.03)
      mesh.position.copy(shape.currentPosition)

      // Scale
      const visibility = getScrollRange(offset, 0, 0.9, 0.1, 0.1)
      const targetScale = shape.baseScale * (1 + influence * 0.3) * visibility
      shape.currentScale = cursorUtils.smoothLerp(shape.currentScale, targetScale, 0.04)
      mesh.scale.setScalar(Math.max(0.01, shape.currentScale))

      // Emissive
      const material = mesh.material as THREE.MeshStandardMaterial
      if (material) {
        shape.emissiveIntensity = cursorUtils.smoothLerp(
          shape.emissiveIntensity,
          0.5 + influence * 0.4,
          0.05
        )
        material.emissiveIntensity = shape.emissiveIntensity
      }

      // Rotation
      mesh.rotation.x += 0.003 + influence * 0.01
      mesh.rotation.y += 0.002 + influence * 0.008
    })
  })

  return (
    <group ref={groupRef}>
      {shapes.map((shape, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) meshRefs.current[i] = el
          }}
          position={shape.basePosition}
          scale={shape.baseScale}
        >
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#0066FF"
            emissive="#0066FF"
            emissiveIntensity={0.5}
            metalness={0.9}
            roughness={0.1}
          />
        </mesh>
      ))}
    </group>
  )
}

// Frequency bars that respond to scroll and cursor
function FrequencyBars({ scrollRef }) {
  const barsRef = useRef<THREE.Mesh[]>([])
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([])
  const { smoothX, smoothedSpeed } = useCursorStore()

  const bars = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => ({
      angle: (i / 32) * Math.PI * 2,
      offset: Math.random() * Math.PI * 2,
      normalizedAngle: i / 32,
      currentHeight: 0.5,
      currentEmissive: 0.8,
    }))
  }, [])

  useFrame((state) => {
    const offset = scrollRef.current

    // Visibility: strong in hero, fades during transition
    const visibility = getScrollRange(offset, 0, 0.35, 0.05, 0.1)

    // Position moves down during transition
    const posY = getScrollLerp(offset, 0.15, 0.35, -1.5, -4)

    const cursorInfluence = 1 - offset * 0.7
    const cursorAngle = (smoothX + 1) / 2

    bars.forEach((bar, i) => {
      const mesh = barsRef.current[i]
      const material = materialsRef.current[i]
      if (!mesh) return

      const angleDiff = Math.abs(bar.normalizedAngle - cursorAngle)
      const wrappedDiff = Math.min(angleDiff, 1 - angleDiff)
      const cursorBoost = cursorUtils.getInfluence(wrappedDiff, 0.2) * cursorInfluence

      const baseHeight = 0.5 + Math.sin(state.clock.elapsedTime * 2 + bar.offset) * 0.3
      const targetHeight = (baseHeight + cursorBoost * 0.25) * visibility

      bar.currentHeight = cursorUtils.smoothLerp(bar.currentHeight, targetHeight, 0.06)

      mesh.scale.y = Math.max(0.01, bar.currentHeight)
      mesh.position.y = posY + bar.currentHeight / 2

      if (material) {
        bar.currentEmissive = cursorUtils.smoothLerp(
          bar.currentEmissive,
          (0.8 + cursorBoost * 0.3) * visibility,
          0.05
        )
        material.emissiveIntensity = bar.currentEmissive
      }
    })
  })

  return (
    <group position={[0, -1.5, 0]}>
      {bars.map((bar, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) barsRef.current[i] = el
          }}
          position={[Math.cos(bar.angle) * 2.5, 0, Math.sin(bar.angle) * 2.5]}
          rotation={[0, -bar.angle, 0]}
        >
          <boxGeometry args={[0.06, 1, 0.06]} />
          <meshStandardMaterial
            ref={(el) => {
              if (el) materialsRef.current[i] = el
            }}
            color="#0066FF"
            emissive="#0066FF"
            emissiveIntensity={0.8}
            metalness={0.5}
            roughness={0.5}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  )
}

// Particles with scroll-based visibility
function Particles({ scrollRef }) {
  const points = useRef<THREE.Points>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  const tempVectors = useMemo(
    () => ({
      cursorWorld: new THREE.Vector3(),
      particlePos: new THREE.Vector3(),
      direction: new THREE.Vector3(),
    }),
    []
  )

  const { positions, originalPositions } = useMemo(() => {
    const count = 400
    const positions = new Float32Array(count * 3)
    const originalPositions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 5 + Math.random() * 6

      const px = r * Math.sin(phi) * Math.cos(theta)
      const py = r * Math.sin(phi) * Math.sin(theta)
      const pz = r * Math.cos(phi)

      positions[i * 3] = px
      positions[i * 3 + 1] = py
      positions[i * 3 + 2] = pz

      originalPositions[i * 3] = px
      originalPositions[i * 3 + 1] = py
      originalPositions[i * 3 + 2] = pz
    }
    return { positions, originalPositions }
  }, [])

  useFrame((state) => {
    if (!points.current) return

    const offset = scrollRef.current

    // Opacity based on scroll
    const visibility = getScrollRange(offset, 0, 0.9, 0.1, 0.1)
    const material = points.current.material as THREE.PointsMaterial
    material.opacity = 0.6 * visibility

    // Rotation
    const cursorInfluence = 1 - offset * 0.5
    const rotationSpeedY = 0.015 + Math.abs(smoothX) * 0.008 * cursorInfluence
    const rotationSpeedX = 0.008 + Math.abs(smoothY) * 0.005 * cursorInfluence
    points.current.rotation.y = state.clock.elapsedTime * rotationSpeedY + offset * Math.PI
    points.current.rotation.x = state.clock.elapsedTime * rotationSpeedX

    // Cursor turbulence (reduced)
    tempVectors.cursorWorld.set(smoothX * 6 * cursorInfluence, smoothY * 4 * cursorInfluence, 0)

    const positionAttribute = points.current.geometry.attributes.position
    const posArray = positionAttribute.array as Float32Array

    for (let i = 0; i < posArray.length / 3; i++) {
      const ox = originalPositions[i * 3]
      const oy = originalPositions[i * 3 + 1]
      const oz = originalPositions[i * 3 + 2]

      tempVectors.particlePos.set(ox, oy, oz)
      const distance = tempVectors.cursorWorld.distanceTo(tempVectors.particlePos)
      const influence = cursorUtils.getInfluence(distance, 6) * cursorInfluence

      tempVectors.direction.copy(tempVectors.particlePos).sub(tempVectors.cursorWorld).normalize()

      const turbulence = influence * (0.1 + smoothedSpeed * 0.15)

      posArray[i * 3] = ox + tempVectors.direction.x * turbulence
      posArray[i * 3 + 1] = oy + tempVectors.direction.y * turbulence
      posArray[i * 3 + 2] = oz + tempVectors.direction.z * turbulence
    }

    positionAttribute.needsUpdate = true
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={400} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#0066FF" transparent opacity={0.6} sizeAttenuation />
    </points>
  )
}
