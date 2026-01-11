'use client'

import dynamic from 'next/dynamic'

// Dynamically import ScrollExperience to avoid SSR issues with Three.js
const ScrollExperience = dynamic(
  () => import('@/components/scroll/ScrollExperience'),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-muted-foreground text-sm">Loading experience...</span>
        </div>
      </div>
    ),
  }
)

export default function HomePage() {
  return <ScrollExperience />
}
