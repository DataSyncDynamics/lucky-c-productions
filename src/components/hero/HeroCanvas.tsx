/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { useRef, useMemo, useEffect, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sphere, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { useCursorStore, cursorUtils } from '@/stores/cursorStore'

// Sound Core - Main central object with cursor interactivity
function SoundCore() {
  const meshRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<any>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  // Animated values
  const targetScale = useRef(1)
  const currentScale = useRef(1)
  const targetDistort = useRef(0.4)
  const currentDistort = useRef(0.4)
  const targetEmissive = useRef(0.2)
  const currentEmissive = useRef(0.2)

  useFrame((state) => {
    if (!meshRef.current) return

    // Calculate distance from cursor to center (using smoothed position)
    const distanceFromCenter = Math.sqrt(smoothX * smoothX + smoothY * smoothY)
    const proximity = cursorUtils.getInfluence(distanceFromCenter, 1.5)

    // Scale: grows when cursor is near center (1.0 → 1.1) - REDUCED from 0.2
    targetScale.current = 1 + proximity * 0.1

    // Distortion: increases with proximity (0.4 → 0.55) - REDUCED from 0.3
    targetDistort.current = 0.4 + proximity * 0.15

    // Emissive: pulses based on cursor velocity - REDUCED multipliers
    targetEmissive.current = 0.2 + smoothedSpeed * 0.3 + proximity * 0.2

    // Smooth interpolation - SLOWER lerps for smoother motion
    currentScale.current = cursorUtils.smoothLerp(currentScale.current, targetScale.current, 0.04)
    currentDistort.current = cursorUtils.smoothLerp(currentDistort.current, targetDistort.current, 0.04)
    currentEmissive.current = cursorUtils.smoothLerp(currentEmissive.current, targetEmissive.current, 0.05)

    // Apply scale
    meshRef.current.scale.setScalar(currentScale.current)

    // Apply distortion to material
    if (materialRef.current) {
      materialRef.current.distort = currentDistort.current
      materialRef.current.emissiveIntensity = currentEmissive.current
    }

    // Rotation: base rotation + cursor influence - REDUCED multipliers
    const rotationSpeed = 0.1 + smoothedSpeed * 0.15
    meshRef.current.rotation.y = state.clock.elapsedTime * rotationSpeed
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.3) * 0.1 + smoothY * 0.1
    meshRef.current.rotation.z = smoothX * 0.05
  })

  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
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

// Floating accent shapes with magnetic cursor interaction
function FloatingAccents() {
  const groupRef = useRef<THREE.Group>(null)
  const meshRefs = useRef<THREE.Mesh[]>([])
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  // Pre-allocate reusable Vector3 objects to avoid GC pressure
  const tempVectors = useMemo(() => ({
    cursorWorld: new THREE.Vector3(),
    basePos: new THREE.Vector3(),
    direction: new THREE.Vector3(),
    targetPos: new THREE.Vector3(),
  }), [])

  const shapes = useMemo(() => {
    const items = []
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2
      const radius = 3 + Math.random() * 2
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
        baseScale: 0.08 + Math.random() * 0.12,
        currentScale: 0.08 + Math.random() * 0.12,
        speed: 0.5 + Math.random() * 0.5,
        offset: Math.random() * Math.PI * 2,
        emissiveIntensity: 0.5,
      })
    }
    return items
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return

    // Orbit rotation speed based on cursor X - REDUCED multiplier
    const orbitSpeed = 0.05 + Math.abs(smoothX) * 0.03
    groupRef.current.rotation.y = state.clock.elapsedTime * orbitSpeed

    // Set cursor world position once (reuse vector)
    tempVectors.cursorWorld.set(smoothX * 4, smoothY * 2, 0)

    // Update each accent based on cursor
    shapes.forEach((shape, i) => {
      const mesh = meshRefs.current[i]
      if (!mesh) return

      // Reuse vectors instead of creating new ones
      tempVectors.basePos.set(...shape.basePosition)
      const distance = tempVectors.cursorWorld.distanceTo(tempVectors.basePos)
      const influence = cursorUtils.getInfluence(distance, 4)

      // Magnetic attraction - REDUCED strength from 0.8 to 0.4
      tempVectors.direction.copy(tempVectors.cursorWorld).sub(tempVectors.basePos).normalize()
      const magneticStrength = influence * 0.4

      // Target position with magnetic effect
      tempVectors.targetPos.copy(tempVectors.basePos).add(
        tempVectors.direction.multiplyScalar(magneticStrength)
      )

      // Smooth lerp position - SLOWER lerp from 0.05 to 0.03
      shape.currentPosition.lerp(tempVectors.targetPos, 0.03)
      mesh.position.copy(shape.currentPosition)

      // Scale: grows when cursor is near - REDUCED from 0.8 to 0.4
      const targetScale = shape.baseScale * (1 + influence * 0.4)
      shape.currentScale = cursorUtils.smoothLerp(shape.currentScale, targetScale, 0.04)
      mesh.scale.setScalar(shape.currentScale)

      // Emissive intensity - REDUCED multipliers
      const material = mesh.material as THREE.MeshStandardMaterial
      if (material) {
        shape.emissiveIntensity = cursorUtils.smoothLerp(
          shape.emissiveIntensity,
          0.5 + influence * 0.5 + smoothedSpeed * 0.15,
          0.05
        )
        material.emissiveIntensity = shape.emissiveIntensity
      }

      // Rotation - REDUCED multipliers
      mesh.rotation.x += (0.005 + influence * 0.02) * (1 + smoothedSpeed * 0.3)
      mesh.rotation.y += (0.005 + influence * 0.015) * (1 + smoothedSpeed * 0.3)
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

// Frequency bars with cursor-responsive heights
function FrequencyBars() {
  const groupRef = useRef<THREE.Group>(null)
  const barsRef = useRef<THREE.Mesh[]>([])
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([])
  const { smoothX, smoothedSpeed } = useCursorStore()

  const bars = useMemo(() => {
    return Array.from({ length: 32 }, (_, i) => ({
      angle: (i / 32) * Math.PI * 2,
      offset: Math.random() * Math.PI * 2,
      normalizedAngle: i / 32, // 0 to 1
      currentHeight: 0.5,
      currentEmissive: 0.8,
    }))
  }, [])

  useFrame((state) => {
    // Map cursor X to an angle (0 to 1) - using smoothed position
    const cursorAngle = (smoothX + 1) / 2 // Convert -1...1 to 0...1

    bars.forEach((bar, i) => {
      const mesh = barsRef.current[i]
      const material = materialsRef.current[i]
      if (!mesh) return

      // Calculate how close this bar is to cursor position (angularly)
      const angleDiff = Math.abs(bar.normalizedAngle - cursorAngle)
      const wrappedDiff = Math.min(angleDiff, 1 - angleDiff) // Handle wrap-around
      const cursorInfluence = cursorUtils.getInfluence(wrappedDiff, 0.2)

      // Base wave animation
      const baseHeight = 0.5 + Math.sin(state.clock.elapsedTime * 2 + bar.offset) * 0.3

      // Add cursor influence - REDUCED from 0.6 to 0.3
      const cursorBoost = cursorInfluence * 0.3

      // Add velocity boost - REDUCED from 0.3 to 0.1
      const velocityBoost = smoothedSpeed * 0.1

      // Target height
      const targetHeight = baseHeight + cursorBoost + velocityBoost

      // Smooth interpolation - SLOWER from 0.15 to 0.06
      bar.currentHeight = cursorUtils.smoothLerp(bar.currentHeight, targetHeight, 0.06)

      // Apply height
      mesh.scale.y = bar.currentHeight
      mesh.position.y = bar.currentHeight / 2 - 0.5

      // Emissive: brighter near cursor - REDUCED multipliers
      if (material) {
        bar.currentEmissive = cursorUtils.smoothLerp(
          bar.currentEmissive,
          0.8 + cursorInfluence * 0.4 + smoothedSpeed * 0.15,
          0.05
        )
        material.emissiveIntensity = bar.currentEmissive
      }
    })
  })

  return (
    <group ref={groupRef} position={[0, -1.5, 0]}>
      {bars.map((bar, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) barsRef.current[i] = el
          }}
          position={[
            Math.cos(bar.angle) * 2.5,
            0,
            Math.sin(bar.angle) * 2.5,
          ]}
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

// Particles with cursor turbulence
function Particles() {
  const points = useRef<THREE.Points>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  // Pre-allocate reusable Vector3 objects
  const tempVectors = useMemo(() => ({
    cursorWorld: new THREE.Vector3(),
    particlePos: new THREE.Vector3(),
    direction: new THREE.Vector3(),
  }), [])

  const { positions, originalPositions } = useMemo(() => {
    const count = 600
    const positions = new Float32Array(count * 3)
    const originalPositions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 5 + Math.random() * 5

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

    // Rotate based on cursor - REDUCED multipliers
    const rotationSpeedY = 0.02 + Math.abs(smoothX) * 0.01
    const rotationSpeedX = 0.01 + Math.abs(smoothY) * 0.008
    points.current.rotation.y = state.clock.elapsedTime * rotationSpeedY
    points.current.rotation.x = state.clock.elapsedTime * rotationSpeedX

    // Cursor position in 3D space (reuse vector)
    tempVectors.cursorWorld.set(smoothX * 6, smoothY * 4, 0)

    // Update particle positions with turbulence
    const positionAttribute = points.current.geometry.attributes.position
    const posArray = positionAttribute.array as Float32Array

    for (let i = 0; i < posArray.length / 3; i++) {
      const ox = originalPositions[i * 3]
      const oy = originalPositions[i * 3 + 1]
      const oz = originalPositions[i * 3 + 2]

      // Reuse vector instead of creating new one
      tempVectors.particlePos.set(ox, oy, oz)
      const distance = tempVectors.cursorWorld.distanceTo(tempVectors.particlePos)
      const influence = cursorUtils.getInfluence(distance, 6)

      // Displacement direction (reuse vector)
      tempVectors.direction.copy(tempVectors.particlePos).sub(tempVectors.cursorWorld).normalize()

      // Turbulence amount - SIGNIFICANTLY REDUCED from (0.5 + speed * 1.5) to (0.15 + smoothedSpeed * 0.2)
      const turbulence = influence * (0.15 + smoothedSpeed * 0.2)

      // Apply displacement
      posArray[i * 3] = ox + tempVectors.direction.x * turbulence
      posArray[i * 3 + 1] = oy + tempVectors.direction.y * turbulence
      posArray[i * 3 + 2] = oz + tempVectors.direction.z * turbulence
    }

    positionAttribute.needsUpdate = true
  })

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={600}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#0066FF"
        transparent
        opacity={0.7}
        sizeAttenuation
      />
    </points>
  )
}

// Enhanced Camera controller with faster parallax and cursor tracking
function CameraController() {
  const { camera } = useThree()
  const setPosition = useCursorStore((state) => state.setPosition)
  const setTouchDevice = useCursorStore((state) => state.setTouchDevice)
  const targetRef = useRef({ x: 0, y: 0 })

  useEffect(() => {
    // Detect touch device
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    setTouchDevice(isTouch)

    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1
      const normalizedX = (e.clientX / window.innerWidth - 0.5) * 2
      const normalizedY = -(e.clientY / window.innerHeight - 0.5) * 2

      targetRef.current.x = normalizedX
      targetRef.current.y = normalizedY

      // Update store (for other components to use)
      setPosition(normalizedX, normalizedY)
    }

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const touch = e.touches[0]
        const normalizedX = (touch.clientX / window.innerWidth - 0.5) * 2
        const normalizedY = -(touch.clientY / window.innerHeight - 0.5) * 2

        targetRef.current.x = normalizedX
        targetRef.current.y = normalizedY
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

  useFrame(() => {
    // Smoother parallax - REDUCED from 0.08 to 0.04
    const targetX = targetRef.current.x * 1.0
    const targetY = targetRef.current.y * 0.6

    camera.position.x += (targetX - camera.position.x) * 0.04
    camera.position.y += (targetY - camera.position.y) * 0.04
    camera.lookAt(0, 0, 0)
  })

  return null
}

// Cursor-following light
function CursorLight() {
  const lightRef = useRef<THREE.PointLight>(null)
  const { smoothX, smoothY, smoothedSpeed } = useCursorStore()

  useFrame(() => {
    if (!lightRef.current) return

    // Position light to follow cursor in 3D space
    const targetX = smoothX * 4
    const targetY = smoothY * 3

    // Smoother lerp - REDUCED from 0.1 to 0.05
    lightRef.current.position.x += (targetX - lightRef.current.position.x) * 0.05
    lightRef.current.position.y += (targetY - lightRef.current.position.y) * 0.05
    lightRef.current.position.z = 3

    // Intensity based on speed - REDUCED from (0.3 + speed * 2) to (0.2 + smoothedSpeed * 0.3)
    lightRef.current.intensity = 0.2 + smoothedSpeed * 0.3
  })

  return (
    <pointLight
      ref={lightRef}
      position={[0, 0, 3]}
      intensity={0.3}
      color="#0066FF"
      distance={10}
      decay={2}
    />
  )
}

// Main scene
function Scene() {
  return (
    <>
      <CameraController />
      <ambientLight intensity={0.2} />
      <directionalLight position={[5, 5, 5]} intensity={1} color="#ffffff" />
      <directionalLight position={[-5, 5, -5]} intensity={0.5} color="#0066FF" />
      <pointLight position={[0, 0, 0]} intensity={0.5} color="#0066FF" />
      <CursorLight />

      <SoundCore />
      <FloatingAccents />
      <FrequencyBars />
      <Particles />

      <Environment preset="night" />

      <EffectComposer>
        <Bloom
          intensity={0.6}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
        />
        <Vignette darkness={0.5} offset={0.3} />
      </EffectComposer>
    </>
  )
}

export default function HeroCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 50 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
      style={{ background: 'transparent' }}
    >
      <Scene />
    </Canvas>
  )
}
