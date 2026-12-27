/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, Loader2, AlertCircle } from 'lucide-react';
import { screenReader, TtsState } from '../../lib/screenReaderTts';

interface ScreenReaderButtonProps {
  textToRead?: string;
  className?: string;
}

export const ScreenReaderButton: React.FC<ScreenReaderButtonProps> = ({ textToRead, className = '' }) => {
  const [ttsState, setTtsState] = useState<TtsState>('idle');

  useEffect(() => {
    const unsubscribe = screenReader.subscribe(state => {
      setTtsState(state);
    });
    return () => {
      unsubscribe();
      screenReader.stopScreenReader();
    };
  }, []);

  const handleToggle = () => {
    if (ttsState === 'playing' || ttsState === 'loading') {
      screenReader.stopScreenReader();
    } else {
      let content = textToRead;
      if (!content) {
        const mainEl = document.querySelector('main') || document.body;
        content = mainEl?.innerText || 'Tela do GLORIO';
      }
      screenReader.readText(content);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold ${
        ttsState === 'playing'
          ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83] animate-pulse'
          : ttsState === 'loading'
          ? 'bg-[#1C1F26] border-[#232731] text-[#CDAE83]'
          : 'bg-[#1C1F26] light:bg-slate-200 border-[#232731] light:border-slate-300 text-[#CDAE83] hover:opacity-80'
      } ${className}`}
      title={
        ttsState === 'playing'
          ? 'Parar Leitor de Tela'
          : ttsState === 'loading'
          ? 'Carregando Áudio...'
          : 'Ouvir Tela (Leitor de Acessibilidade)'
      }
    >
      {ttsState === 'loading' ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#CDAE83]" />
      ) : ttsState === 'playing' ? (
        <VolumeX className="w-4 h-4 text-[#CDAE83]" />
      ) : ttsState === 'error' ? (
        <AlertCircle className="w-4 h-4 text-red-400" />
      ) : (
        <Volume2 className="w-4 h-4 text-[#CDAE83]" />
      )}
      <span className="hidden sm:inline">
        {ttsState === 'playing' ? 'Pausar' : ttsState === 'loading' ? 'Gerando...' : 'Ouvir'}
      </span>
    </button>
  );
};
