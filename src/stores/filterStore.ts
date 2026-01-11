import { create } from 'zustand'
import type { Genre, Mood, MusicalKey, BeatFilters } from '@/types/beat'

interface FilterState extends BeatFilters {
  // Actions
  setGenre: (genre: Genre | null) => void
  setBpmRange: (range: [number, number]) => void
  setKey: (key: MusicalKey | null) => void
  setMood: (mood: Mood | null) => void
  setSearch: (search: string) => void
  resetFilters: () => void
}

const initialState: BeatFilters = {
  genre: null,
  bpmRange: [60, 180],
  key: null,
  mood: null,
  search: '',
}

export const useFilterStore = create<FilterState>()((set) => ({
  ...initialState,

  setGenre: (genre) => set({ genre }),
  setBpmRange: (bpmRange) => set({ bpmRange }),
  setKey: (key) => set({ key }),
  setMood: (mood) => set({ mood }),
  setSearch: (search) => set({ search }),
  resetFilters: () => set(initialState),
}))
