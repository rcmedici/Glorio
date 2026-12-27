/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Play, Pause, CheckCircle2, Moon, Sparkles, Shield } from 'lucide-react';
import { saveDocument } from '../../../lib/repository';
import { UserProfile } from '../../../types/glorio';

interface NsdrModalProps {
  user: UserProfile;
  logDate: string;
  onComplete: () => void;
  onClose: () => void;
}

export const NsdrModal: React.FC<NsdrModalProps> = ({ user, logDate, onComplete, onClose }) => {
  const [durationMinutes, setDurationMinutes] = useState<number>(10);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(10 * 60);
  const [currentStage, setCurrentStage] = useState<number>(1);
  const [completed, setCompleted] = useState<boolean>(false);

  const isLight = document.documentElement.classList.contains('light-theme');

  const startSession = (mins: number) => {
    setDurationMinutes(mins);
    setSecondsLeft(mins * 60);
    setIsRunning(true);
    setIsPaused(false);
    setCurrentStage(1);
  };

  useEffect(() => {
    let interval: any;
    if (isRunning && !isPaused && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            handleCompleteSession();
            return 0;
          }
          const elapsed = (durationMinutes * 60) - (prev - 1);
          const totalSecs = durationMinutes * 60;
          if (elapsed < totalSecs * 0.33) {
            setCurrentStage(1);
          } else if (elapsed < totalSecs * 0.66) {
            setCurrentStage(2);
          } else {
            setCurrentStage(3);
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, isPaused, secondsLeft, durationMinutes]);

  const handleCompleteSession = async () => {
    setIsRunning(false);
    setCompleted(true);
    const docId = `${user.id}_${logDate}`;
    try {
      await saveDocument('daily_logs', docId, {
        user_id: user.id,
        log_date: logDate,
        pausa_10min_nsdr: true,
        updated_at: new Date().toISOString()
      } as any);
    } catch (e) {}
    onComplete();
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`fixed inset-0 z-50 ${isLight ? 'bg-[#FAF9F6] text-[#0D1117]' : 'bg-[#0D0E12] text-[#F4F4F0]'} backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 overflow-y-auto`}>
      
      {/* Top bar */}
      <div className="flex items-center justify-between max-w-md mx-auto w-full px-4 shrink-0 pt-2">
        <div className="flex items-center gap-2">
          <Moon className="w-5 h-5 text-[#CDAE83]" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            Protocolo NSDR · Descanso Profundo
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`p-2 rounded-full border transition-all cursor-pointer ${
            isLight ? 'bg-white border-slate-300 text-[#0D1117]' : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8]'
          }`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Container */}
      <div className="flex flex-col items-center justify-center my-auto relative py-6 max-w-md mx-auto w-full px-4 space-y-6 text-center">
        
        {!isRunning && !completed ? (
          <div className="space-y-6 w-full">
            <div className="space-y-2">
              <h2 className="text-base font-bold font-['Montserrat'] text-[#CDAE83]">
                Escolha a Duração do NSDR
              </h2>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Non-Sleep Deep Rest (NSDR): estado de relaxamento somático profundo para restauração cognitiva, regulação do sistema nervoso e recuperação de energia sem adormecer.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[10, 15, 20].map(mins => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => startSession(mins)}
                  className={`py-5 px-3 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    durationMinutes === mins
                      ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83] shadow-lg'
                      : isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-[#14161C] border-[#232731] text-slate-300'
                  }`}
                >
                  <span className="text-xl font-bold font-['Montserrat']">{mins}</span>
                  <span className="text-[10px] uppercase font-semibold">Minutos</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startSession(durationMinutes)}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Iniciar Sessão de {durationMinutes} min</span>
            </button>
          </div>
        ) : isRunning ? (
          <div className="space-y-6 w-full flex flex-col items-center">
            
            <div className="absolute w-72 h-72 rounded-full border border-[#CDAE83]/20 animate-ping opacity-20 pointer-events-none" />

            <div className={`w-52 h-52 rounded-full bg-gradient-to-b from-[#CDAE83]/25 to-transparent border-2 border-[#CDAE83] flex flex-col items-center justify-center text-center p-6 relative z-10 shadow-xl ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
              <span className="text-4xl font-bold font-['Montserrat'] text-[#CDAE83] mb-1 tabular-nums">
                {formatTime(secondsLeft)}
              </span>
              <span className="text-xs font-bold font-['Montserrat'] mb-1">
                {currentStage === 1 && 'Etapa 1 · Desaceleração & Respiração'}
                {currentStage === 2 && 'Etapa 2 · Relaxamento Somático Profundo'}
                {currentStage === 3 && 'Etapa 3 · Repouso Pleno & Restauração'}
              </span>
              <span className="text-[10px] text-[#94A3B8]">Mantenha os olhos fechados</span>
            </div>

            <div className="flex items-center gap-3 w-full max-w-xs pt-4">
              <button
                type="button"
                onClick={() => setIsPaused(!isPaused)}
                className="flex-1 py-3.5 bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl text-xs font-bold text-[#CDAE83] hover:border-[#CDAE83] cursor-pointer flex items-center justify-center gap-2"
              >
                {isPaused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4 fill-current" />}
                <span>{isPaused ? 'Retomar' : 'Pausar'}</span>
              </button>

              <button
                type="button"
                onClick={handleCompleteSession}
                className="flex-1 py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl hover:bg-[#D8BC94] shadow cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Encerrar & Salvar</span>
              </button>
            </div>

          </div>
        ) : (
          <div className="space-y-6 w-full flex flex-col items-center">
            <div className="p-6 bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-full text-[#CDAE83]">
              <CheckCircle2 className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-bold font-['Montserrat'] text-[#CDAE83]">
                Sessão NSDR Concluída com Sucesso
              </h3>
              <p className={`text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                O descanso profundo foi registrado na sua rotina diária. Retorne ao autogoverno revigorado.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg cursor-pointer"
            >
              Concluir & Retornar
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
