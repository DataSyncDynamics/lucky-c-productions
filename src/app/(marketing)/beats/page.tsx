'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Music, Disc3 } from 'lucide-react'
import { BeatCard, BeatFilters } from '@/components/audio'
import { useFilterStore } from '@/stores/filterStore'
import { mockBeats } from '@/data/mockBeats'

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.05,
    },
  },
}

export default function BeatsPage() {
  const { genre, bpmRange, key, mood, search } = useFilterStore()

  // Filter beats based on current filters
  const filteredBeats = useMemo(() => {
    return mockBeats.filter((beat) => {
      // Genre filter
      if (genre && beat.genre !== genre) return false

      // BPM range filter
      if (beat.bpm < bpmRange[0] || beat.bpm > bpmRange[1]) return false

      // Key filter
      if (key && beat.key !== key) return false

      // Mood filter
      if (mood && !beat.mood.includes(mood)) return false

      // Search filter
      if (search) {
        const searchLower = search.toLowerCase()
        const matchesTitle = beat.title.toLowerCase().includes(searchLower)
        const matchesProducer = beat.producer.toLowerCase().includes(searchLower)
        const matchesTags = beat.tags.some((tag) =>
          tag.toLowerCase().includes(searchLower)
        )
        if (!matchesTitle && !matchesProducer && !matchesTags) return false
      }

      return true
    })
  }, [genre, bpmRange, key, mood, search])

  return (
    <>
      {/* Hero Section */}
      <section className="relative pt-32 pb-16 lg:pt-40 lg:pb-24 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
        </div>
        <div className="absolute inset-0 grid-overlay opacity-20" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-6">
              <Disc3 size={16} className="animate-spin-slow" />
              <span>Premium Beat Collection</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              The <span className="gradient-text">Beat Vault</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Explore our curated collection of premium beats. From hard-hitting trap
              to smooth R&B, find the perfect sound for your next project.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex justify-center gap-8 sm:gap-16 mt-12"
          >
            {[
              { label: 'Premium Beats', value: mockBeats.length },
              { label: 'Total Plays', value: '500K+' },
              { label: 'Happy Artists', value: '2.5K+' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Beats Grid Section */}
      <section className="relative py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mb-8"
          >
            <BeatFilters />
          </motion.div>

          {/* Results count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">
              Showing{' '}
              <span className="text-white font-medium">{filteredBeats.length}</span>{' '}
              {filteredBeats.length === 1 ? 'beat' : 'beats'}
            </p>

            {/* Sort dropdown - placeholder */}
            <select className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50">
              <option value="newest">Newest First</option>
              <option value="popular">Most Popular</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          {/* Beat Grid */}
          {filteredBeats.length > 0 ? (
            <motion.div
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredBeats.map((beat) => (
                <motion.div key={beat.id} variants={fadeInUp}>
                  <BeatCard beat={beat} />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-24"
            >
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6">
                <Music size={36} className="text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No beats found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your filters or search terms to find what you&apos;re
                looking for.
              </p>
            </motion.div>
          )}
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[150px]" />
        </div>

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="hud-label mb-4 block">Need Something Custom?</span>
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              Let&apos;s create your{' '}
              <span className="text-primary">signature sound</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Our team specializes in custom beat production tailored to your unique
              style and vision.
            </p>
            <a
              href="/contact"
              className="btn-glow inline-flex items-center gap-2"
            >
              Request Custom Beat
            </a>
          </motion.div>
        </div>
      </section>

      {/* Add padding for the global player */}
      <div className="h-20" />
    </>
  )
}
