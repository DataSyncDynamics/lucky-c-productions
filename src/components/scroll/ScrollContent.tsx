'use client'

import { useRef, useEffect, useState } from 'react'
import { useScroll } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import Link from 'next/link'
import { SCROLL_SECTIONS } from '@/hooks/useScrollAnimation'

// Content section wrapper with fade effects
function Section({
  children,
  className = '',
  style = {},
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}) {
  return (
    <div
      className={`absolute w-screen ${className}`}
      style={style}
    >
      {children}
    </div>
  )
}

// Glassmorphism card component
function GlassCard({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`
        backdrop-blur-xl bg-white/5 border border-white/10
        rounded-2xl p-8 shadow-[0_0_30px_rgba(0,102,255,0.1)]
        ${className}
      `}
    >
      {children}
    </div>
  )
}

// Service card for each pillar
function ServiceCard({
  title,
  description,
  icon,
  features,
  cta,
  href,
}: {
  title: string
  description: string
  icon: React.ReactNode
  features: string[]
  cta: string
  href: string
}) {
  return (
    <GlassCard className="max-w-md">
      <div className="flex items-center gap-4 mb-4">
        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
          {icon}
        </div>
        <h3 className="text-2xl font-bold text-white">{title}</h3>
      </div>
      <p className="text-muted-foreground mb-6">{description}</p>
      <ul className="space-y-2 mb-6">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href={href}
        className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors"
      >
        {cta}
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </Link>
    </GlassCard>
  )
}

// Hook to track scroll offset for HTML content
function useScrollOffset() {
  const scroll = useScroll()
  const [offset, setOffset] = useState(0)

  useFrame(() => {
    setOffset(scroll.offset)
  })

  return offset
}

