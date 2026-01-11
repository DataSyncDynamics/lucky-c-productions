'use client'

import { Suspense, useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, Headphones, Sparkles } from 'lucide-react'
import Link from 'next/link'
import dynamic from 'next/dynamic'

// Dynamically import the 3D canvas to avoid SSR issues
const HeroCanvas = dynamic(() => import('./HeroCanvas'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-primary/5" />
  ),
})

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex flex-col">
      {/* 3D Background Canvas */}
      <div className="absolute inset-0 z-0">
        <Suspense fallback={null}>
          <HeroCanvas />
        </Suspense>
      </div>

      {/* Grid overlay */}
      <div className="absolute inset-0 grid-overlay opacity-30 z-[1]" />

      {/* Radial glow */}
      <div className="absolute inset-0 z-[1] pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 pt-24 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* HUD label */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="flex items-center justify-center gap-2 mb-6"
          >
            <span className="hud-label flex items-center gap-2">
              <Sparkles size={12} className="text-primary" />
              Creative Studio
              <Sparkles size={12} className="text-primary" />
            </span>
          </motion.div>

          {/* Main headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight mb-4">
            <span className="chrome-text">Lucky-C</span>
            <br />
            <span className="text-white">Productions</span>
          </h1>

          {/* Tagline with animated gradient */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-6 mb-8"
          >
            <p className="text-2xl sm:text-3xl md:text-4xl font-light tracking-wide">
              <span className="text-primary">Sound.</span>{' '}
              <span className="text-white">Story.</span>{' '}
              <span className="text-primary">Experience.</span>
            </p>
          </motion.div>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10"
          >
            Music production, cinematic audio, and immersive digital experiences
            for artists, filmmakers, and brands.
          </motion.p>

          {/* Dual CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link href="/beats" className="btn-glow flex items-center justify-center gap-2 text-lg px-8 py-4">
              <Headphones size={20} />
              Explore Music
            </Link>
            <Link href="/contact" className="btn-glass flex items-center justify-center gap-2 text-lg px-8 py-4">
              Hire the Studio
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="hud-label text-[10px]">Scroll to explore</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ChevronDown size={20} className="text-primary" />
          </motion.div>
        </motion.div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-20 left-4 lg:left-8 hidden md:flex flex-col gap-2 z-10">
        <div className="w-px h-20 bg-gradient-to-b from-primary/50 to-transparent" />
        <div className="w-2 h-2 bg-primary/50 rotate-45" />
      </div>
      <div className="absolute top-20 right-4 lg:right-8 hidden md:flex flex-col gap-2 items-end z-10">
        <div className="w-px h-20 bg-gradient-to-b from-primary/50 to-transparent" />
        <div className="w-2 h-2 bg-primary/50 rotate-45" />
      </div>
    </section>
  )
}

export default HeroSection
