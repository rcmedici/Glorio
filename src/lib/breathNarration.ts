/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SupportedLocale } from '../types/glorio';

let mutedState = false;

export function isMuted(): boolean {
  return mutedState;
}

export function setMuted(muted: boolean): void {
  mutedState = muted;
  if (muted) {
    stopNarration();
  }
}

export function stopNarration(): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch (e) {
    // Silent catch
  }
}

export function speakPhase(text: string, muted: boolean = mutedState, locale: SupportedLocale = 'pt-BR'): void {
  if (muted || !text) return;
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const langMap: Record<string, string> = {
        'pt-BR': 'pt-BR',
        'en-US': 'en-US',
        'es-ES': 'es-ES'
      };
      utterance.lang = langMap[locale] || 'pt-BR';
      utterance.rate = 0.95;
      utterance.pitch = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    // Silent catch
  }
}
