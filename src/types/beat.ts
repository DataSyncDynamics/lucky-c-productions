export interface LicenseTier {
  name: 'Basic' | 'Premium' | 'Exclusive'
  price: number
  features: string[]
}

export interface Beat {
  id: string
  title: string
  producer: string
  bpm: number
  key: string
  genre: string
  mood: string[]
  duration: number // in seconds
  coverUrl?: string
  audioUrl: string
  waveformData?: number[] // Pre-computed waveform peaks
  licenseTiers: LicenseTier[]
  tags: string[]
  plays: number
  createdAt: string
}

export type Genre =
  | 'Hip Hop'
  | 'Trap'
  | 'R&B'
  | 'Pop'
  | 'Electronic'
  | 'Lo-Fi'
  | 'Drill'
  | 'Soul'

export type Mood =
  | 'Dark'
  | 'Energetic'
  | 'Chill'
  | 'Emotional'
  | 'Aggressive'
  | 'Uplifting'
  | 'Smooth'
  | 'Cinematic'

export type MusicalKey =
  | 'C Major' | 'C Minor'
  | 'D Major' | 'D Minor'
  | 'E Major' | 'E Minor'
  | 'F Major' | 'F Minor'
  | 'G Major' | 'G Minor'
  | 'A Major' | 'A Minor'
  | 'B Major' | 'B Minor'

export interface BeatFilters {
  genre: Genre | null
  bpmRange: [number, number]
  key: MusicalKey | null
  mood: Mood | null
  search: string
}
