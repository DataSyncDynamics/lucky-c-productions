import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Beat } from '@/types/beat'

interface AudioState {
  // Current playback
  currentTrack: Beat | null
  isPlaying: boolean
  currentTime: number
  duration: number

  // Volume
  volume: number
  isMuted: boolean

  // Queue
  queue: Beat[]
  queueIndex: number

  // Audio element reference
  audioRef: HTMLAudioElement | null

  // Actions
  setAudioRef: (ref: HTMLAudioElement | null) => void
  setTrack: (track: Beat) => void
  play: () => void
  pause: () => void
  togglePlay: () => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  addToQueue: (track: Beat) => void
  removeFromQueue: (index: number) => void
  clearQueue: () => void
  nextTrack: () => void
  prevTrack: () => void
  playTrackFromQueue: (index: number) => void
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      // Initial state
      currentTrack: null,
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 0.8,
      isMuted: false,
      queue: [],
      queueIndex: -1,
      audioRef: null,

      // Set audio element reference
      setAudioRef: (ref) => set({ audioRef: ref }),

      // Set current track
      setTrack: (track) => {
        const { queue, audioRef } = get()
        const existingIndex = queue.findIndex((t) => t.id === track.id)

        if (existingIndex >= 0) {
          // Track already in queue, just update index
          set({ currentTrack: track, queueIndex: existingIndex, currentTime: 0 })
        } else {
          // Add to queue and set as current
          set({
            currentTrack: track,
            queue: [...queue, track],
            queueIndex: queue.length,
            currentTime: 0,
          })
        }

        // Load and play the audio
        if (audioRef) {
          audioRef.src = track.audioUrl
          audioRef.load()
          audioRef.play().catch(console.error)
          set({ isPlaying: true })
        }
      },

      // Play
      play: () => {
        const { audioRef } = get()
        if (audioRef) {
          audioRef.play().catch(console.error)
          set({ isPlaying: true })
        }
      },

      // Pause
      pause: () => {
        const { audioRef } = get()
        if (audioRef) {
          audioRef.pause()
          set({ isPlaying: false })
        }
      },

      // Toggle play/pause
      togglePlay: () => {
        const { isPlaying, play, pause } = get()
        if (isPlaying) {
          pause()
        } else {
          play()
        }
      },

      // Set current time (for seeking)
      setCurrentTime: (time) => {
        const { audioRef } = get()
        if (audioRef) {
          audioRef.currentTime = time
        }
        set({ currentTime: time })
      },

      // Set duration
      setDuration: (duration) => set({ duration }),

      // Set volume
      setVolume: (volume) => {
        const { audioRef } = get()
        const clampedVolume = Math.max(0, Math.min(1, volume))
        if (audioRef) {
          audioRef.volume = clampedVolume
        }
        set({ volume: clampedVolume, isMuted: clampedVolume === 0 })
      },

      // Toggle mute
      toggleMute: () => {
        const { audioRef, isMuted, volume } = get()
        if (audioRef) {
          audioRef.volume = isMuted ? volume : 0
        }
        set({ isMuted: !isMuted })
      },

      // Add track to queue
      addToQueue: (track) => {
        const { queue } = get()
        if (!queue.find((t) => t.id === track.id)) {
          set({ queue: [...queue, track] })
        }
      },

      // Remove track from queue
      removeFromQueue: (index) => {
        const { queue, queueIndex } = get()
        const newQueue = queue.filter((_, i) => i !== index)
        let newIndex = queueIndex

        if (index < queueIndex) {
          newIndex = queueIndex - 1
        } else if (index === queueIndex) {
          newIndex = Math.min(queueIndex, newQueue.length - 1)
        }

        set({ queue: newQueue, queueIndex: newIndex })
      },

      // Clear queue
      clearQueue: () => set({ queue: [], queueIndex: -1 }),

      // Next track
      nextTrack: () => {
        const { queue, queueIndex, audioRef } = get()
        if (queueIndex < queue.length - 1) {
          const nextIndex = queueIndex + 1
          const nextTrack = queue[nextIndex]

          set({ currentTrack: nextTrack, queueIndex: nextIndex, currentTime: 0 })

          if (audioRef) {
            audioRef.src = nextTrack.audioUrl
            audioRef.load()
            audioRef.play().catch(console.error)
            set({ isPlaying: true })
          }
        }
      },

      // Previous track
      prevTrack: () => {
        const { queue, queueIndex, audioRef, currentTime } = get()

        // If more than 3 seconds in, restart current track
        if (currentTime > 3) {
          if (audioRef) {
            audioRef.currentTime = 0
          }
          set({ currentTime: 0 })
          return
        }

        // Otherwise, go to previous track
        if (queueIndex > 0) {
          const prevIndex = queueIndex - 1
          const prevTrack = queue[prevIndex]

          set({ currentTrack: prevTrack, queueIndex: prevIndex, currentTime: 0 })

          if (audioRef) {
            audioRef.src = prevTrack.audioUrl
            audioRef.load()
            audioRef.play().catch(console.error)
            set({ isPlaying: true })
          }
        }
      },

      // Play specific track from queue
      playTrackFromQueue: (index) => {
        const { queue, audioRef } = get()
        if (index >= 0 && index < queue.length) {
          const track = queue[index]

          set({ currentTrack: track, queueIndex: index, currentTime: 0 })

          if (audioRef) {
            audioRef.src = track.audioUrl
            audioRef.load()
            audioRef.play().catch(console.error)
            set({ isPlaying: true })
          }
        }
      },
    }),
    {
      name: 'lucky-c-audio',
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
      }),
    }
  )
)
