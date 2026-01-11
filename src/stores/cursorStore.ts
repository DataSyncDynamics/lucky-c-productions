import { create } from 'zustand'

interface CursorState {
  // Normalized position (-1 to 1)
  x: number
  y: number

  // Smoothed position (for buttery animations)
  smoothX: number
  smoothY: number

  // Previous position for velocity calculation
  prevX: number
  prevY: number

  // Velocity (change per frame)
  velocityX: number
  velocityY: number

  // Computed values
  speed: number // Magnitude of velocity (raw)
  smoothedSpeed: number // EMA smoothed speed (use this for effects)
  isMoving: boolean

  // 3D world position (for raycasting)
  worldX: number
  worldY: number

  // Device detection
  isTouchDevice: boolean

  // Actions
  setPosition: (x: number, y: number) => void
  setTouchDevice: (isTouch: boolean) => void
}

export const useCursorStore = create<CursorState>()((set, get) => ({
  // Initial state
  x: 0,
  y: 0,
  smoothX: 0,
  smoothY: 0,
  prevX: 0,
  prevY: 0,
  velocityX: 0,
  velocityY: 0,
  speed: 0,
  smoothedSpeed: 0,
  isMoving: false,
  worldX: 0,
  worldY: 0,
  isTouchDevice: false,

  setPosition: (x: number, y: number) => {
    const state = get()
    const velocityX = x - state.x
    const velocityY = y - state.y
    const speed = Math.sqrt(velocityX * velocityX + velocityY * velocityY)

    // Exponential moving average for smoothed values
    // Higher factor = more smoothing (slower response)
    const speedSmoothing = 0.85 // 85% previous, 15% new
    const positionSmoothing = 0.92 // 92% previous, 8% new

    const smoothedSpeed = state.smoothedSpeed * speedSmoothing + speed * (1 - speedSmoothing)
    const smoothX = state.smoothX * positionSmoothing + x * (1 - positionSmoothing)
    const smoothY = state.smoothY * positionSmoothing + y * (1 - positionSmoothing)

    set({
      prevX: state.x,
      prevY: state.y,
      x,
      y,
      smoothX,
      smoothY,
      velocityX,
      velocityY,
      speed,
      smoothedSpeed,
      isMoving: speed > 0.001,
      // Convert to 3D world coordinates (approximate)
      worldX: x * 5, // Scale factor for 3D space
      worldY: y * 3,
    })
  },

  setTouchDevice: (isTouch: boolean) => set({ isTouchDevice: isTouch }),
}))

// Utility functions for cursor calculations
export const cursorUtils = {
  // Calculate distance from cursor to a point in normalized space
  distanceToNormalized: (cursorX: number, cursorY: number, pointX: number, pointY: number): number => {
    const dx = cursorX - pointX
    const dy = cursorY - pointY
    return Math.sqrt(dx * dx + dy * dy)
  },

  // Calculate distance from cursor to a 3D point
  distanceTo3D: (cursorX: number, cursorY: number, x: number, y: number, z: number): number => {
    // Project 3D point to 2D (simplified - assumes orthographic-ish projection)
    const projectedX = x / 5 // Inverse of worldX scale
    const projectedY = y / 3 // Inverse of worldY scale
    return cursorUtils.distanceToNormalized(cursorX, cursorY, projectedX, projectedY)
  },

  // Get influence factor (1 at cursor, 0 at maxDistance)
  getInfluence: (distance: number, maxDistance: number = 1): number => {
    return Math.max(0, 1 - distance / maxDistance)
  },

  // Smooth lerp with variable speed based on distance
  smoothLerp: (current: number, target: number, speed: number = 0.1): number => {
    return current + (target - current) * speed
  },

  // Ease out cubic for smoother animations
  easeOutCubic: (t: number): number => {
    return 1 - Math.pow(1 - t, 3)
  },

  // Map value from one range to another
  mapRange: (value: number, inMin: number, inMax: number, outMin: number, outMax: number): number => {
    return outMin + ((value - inMin) * (outMax - outMin)) / (inMax - inMin)
  },
}
