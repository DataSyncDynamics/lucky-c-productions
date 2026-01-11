'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, Plus, Music, ShoppingCart } from 'lucide-react'
import { useAudioStore } from '@/stores/audioStore'
import type { Beat } from '@/types/beat'

interface BeatCardProps {
  beat: Beat
}

// Format seconds to mm:ss
const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Format number with K suffix
const formatPlays = (plays: number): string => {
  if (plays >= 1000) {
    return `${(plays / 1000).toFixed(1)}K`
  }
  return plays.toString()
}

export function BeatCard({ beat }: BeatCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { currentTrack, isPlaying, setTrack, togglePlay, addToQueue } = useAudioStore()

  const isCurrentTrack = currentTrack?.id === beat.id
  const isCurrentlyPlaying = isCurrentTrack && isPlaying

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isCurrentTrack) {
      togglePlay()
    } else {
      setTrack(beat)
    }
  }

  const handleAddToQueue = (e: React.MouseEvent) => {
    e.stopPropagation()
    addToQueue(beat)
  }

  // Get the lowest license price
  const lowestPrice = Math.min(...beat.licenseTiers.map((t) => t.price))

  return (
    <motion.div
      className="glass-card glow-hover overflow-hidden group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      {/* Cover Art */}
      <div className="aspect-square bg-gradient-to-br from-primary/20 to-primary/5 relative overflow-hidden">
        {/* Gradient background with music icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
              isCurrentlyPlaying
                ? 'bg-primary/30 scale-110'
                : 'bg-primary/20 group-hover:bg-primary/30 group-hover:scale-110'
            }`}
          >
            <Music size={36} className="text-primary" />
          </div>
        </div>

        {/* Waveform visualization */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-card to-transparent flex items-end p-4">
          <div className="w-full h-12 flex items-end gap-[2px]">
            {(beat.waveformData || Array.from({ length: 50 }, () => Math.random())).slice(0, 50).map((value, i) => (
              <motion.div
                key={i}
                className={`flex-1 rounded-t transition-colors ${
                  isCurrentlyPlaying ? 'bg-primary' : 'bg-primary/40'
                }`}
                style={{
                  height: `${value * 100}%`,
                }}
                animate={
                  isCurrentlyPlaying
                    ? {
                        scaleY: [1, 0.5 + Math.random() * 0.5, 1],
                      }
                    : {}
                }
                transition={{
                  duration: 0.5,
                  repeat: isCurrentlyPlaying ? Infinity : 0,
                  delay: i * 0.02,
                }}
              />
            ))}
          </div>
        </div>

        {/* Play button overlay */}
        <motion.div
          className="absolute inset-0 bg-black/40 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered || isCurrentlyPlaying ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.button
            onClick={handlePlayClick}
            className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 hover:scale-110 transition-transform"
            whileTap={{ scale: 0.95 }}
          >
            {isCurrentlyPlaying ? (
              <Pause size={28} className="text-white" />
            ) : (
              <Play size={28} className="text-white ml-1" />
            )}
          </motion.button>
        </motion.div>

        {/* License tier badge */}
        <div className="absolute top-3 right-3">
          <span
            className={`px-2 py-1 rounded text-xs font-medium ${
              beat.licenseTiers.some((t) => t.name === 'Exclusive')
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-primary/20 text-primary border border-primary/30'
            }`}
          >
            {beat.licenseTiers.some((t) => t.name === 'Exclusive') ? 'Exclusive Available' : 'Premium'}
          </span>
        </div>

        {/* Duration badge */}
        <div className="absolute top-3 left-3">
          <span className="px-2 py-1 rounded text-xs font-medium bg-black/50 text-white backdrop-blur-sm">
            {formatDuration(beat.duration)}
          </span>
        </div>
      </div>

      {/* Track Info */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <h3
              className={`font-semibold truncate transition-colors ${
                isCurrentTrack ? 'text-primary' : 'group-hover:text-primary'
              }`}
            >
              {beat.title}
            </h3>
            <p className="text-sm text-muted-foreground truncate">{beat.producer}</p>
          </div>
          <div className="text-right ml-2">
            <span className="text-primary font-semibold">${lowestPrice}</span>
            <p className="text-xs text-muted-foreground">{formatPlays(beat.plays)} plays</p>
          </div>
        </div>

        {/* Tags */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <span className="px-2 py-1 rounded bg-white/5">{beat.bpm} BPM</span>
          <span className="px-2 py-1 rounded bg-white/5">{beat.key}</span>
          <span className="px-2 py-1 rounded bg-white/5">{beat.genre}</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleAddToQueue}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded bg-white/5 hover:bg-white/10 text-sm transition-colors"
            whileTap={{ scale: 0.98 }}
          >
            <Plus size={16} />
            <span>Queue</span>
          </motion.button>
          <motion.button
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded bg-primary/20 hover:bg-primary/30 text-primary text-sm transition-colors"
            whileTap={{ scale: 0.98 }}
          >
            <ShoppingCart size={16} />
            <span>License</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
