/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Square, RotateCcw, Check, X } from 'lucide-react';
import { logErrorEvent } from '../../lib/logger';

interface VoiceRecorderModalProps {
  onClose: () => void;
  onTranscript: (transcript: string) => void;
}

export const VoiceRecorderModal: React.FC<VoiceRecorderModalProps> = ({ onClose, onTranscript }) => {
  const [recording, setRecording] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [transcript, setTranscript] = useState('');
  const [statusText, setStatusText] = useState('Toque em Gravar para iniciar (máx. 60s)');

  const timerRef = useRef<any>(null);
  const recognitionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const stopAllStreams = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setRecording(false);
  };

  useEffect(() => {
    return () => {
      stopAllStreams();
    };
  }, []);

  const startRecording = async () => {
    setTranscript('');
    setTimeLeft(60);

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const err = new Error('Speech Recognition not supported in this browser.');
      logErrorEvent({
        severity: 'medium',
        source: 'frontend',
        module: 'voice_recorder',
        message: err.message
      });
      setStatusText('Navegador não suporta reconhecimento de voz.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const recognition = new SpeechRecognition();
      recognition.lang = 'pt-BR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setRecording(true);
        setStatusText('Gravando... Fale claramente (até 60s).');
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        const errMsg = event.error || 'Erro na captura de voz';
        logErrorEvent({
          severity: 'medium',
          source: 'frontend',
          module: 'voice_recorder',
          message: errMsg
        });
        setStatusText(`Erro na captura: ${errMsg}`);
        stopAllStreams();
      };

      recognition.onend = () => {
        setRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();

      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            stopAllStreams();
            setStatusText('Tempo esgotado (60s). Revise a transcrição.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (err: any) {
      logErrorEvent({
        severity: 'high',
        source: 'frontend',
        module: 'voice_recorder',
        message: err?.message || 'Permissão de microfone negada ou erro de mídia'
      });
      setStatusText('Erro de permissão do microfone ou acesso negado.');
      stopAllStreams();
    }
  };

  const handleRerecord = () => {
    stopAllStreams();
    startRecording();
  };

  const handleOk = () => {
    stopAllStreams();
    if (transcript.trim()) {
      onTranscript(transcript.trim());
    }
    onClose();
  };

  const handleClose = () => {
    stopAllStreams();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl w-full max-w-md p-6 space-y-6 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-[#232731] light:border-slate-200 pb-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block">
              Gravação de Voz · Autogoverno
            </span>
            <h3 className="text-base font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
              Gravador (Máx. 60 Segundos)
            </h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 bg-[#1C1F26] light:bg-slate-100 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Timer & Status */}
        <div className="flex flex-col items-center justify-center space-y-3 py-2">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center border-4 ${
            recording ? 'border-red-500 bg-red-500/10 text-red-400 animate-pulse' : 'border-[#CDAE83] bg-[#CDAE83]/10 text-[#CDAE83]'
          }`}>
            <span className="font-['Montserrat'] font-bold text-xl">{timeLeft}s</span>
          </div>
          <p className="text-xs text-[#94A3B8] text-center px-4">
            {statusText}
          </p>
        </div>

        {/* Live Transcript Box */}
        <div className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl p-4 min-h-[100px] max-h-[160px] overflow-y-auto">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block mb-1">
            Transcrição em Tempo Real:
          </span>
          <p className="text-xs text-[#F8FAFC] light:text-[#0B132B] italic">
            {transcript || (recording ? 'Ouvindo sua fala...' : 'Nenhum áudio capturado ainda.')}
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          {!recording && timeLeft === 60 && !transcript ? (
            <button
              type="button"
              onClick={startRecording}
              className="col-span-3 py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Mic className="w-4 h-4" />
              <span>Gravar Áudio</span>
            </button>
          ) : (
            <>
              {recording ? (
                <button
                  type="button"
                  onClick={stopAllStreams}
                  className="py-3 bg-red-500/20 border border-red-500/40 text-red-400 font-bold text-xs uppercase rounded-xl hover:bg-red-500/30 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Square className="w-4 h-4" />
                  <span>Parar</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRerecord}
                  className="py-3 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 text-[#CDAE83] font-bold text-xs uppercase rounded-xl hover:opacity-80 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Regravar</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleClose}
                className="py-3 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 text-[#94A3B8] font-bold text-xs uppercase rounded-xl hover:opacity-80 transition-all cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleOk}
                disabled={!transcript.trim()}
                className="py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>OK</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