// Main scroll content component
export default function ScrollContent() {
  const scrollOffset = useScrollOffset()

  // Calculate opacity for each section
  const heroOpacity = scrollOffset < 0.1 ? 1 : Math.max(0, 1 - (scrollOffset - 0.1) / 0.05)
  const transitionOpacity = scrollOffset > 0.12 && scrollOffset < 0.25
    ? Math.min(1, (scrollOffset - 0.12) / 0.03)
    : scrollOffset >= 0.25 ? Math.max(0, 1 - (scrollOffset - 0.25) / 0.02) : 0

  const beatsOpacity = scrollOffset > 0.22 && scrollOffset < 0.38
    ? Math.min(1, (scrollOffset - 0.22) / 0.03)
    : scrollOffset >= 0.38 ? Math.max(0, 1 - (scrollOffset - 0.38) / 0.02) : 0

  const artistsOpacity = scrollOffset > 0.38 && scrollOffset < 0.53
    ? Math.min(1, (scrollOffset - 0.38) / 0.03)
    : scrollOffset >= 0.53 ? Math.max(0, 1 - (scrollOffset - 0.53) / 0.02) : 0

  const filmOpacity = scrollOffset > 0.53 && scrollOffset < 0.68
    ? Math.min(1, (scrollOffset - 0.53) / 0.03)
    : scrollOffset >= 0.68 ? Math.max(0, 1 - (scrollOffset - 0.68) / 0.02) : 0

  const audioOpacity = scrollOffset > 0.68 && scrollOffset < 0.83
    ? Math.min(1, (scrollOffset - 0.68) / 0.03)
    : scrollOffset >= 0.83 ? Math.max(0, 1 - (scrollOffset - 0.83) / 0.02) : 0

  const ctaOpacity = scrollOffset > 0.85 ? Math.min(1, (scrollOffset - 0.85) / 0.05) : 0

  return (
    <div className="w-screen">
      {/* Hero Section */}
      <Section
        style={{
          top: '0vh',
          opacity: heroOpacity,
          pointerEvents: heroOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex flex-col items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-4 text-white">
              Lucky-C
              <span className="text-primary">.</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-2">
              Productions
            </p>
            <p className="text-lg text-muted-foreground/80 mb-8">
              Sound. Story. Experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/beats"
                className="px-8 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary/90 transition-colors"
              >
                Explore Music
              </Link>
              <Link
                href="/contact"
                className="px-8 py-3 border border-white/20 text-white rounded-full font-medium hover:bg-white/5 transition-colors"
              >
                Hire the Studio
              </Link>
            </div>
          </div>
          <div className="absolute bottom-20 animate-bounce">
            <p className="text-sm text-muted-foreground mb-2">Scroll to explore</p>
            <svg className="w-6 h-6 mx-auto text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </div>
        </div>
      </Section>

      {/* Transition - What We Create */}
      <Section
        style={{
          top: '100vh',
          opacity: transitionOpacity,
          pointerEvents: transitionOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex items-center justify-center px-4">
          <div className="text-center">
            <p className="text-primary text-sm uppercase tracking-widest mb-4">Discover</p>
            <h2 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-4">
              What We Create
            </h2>
            <p className="text-xl text-muted-foreground max-w-xl mx-auto">
              From beats to soundtracks, we craft sonic experiences that move people.
            </p>
          </div>
        </div>
      </Section>

      {/* Beats & Music Section */}
      <Section
        style={{
          top: '200vh',
          opacity: beatsOpacity,
          pointerEvents: beatsOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex items-center px-4 md:px-20">
          <div className="ml-auto">
            <ServiceCard
              title="Beats & Music"
              description="Original productions across hip-hop, R&B, electronic, and more. Each beat crafted with intention."
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              }
              features={[
                'Exclusive & lease licensing options',
                'Stems & trackouts available',
                'Custom beat creation',
                'Quick turnaround delivery',
              ]}
              cta="Browse the Beat Vault"
              href="/beats"
            />
          </div>
        </div>
      </Section>

      {/* Artists & Producers Section */}
      <Section
        style={{
          top: '300vh',
          opacity: artistsOpacity,
          pointerEvents: artistsOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex items-center px-4 md:px-20">
          <div>
            <ServiceCard
              title="Artists & Producers"
              description="Collaborate with our roster of talented producers and artists. Find your creative match."
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
              features={[
                'Diverse production styles',
                'Collaboration opportunities',
                'Featured artist spotlights',
                'Direct artist connections',
              ]}
              cta="Meet the Team"
              href="/artists"
            />
          </div>
        </div>
      </Section>

      {/* Film & Media Section */}
      <Section
        style={{
          top: '400vh',
          opacity: filmOpacity,
          pointerEvents: filmOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex items-center px-4 md:px-20">
          <div className="ml-auto">
            <ServiceCard
              title="Film & Media"
              description="Cinematic scores and sound design for visual storytelling. Bring your visuals to life."
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                </svg>
              }
              features={[
                'Original film scores',
                'Sound design & Foley',
                'Trailer music',
                'Podcast & video production',
              ]}
              cta="View Portfolio"
              href="/services"
            />
          </div>
        </div>
      </Section>

      {/* Audio Services Section */}
      <Section
        style={{
          top: '500vh',
          opacity: audioOpacity,
          pointerEvents: audioOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="h-screen flex items-center px-4 md:px-20">
          <div>
            <ServiceCard
              title="Audio Services"
              description="Professional mixing, mastering, and audio restoration. Make your sound shine."
              icon={
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
              }
              features={[
                'Professional mixing',
                'Mastering for all platforms',
                'Audio restoration',
                'Vocal tuning & editing',
              ]}
              cta="Get a Quote"
              href="/services"
            />
          </div>
        </div>
      </Section>

      {/* CTA Section */}
      <Section
        style={{
          top: '550vh',
          opacity: ctaOpacity,
          pointerEvents: ctaOpacity > 0.5 ? 'auto' : 'none',
        }}
      >
        <div className="min-h-screen flex flex-col items-center justify-center px-4">
          <div className="text-center max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Create Something Amazing?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Let&apos;s bring your vision to life. Start a project with Lucky-C Productions today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="px-10 py-4 bg-primary text-white rounded-full font-medium text-lg hover:bg-primary/90 transition-colors shadow-[0_0_30px_rgba(0,102,255,0.3)]"
              >
                Start a Project
              </Link>
              <Link
                href="/beats"
                className="px-10 py-4 border border-white/20 text-white rounded-full font-medium text-lg hover:bg-white/5 transition-colors"
              >
                Browse Beats
              </Link>
            </div>
          </div>

          {/* Footer info */}
          <div className="absolute bottom-10 text-center">
            <p className="text-muted-foreground text-sm">
              &copy; {new Date().getFullYear()} Lucky-C Productions. All rights reserved.
            </p>
          </div>
        </div>
      </Section>
    </div>
  )
}
