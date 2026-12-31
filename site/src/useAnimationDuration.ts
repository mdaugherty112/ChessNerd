import { useSyncExternalStore } from 'react'
import { animationSpeeds, type AnimationAppearance } from './appearance'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribe(callback: () => void) {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

function prefersReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches
}

export function animationDuration(animation: AnimationAppearance, reducedMotion: boolean): number {
  return animation.enabled && !reducedMotion ? animationSpeeds[animation.speed] : 0
}

export function useAnimationDuration(animation: AnimationAppearance): number {
  return animationDuration(animation, useSyncExternalStore(subscribe, prefersReducedMotion, () => true))
}
