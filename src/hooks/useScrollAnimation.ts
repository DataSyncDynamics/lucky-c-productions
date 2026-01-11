/**
 * Scroll Animation Utilities
 * Helper functions for creating scroll-linked animations
 */

/**
 * Calculate visibility/opacity based on scroll position within a range
 * Returns 0-1 value that can be used for opacity, scale, etc.
 *
 * @param scrollOffset - Current scroll position (0-1)
 * @param start - When to start showing (0-1)
 * @param end - When to start hiding (0-1)
 * @param fadeIn - Duration of fade in transition (0-1)
 * @param fadeOut - Duration of fade out transition (0-1)
 */
export function getScrollRange(
  scrollOffset: number,
  start: number,
  end: number,
  fadeIn = 0.05,
  fadeOut = 0.05
): number {
  // Before fade in starts
  if (scrollOffset < start - fadeIn) return 0
  // During fade in
  if (scrollOffset < start) return (scrollOffset - (start - fadeIn)) / fadeIn
  // Fully visible
  if (scrollOffset < end) return 1
  // During fade out
  if (scrollOffset < end + fadeOut) return 1 - (scrollOffset - end) / fadeOut
  // After fade out
  return 0
}

/**
 * Linearly interpolate a value based on scroll position
 *
 * @param scrollOffset - Current scroll position (0-1)
 * @param start - Scroll position to start interpolation
 * @param end - Scroll position to end interpolation
 * @param fromValue - Starting value
 * @param toValue - Ending value
 */
export function getScrollLerp(
  scrollOffset: number,
  start: number,
  end: number,
  fromValue: number,
  toValue: number
): number {
  if (scrollOffset <= start) return fromValue
  if (scrollOffset >= end) return toValue
  const t = (scrollOffset - start) / (end - start)
  return fromValue + (toValue - fromValue) * t
}

/**
 * Clamp a scroll value between min and max
 */
export function clampScroll(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Ease out cubic for smoother animations
 */
export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Ease in out cubic for symmetric animations
 */
export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Get a progress value for a specific scroll section
 * Returns 0 before section, 0-1 during section, 1 after section
 */
export function getSectionProgress(
  scrollOffset: number,
  sectionStart: number,
  sectionEnd: number
): number {
  if (scrollOffset <= sectionStart) return 0
  if (scrollOffset >= sectionEnd) return 1
  return (scrollOffset - sectionStart) / (sectionEnd - sectionStart)
}

/**
 * Check if scroll is within a specific section
 */
export function isInSection(
  scrollOffset: number,
  sectionStart: number,
  sectionEnd: number
): boolean {
  return scrollOffset >= sectionStart && scrollOffset <= sectionEnd
}

// Section timing constants for the scroll experience
export const SCROLL_SECTIONS = {
  HERO: { start: 0, end: 0.15 },
  TRANSITION: { start: 0.15, end: 0.25 },
  BEATS: { start: 0.25, end: 0.40 },
  ARTISTS: { start: 0.40, end: 0.55 },
  FILM: { start: 0.55, end: 0.70 },
  AUDIO_SERVICES: { start: 0.70, end: 0.85 },
  CTA: { start: 0.85, end: 1.0 },
} as const

export type SectionName = keyof typeof SCROLL_SECTIONS
