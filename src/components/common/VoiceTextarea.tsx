/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mic, Square } from 'lucide-react';
import { SupportedLocale } from '../../types/glorio';
import { logErrorEvent } from '../../lib/logger';

interface VoiceTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  label?: string;
  locale?: SupportedLocale;
}

export const VoiceTextarea: React.FC<VoiceTextareaProps> = ({ value, onChange, label, locale = 'pt-BR', ...props }) => {
  const [recording, setRecording] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);

  const handleToggleRecord = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Reconhecimento de voz não suportado neste navegador.');
      return;
    }

    if (recording && recognitionInstance) {
      try {
        recognitionInstance.stop();
      } catch (e) {}
      setRecording(false);
      setRecognitionInstance(null);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      const langMap: Record<string, string> = {
        'pt-BR': 'pt-BR',
        'en-US': 'en-US',
        'es-ES': 'es-ES'
      };
      recognition.lang = langMap[locale] || 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setRecording(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        const separator = value && !value.endsWith(' ') ? ' ' : '';
        const newValue = value + separator + currentTranscript;
        const syntheticEvent = {
          target: { value: newValue }
        } as React.ChangeEvent<HTMLTextAreaElement>;
        onChange(syntheticEvent);
      };

      recognition.onerror = (event: any) => {
        logErrorEvent({
          severity: 'medium',
          source: 'frontend',
          module: 'voice_textarea',
          message: event.error || 'Speech recognition error'
        });
        setRecording(false);
      };

      recognition.onend = () => {
        setRecording(false);
        setRecognitionInstance(null);
      };

      setRecognitionInstance(recognition);
      recognition.start();
    } catch (err: any) {
      logErrorEvent({
        severity: 'high',
        source: 'frontend',
        module: 'voice_textarea',
        message: err?.message || 'Failed to start speech recognition'
      });
      setRecording(false);
    }
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83]">{label}</label>}
      <div className="relative">
        <textarea
          {...props}
          value={value}
          onChange={onChange}
          className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 pr-12 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83] transition-all resize-y min-h-[90px]"
        />
        <button
          type="button"
          onClick={handleToggleRecord}
          className={`absolute bottom-3 right-3 p-2 rounded-xl border transition-all cursor-pointer ${
            recording ? 'bg-red-500/20 border-red-500 text-red-400 animate-pulse' : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#CDAE83]'
          }`}
          title={recording ? 'Parar Gravação' : 'Gravar por Voz'}
        >
          {recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4 text-[#CDAE83]" />}
        </button>
      </div>
    </div>
  );
};
