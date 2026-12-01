import { useGameStore } from '@/store/gameStore';

export function triggerHaptic(pattern: number | number[]) {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate !== 'function') return;
  if (useGameStore.getState().isMuted) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignora navegadores/WebViews que bloqueiam vibrate antes de interação
  }
}
