/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TtsState = 'idle' | 'loading' | 'playing' | 'error';

type Listener = (state: TtsState) => void;

class ScreenReaderManager {
  private state: TtsState = 'idle';
  private listeners: Set<Listener> = new Set();
  private abortController: AbortController | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  getState(): TtsState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(newState: TtsState) {
    this.state = newState;
    this.listeners.forEach(l => l(newState));
  }

  async stopScreenReader() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.currentUtterance = null;
    this.setState('idle');
  }

  async readText(text: string) {
    if (!text || text.trim() === '') return;
    await this.stopScreenReader();

    this.setState('loading');
    this.abortController = new AbortController();

    try {
      let textToRead = text;
      try {
        const response = await fetch('/api/ai/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
          signal: this.abortController.signal
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.text) {
            textToRead = data.text;
          }
        }
      } catch (e: any) {
        if (e.name === 'AbortError') return;
      }

      if (this.abortController.signal.aborted) return;

      if (!('speechSynthesis' in window)) {
        throw new Error('Web Speech API not supported');
      }

      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        this.setState('playing');
      };

      utterance.onend = () => {
        this.setState('idle');
        this.currentUtterance = null;
      };

      utterance.onerror = () => {
        this.setState('error');
        this.currentUtterance = null;
      };

      this.currentUtterance = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        this.setState('idle');
        return;
      }
      this.setState('error');
    }
  }
}

export const screenReader = new ScreenReaderManager();
export const screenReaderTts = screenReader;
