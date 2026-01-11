/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
'use client'

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { ScrollControls, Scroll, Environment } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import ScrollScene from './ScrollScene'
import ScrollContent from './ScrollContent'

// Loading fallback
function LoadingFallback() {
  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="text-muted-foreground text-sm">Loading experience...</span>
      </div>
    </div>
  )
}

export default function ScrollExperience() {
  return (
    <div className="fixed inset-0 w-full h-full">
      <Suspense fallback={<LoadingFallback />}>
        <Canvas
          camera={{ position: [0, 0, 8], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
          style={{ background: '#080808' }}
        >
          {/* ScrollControls creates a virtual scroll container */}
          {/* pages = total scroll length in viewport heights */}
          <ScrollControls pages={6} damping={0.25}>
            {/* 3D Scene - responds to scroll */}
            <ScrollScene />

            {/* HTML Content - positioned in scroll space */}
            <Scroll html>
              <ScrollContent />
            </Scroll>
          </ScrollControls>

          {/* Global lighting */}
          <ambientLight intensity={0.15} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
          <directionalLight position={[-5, 5, -5]} intensity={0.4} color="#0066FF" />

          {/* Environment for reflections */}
          <Environment preset="night" />

          {/* Post-processing effects */}
          <EffectComposer>
            <Bloom
              intensity={0.5}
              luminanceThreshold={0.2}
              luminanceSmoothing={0.9}
            />
            <Vignette darkness={0.4} offset={0.3} />
          </EffectComposer>
        </Canvas>
      </Suspense>

      {/* Grid overlay (fixed, doesn't scroll) */}
      <div className="fixed inset-0 grid-overlay opacity-20 pointer-events-none z-10" />

      {/* Scroll progress indicator */}
      <ScrollProgressIndicator />
    </div>
  )
}

// Scroll progress indicator component
function ScrollProgressIndicator() {
  return (
    <div className="fixed right-4 top-1/2 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-2">
      {['Hero', 'What We Create', 'Beats', 'Artists', 'Film', 'Services', 'Connect'].map((label, i) => (
        <div key={label} className="group flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {label}
          </span>
          <div className="w-1 h-6 bg-white/10 rounded-full overflow-hidden">
            <div
              className="w-full bg-primary rounded-full transition-all"
              style={{ height: '0%' }}
              id={`progress-${i}`}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
