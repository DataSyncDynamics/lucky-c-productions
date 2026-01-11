'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ListMusic,
  X,
  Music,
} from 'lucide-react'
import { useAudioStore } from '@/stores/audioStore'

// Format seconds to mm:ss
const formatTime = (seconds: number): string => {
  if (isNaN(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function QueuePanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { queue, queueIndex, playTrackFromQueue, removeFromQueue, clearQueue } = useAudioStore()

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-[72px] w-full max-w-sm glass-card border-l border-white/10 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h3 className="font-semibold flex items-center gap-2">
                <ListMusic size={18} />
                Queue ({queue.length})
              </h3>
              <div className="flex items-center gap-2">
                {queue.length > 0 && (
                  <button
                    onClick={clearQueue}
                    className="text-xs text-muted-foreground hover:text-white transition-colors"
                  >
                    Clear all
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Queue List */}
            <div className="flex-1 overflow-y-auto p-2">
              {queue.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <Music size={48} className="mb-4 opacity-50" />
                  <p>Queue is empty</p>
                  <p className="text-sm">Add some beats to get started</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {queue.map((track, index) => (
                    <motion.div
                      key={track.id}
                      layoutId={`queue-${track.id}`}
                      className={`flex items-center gap-3 p-3 rounded-lg transition-colors cursor-pointer group ${
                        index === queueIndex
                          ? 'bg-primary/20 border border-primary/30'
                          : 'hover:bg-white/5'
                      }`}
                      onClick={() => playTrackFromQueue(index)}
                    >
                      {/* Index / Playing indicator */}
                      <div className="w-6 text-center">
                        {index === queueIndex ? (
                          <div className="w-2 h-2 rounded-full bg-primary animate-pulse mx-auto" />
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            {index + 1}
                          </span>
                        )}
                      </div>

                      {/* Track info */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            index === queueIndex ? 'text-primary' : ''
                          }`}
                        >
                          {track.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {track.producer}
                        </p>
                      </div>

                      {/* Duration */}
                      <span className="text-xs text-muted-foreground">
                        {formatTime(track.duration)}
                      </span>

                      {/* Remove button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFromQueue(index)
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/10 rounded transition-all"
                      >
                        <X size={14} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export function GlobalPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressRef = useRef<HTMLDivElement>(null)
  const [showQueue, setShowQueue] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    setAudioRef,
    togglePlay,
    setCurrentTime,
    setDuration,
    setVolume,
    toggleMute,
    nextTrack,
    prevTrack,
    queue,
    queueIndex,
  } = useAudioStore()

  // Set audio ref on mount
  useEffect(() => {
    if (audioRef.current) {
      setAudioRef(audioRef.current)
      audioRef.current.volume = isMuted ? 0 : volume
    }
  }, [setAudioRef, volume, isMuted])

  // Handle time update
  const handleTimeUpdate = () => {
    if (audioRef.current && !isDragging) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }

  // Handle loaded metadata
  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
    }
  }

  // Handle track end
  const handleEnded = () => {
    if (queueIndex < queue.length - 1) {
      nextTrack()
    }
  }

  // Handle progress bar click
  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && duration) {
      const rect = progressRef.current.getBoundingClientRect()
      const percent = (e.clientX - rect.left) / rect.width
      const newTime = percent * duration
      setCurrentTime(newTime)
    }
  }

  const progress = duration ? (currentTime / duration) * 100 : 0

  // Don't render if no track
  if (!currentTrack) return null

  return (
    <>
      {/* Hidden audio element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      {/* Player bar */}
      <motion.div
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 h-[72px] glass-card border-t border-white/10 z-50"
      >
        {/* Progress bar */}
        <div
          ref={progressRef}
          onClick={handleProgressClick}
          className="absolute top-0 left-0 right-0 h-1 bg-white/10 cursor-pointer group"
        >
          <motion.div
            className="h-full bg-primary relative"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg shadow-primary/50" />
          </motion.div>
        </div>

        <div className="h-full flex items-center px-4 gap-4">
          {/* Track info */}
          <div className="flex items-center gap-3 w-64">
            <div className="w-12 h-12 rounded bg-primary/20 flex items-center justify-center shrink-0">
              <Music size={20} className="text-primary" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{currentTrack.title}</p>
              <p className="text-xs text-muted-foreground truncate">
                {currentTrack.producer}
              </p>
            </div>
          </div>

          {/* Playback controls */}
          <div className="flex items-center gap-2 flex-1 justify-center">
            <button
              onClick={prevTrack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <SkipBack size={20} />
            </button>

            <button
              onClick={togglePlay}
              className="p-3 bg-primary rounded-full hover:bg-primary/80 transition-colors"
            >
              {isPlaying ? (
                <Pause size={20} className="text-white" />
              ) : (
                <Play size={20} className="text-white ml-0.5" />
              )}
            </button>

            <button
              onClick={nextTrack}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <SkipForward size={20} />
            </button>
          </div>

          {/* Time display */}
          <div className="text-xs text-muted-foreground w-24 text-center">
            {formatTime(currentTime)} / {formatTime(duration)}
          </div>

          {/* Volume control */}
          <div className="flex items-center gap-2 w-32">
            <button
              onClick={toggleMute}
              className="p-2 hover:bg-white/10 rounded transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX size={18} />
              ) : (
                <Volume2 size={18} />
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {/* Queue button */}
          <button
            onClick={() => setShowQueue(!showQueue)}
            className={`p-2 rounded transition-colors ${
              showQueue ? 'bg-primary/20 text-primary' : 'hover:bg-white/10'
            }`}
          >
            <ListMusic size={20} />
          </button>
        </div>
      </motion.div>

      {/* Queue panel */}
      <QueuePanel isOpen={showQueue} onClose={() => setShowQueue(false)} />
    </>
  )
}
