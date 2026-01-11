'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { useFilterStore } from '@/stores/filterStore'
import { genres, moods, musicalKeys } from '@/data/mockBeats'
import type { Genre, Mood, MusicalKey } from '@/types/beat'

interface FilterDropdownProps {
  label: string
  value: string | null
  options: readonly string[]
  onChange: (value: string | null) => void
}

function FilterDropdown({ label, value, options, onChange }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
          value
            ? 'bg-primary/20 border-primary/30 text-primary'
            : 'bg-white/5 border-white/10 hover:border-white/20'
        }`}
      >
        <span className="text-sm">{value || label}</span>
        <ChevronDown
          size={14}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-48 py-2 rounded-lg glass-card border border-white/10 z-50 max-h-64 overflow-y-auto"
            >
              {/* Clear option */}
              {value && (
                <button
                  onClick={() => {
                    onChange(null)
                    setIsOpen(false)
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-muted-foreground hover:bg-white/5 transition-colors"
                >
                  Clear filter
                </button>
              )}

              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => {
                    onChange(option)
                    setIsOpen(false)
                  }}
                  className={`w-full px-4 py-2 text-left text-sm transition-colors ${
                    value === option
                      ? 'text-primary bg-primary/10'
                      : 'hover:bg-white/5'
                  }`}
                >
                  {option}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

interface BpmSliderProps {
  value: [number, number]
  onChange: (value: [number, number]) => void
}

function BpmSlider({ value, onChange }: BpmSliderProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [localValue, setLocalValue] = useState(value)

  const handleMinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const min = parseInt(e.target.value)
    const newValue: [number, number] = [min, Math.max(min, localValue[1])]
    setLocalValue(newValue)
  }

  const handleMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const max = parseInt(e.target.value)
    const newValue: [number, number] = [Math.min(localValue[0], max), max]
    setLocalValue(newValue)
  }

  const handleApply = () => {
    onChange(localValue)
    setIsOpen(false)
  }

  const isDefault = value[0] === 60 && value[1] === 180

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
          !isDefault
            ? 'bg-primary/20 border-primary/30 text-primary'
            : 'bg-white/5 border-white/10 hover:border-white/20'
        }`}
      >
        <span className="text-sm">
          {isDefault ? 'BPM' : `${value[0]}-${value[1]} BPM`}
        </span>
        <ChevronDown
          size={14}
          className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-64 p-4 rounded-lg glass-card border border-white/10 z-50"
            >
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Min BPM: {localValue[0]}
                  </label>
                  <input
                    type="range"
                    min="60"
                    max="180"
                    value={localValue[0]}
                    onChange={handleMinChange}
                    className="w-full accent-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-2 block">
                    Max BPM: {localValue[1]}
                  </label>
                  <input
                    type="range"
                    min="60"
                    max="180"
                    value={localValue[1]}
                    onChange={handleMaxChange}
                    className="w-full accent-primary"
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setLocalValue([60, 180])
                      onChange([60, 180])
                      setIsOpen(false)
                    }}
                    className="flex-1 py-2 text-sm rounded bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={handleApply}
                    className="flex-1 py-2 text-sm rounded bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export function BeatFilters() {
  const {
    genre,
    bpmRange,
    key,
    mood,
    search,
    setGenre,
    setBpmRange,
    setKey,
    setMood,
    setSearch,
    resetFilters,
  } = useFilterStore()

  const hasActiveFilters = genre || mood || key || search || bpmRange[0] !== 60 || bpmRange[1] !== 180

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="text"
          placeholder="Search beats by title, producer, or tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-12 pr-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-muted-foreground"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-muted-foreground mr-2">
          <SlidersHorizontal size={16} />
          <span className="text-sm font-medium">Filters</span>
        </div>

        <FilterDropdown
          label="Genre"
          value={genre}
          options={genres}
          onChange={(v) => setGenre(v as Genre | null)}
        />

        <BpmSlider value={bpmRange} onChange={setBpmRange} />

        <FilterDropdown
          label="Key"
          value={key}
          options={musicalKeys}
          onChange={(v) => setKey(v as MusicalKey | null)}
        />

        <FilterDropdown
          label="Mood"
          value={mood}
          options={moods}
          onChange={(v) => setMood(v as Mood | null)}
        />

        {hasActiveFilters && (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={resetFilters}
            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-white hover:bg-white/5 transition-all"
          >
            <X size={14} />
            Clear all
          </motion.button>
        )}
      </div>
    </div>
  )
}
