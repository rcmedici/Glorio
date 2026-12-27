/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Wind, Play, CheckCircle2, Sparkles, Send, Shield, Volume2, VolumeX } from 'lucide-react';
import { speakPhase, stopNarration, setMuted } from '../../../lib/breathNarration';
import { auth } from '../../../lib/firebase';
import { saveDocument } from '../../../lib/repository';
import { CrisisRecord, CrisisInteraction } from '../../../types/glorio';
import { VoiceTextarea } from '../../common/VoiceTextarea';

interface EmergencyBreathModalProps {
  onClose: () => void;
}

export const EmergencyBreathModal: React.FC<EmergencyBreathModalProps> = ({ onClose }) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);
  
  // Etapa 1 state
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [cycle, setCycle] = useState<number>(1);
  const [breathStep, setBreathStep] = useState<number>(1); // 1: 1ª inalação, 2: 2ª inalação, 3: soltar ar (7s)
  const [timer, setTimer] = useState<number>(4);

  const [isMutedState, setIsMutedState] = useState<boolean>(false);

  useEffect(() => {
    if (currentStep === 1 && isStarted && !isMutedState) {
      const texts = {
        1: 'Inspire fundo',
        2: 'Mais um pouco de ar',
        3: 'Solte todo o ar devagar'
      };
      speakPhase(texts[breathStep as keyof typeof texts], isMutedState);
    }
  }, [currentStep, isStarted, breathStep, cycle, isMutedState]);

  useEffect(() => {
    return () => {
      stopNarration();
    };
  }, [currentStep]);

  // Etapa 2 state
  const [status, setStatus] = useState<'ocorrida' | 'preparacao'>('ocorrida');
  const [description, setDescription] = useState<string>('');
  const [crisisDocId, setCrisisDocId] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);

  // Etapa 3 state (AI & Iterations)
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiCommand, setAiCommand] = useState<string>('');
  const [aiInteractions, setAiInteractions] = useState<CrisisInteraction[]>([]);
  const [clarifyInput, setClarifyInput] = useState<string>('');
  const [iterationsCount, setIterationsCount] = useState<number>(0);
  const MAX_ITERATIONS = 3;

  // Etapa 4 state (Post-execution)
  const [postFeedback, setPostFeedback] = useState<string>('');
  const [postState, setPostState] = useState<number>(3); // 1 to 5

  const isLight = document.documentElement.classList.contains('light-theme');

  // Handle Etapa 1 timer
  useEffect(() => {
    if (currentStep !== 1 || !isStarted) return;
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          if (breathStep < 3) {
            const nextBStep = breathStep + 1;
            setBreathStep(nextBStep);
            return nextBStep === 3 ? 7 : 4;
          } else {
            if (cycle < 3) {
              setCycle(c => c + 1);
              setBreathStep(1);
              return 4;
            } else {
              // Completed 3 cycles -> advance to Etapa 2 automatically
              setCurrentStep(2);
              return 4;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [currentStep, isStarted, breathStep, cycle]);

  // Handle modal close or interruption
  const handleClose = async () => {
    const user = auth.currentUser;
    if (user && currentStep < 4) {
      const docId = crisisDocId || `${user.uid}_${Date.now()}`;
      const record: CrisisRecord = {
        id: docId,
        user_id: user.uid,
        log_date: new Date().toISOString().split('T')[0],
        status,
        breath_cycles_completed: cycle,
        description: description || 'Protocolo de apoio interrompido',
        ai_interactions: aiInteractions,
        interactions_count: iterationsCount,
        current_step: currentStep,
        completion_status: 'interrompida',
        ai_command: aiCommand,
        post_execution_feedback: postFeedback,
        post_execution_state: postState,
        aborted_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      await saveDocument('crises', docId, record);
    }
    onClose();
  };

  // Submit Etapa 2 -> Save and trigger AI analysis for Etapa 3
  const handleProceedToEtapa3 = async () => {
    const user = auth.currentUser;
    if (!user) return;
    if (!description.trim()) {
      alert('Por favor, descreva o que aconteceu ou o gatilho.');
      return;
    }

    setSaving(true);
    const docId = crisisDocId || `${user.uid}_${Date.now()}`;
    setCrisisDocId(docId);

    const initialRecord: CrisisRecord = {
      id: docId,
      user_id: user.uid,
      log_date: new Date().toISOString().split('T')[0],
      status,
      breath_cycles_completed: cycle,
      description,
      ai_interactions: [],
      interactions_count: 0,
      current_step: 2,
      completion_status: 'em_andamento',
      created_at: new Date().toISOString(),
    };

    await saveDocument('crises', docId, initialRecord);
    setSaving(false);
    setCurrentStep(3);

    // Trigger initial AI analysis
    triggerAiAnalysis(description, status, docId);
  };

  const triggerAiAnalysis = async (promptText: string, crisisStatus: string, docId: string, additionalHistory: CrisisInteraction[] = []) => {
    setAiLoading(true);
    try {
      const systemPrompt = `Você é o Mentor IA do método GLORIO de engenharia comportamental e reprocessamento emocional em 3P. O aluno reportou uma situação de apoio/estopim (${crisisStatus === 'ocorrida' ? 'A crise já aconteceu' : 'Preciso me preparar'}): "${promptText}". Analise o caso à luz do Método Glório, forneça uma orientação concisa de regulação e defina obrigatoriamente um "Comando de Execução" claro (o que o aluno deve fazer agora para retomar o autogoverno).`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: systemPrompt,
          history: additionalHistory.map(h => ({ role: h.role, text: h.content }))
        })
      });
      const data = await res.json();
      const reply = data.reply || 'Compreendido. Execute o alinhamento em 3P e recupere o autogoverno.';

      // Extract or format AI Command
      const commandMatch = reply.match(/Comando de Execução[:\s]+([^\n]+)/i);
      const extractedCommand = commandMatch ? commandMatch[1] : 'Executar respiração profunda, reescrever o pensamento em 3P e alinhar com o eixo de identidade.';
      setAiCommand(extractedCommand);

      const newInteraction: CrisisInteraction = {
        role: 'assistant',
        content: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const updatedInteractions = [...additionalHistory, newInteraction];
      setAttributes(updatedInteractions, docId, extractedCommand);
    } catch (err) {
      const fallbackReply = 'Comando de Execução: Respire fundo, afaste-se do estímulo imediato e recupere o alinhamento em 3P.';
      setAiCommand(fallbackReply);
      const fallbackInteraction: CrisisInteraction = {
        role: 'assistant',
        content: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setAttributes([...additionalHistory, fallbackInteraction], docId, fallbackReply);
    } finally {
      setAiLoading(false);
    }
  };

  const setAttributes = async (interactions: CrisisInteraction[], docId: string, command?: string) => {
    setAiInteractions(interactions);
    const user = auth.currentUser;
    if (!user) return;
    const finalCommand = command !== undefined ? command : aiCommand;
    const updateRecord: Partial<CrisisRecord> = {
      id: docId,
      user_id: user.uid,
      ai_interactions: interactions,
      interactions_count: iterationsCount,
      ai_command: finalCommand
    };
    await saveDocument('crises', docId, updateRecord as CrisisRecord);
  };

  const handleClarifyWithAi = async () => {
    if (!clarifyInput.trim()) return;
    if (iterationsCount >= MAX_ITERATIONS) {
      alert('Você atingiu o limite de 3 iterações de esclarecimento com a IA. Avance para a Etapa 4 após executar o comando.');
      return;
    }

    const userMsg: CrisisInteraction = {
      role: 'user',
      content: clarifyInput,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const nextInteractions = [...aiInteractions, userMsg];
    setAiInteractions(nextInteractions);
    setClarifyInput('');
    setIterationsCount(c => c + 1);

    await triggerAiAnalysis(clarifyInput, status, crisisDocId, nextInteractions);
  };

  // Submit Etapa 4 -> Complete protocol
  const handleCompleteProtocol = async () => {
    const user = auth.currentUser;
    if (!user) return;
    if (!postFeedback.trim()) {
      alert('Por favor, relate o que aconteceu após a execução do comando.');
      return;
    }

    setSaving(true);
    const record: Partial<CrisisRecord> = {
      id: crisisDocId,
      user_id: user.uid,
      current_step: 4,
      completion_status: 'concluida',
      ai_command: aiCommand,
      ai_interactions: aiInteractions,
      interactions_count: iterationsCount,
      post_execution_feedback: postFeedback,
      post_execution_state: postState,
      completed_at: new Date().toISOString(),
    };

    await saveDocument('crises', crisisDocId, record as CrisisRecord);
    setSaving(false);
    onClose();
  };

  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let formatted = line;
      formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      if (line.startsWith('### ')) {
        return <h4 key={idx} className={`font-bold text-xs mt-3 mb-1 ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`} dangerouslySetInnerHTML={{ __html: formatted.replace('### ', '') }} />;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} className={`font-bold text-xs mt-3 mb-1 ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`} dangerouslySetInnerHTML={{ __html: formatted.replace('## ', '') }} />;
      }
      if (line.startsWith('---')) {
        return <hr key={idx} className={`my-3 ${isLight ? 'border-slate-300' : 'border-[#232731]'}`} />;
      }
      if (/^\d+\./.test(line.trim())) {
        return <div key={idx} className={`pl-2 py-1 text-xs ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`} dangerouslySetInnerHTML={{ __html: formatted }} />;
      }
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return <div key={idx} className={`pl-2 py-1 text-xs ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`} dangerouslySetInnerHTML={{ __html: `• ${formatted.replace(/^[\-\*]\s*/, '')}` }} />;
      }
      return <p key={idx} className={`py-1 text-xs leading-relaxed ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`} dangerouslySetInnerHTML={{ __html: formatted || '&nbsp;' }} />;
    });
  };

  return (
    <div className={`fixed inset-0 z-50 w-screen h-dvh ${isLight ? 'bg-[#FAF9F6] text-[#0D1117]' : 'bg-[#0D0E12] text-[#F4F4F0]'} overflow-y-auto flex flex-col justify-between p-4 sm:p-6`}>
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between -mx-4 -mt-4 sm:-mx-6 sm:-mt-6 mb-4">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          PROTOCOLO DE APOIO · ETAPA {currentStep} DE 4
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            handleClose();
          }}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#F8FAFC] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      {/* Main Narrow Container */}
      <div className="flex flex-col items-center justify-center my-auto relative py-6 max-w-md mx-auto w-full px-6 space-y-7">
        
        {/* Step Indicator Bar */}
        <div className="w-full grid grid-cols-4 gap-2 mb-2 shrink-0">
          {[1, 2, 3, 4].map(s => (
            <div 
              key={s} 
              className={`h-1.5 rounded-full transition-all ${
                currentStep >= s ? 'bg-[#CDAE83]' : isLight ? 'bg-slate-200' : 'bg-[#1C1F26]'
              }`}
            />
          ))}
        </div>

        {/* ETAPA 1: RESPIRAÇÃO */}
        {currentStep === 1 && (
          <div className="w-full flex flex-col items-center space-y-7 text-center">
            <div className="flex items-center justify-between w-full px-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-[#CDAE83]">REGULAÇÃO SOMÁTICA</span>
              <button
                type="button"
                onClick={() => {
                  const next = !isMutedState;
                  setIsMutedState(next);
                  setMuted(next);
                }}
                className={`px-3 py-1.5 rounded-xl border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                  isLight ? 'bg-white border-slate-300 text-[#0D1117]' : 'bg-[#1C1F26] border-[#232731] text-[#CDAE83]'
                }`}
              >
                {isMutedState ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMutedState ? "Silenciado" : "Narração Ativa"}</span>
              </button>
            </div>
            {!isStarted ? (
              <div className="space-y-6">
                <div className="max-w-xs mx-auto space-y-3">
                  <h2 className={`text-lg font-bold font-['Montserrat'] ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                    Etapa 1 · Regulação Somática (Duplo Suspiro)
                  </h2>
                  <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Execute os 3 ciclos obrigatórios de respiração para desativar o sistema simpático antes de relatar o problema.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsStarted(true)}
                  className="py-4 px-8 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] transition-all cursor-pointer flex items-center gap-2 mx-auto"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Iniciar 3 Ciclos</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-[340px] relative overflow-hidden space-y-6">
                <div className="absolute w-72 h-72 rounded-full border border-[#CDAE83]/20 animate-ping opacity-20 pointer-events-none" />
                
                <div className={`w-48 h-48 rounded-full bg-gradient-to-b from-[#CDAE83]/20 to-transparent border-2 border-[#CDAE83] flex flex-col items-center justify-center text-center p-6 relative z-10 ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                  <span className="text-3xl font-bold font-['Montserrat'] text-[#CDAE83] mb-1 tabular-nums">
                    {timer}s
                  </span>
                  <h2 className="text-sm font-bold font-['Montserrat'] mb-0.5 tabular-nums">
                    {breathStep === 1 && 'Inspire fundo...'}
                    {breathStep === 2 && '+ um pouco...'}
                    {breathStep === 3 && 'Solte devagar (7s)...'}
                  </h2>
                  <p className={`text-[10px] tabular-nums ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                    Ciclo {cycle} de 3
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  {[1, 2, 3].map(s => (
                    <div 
                      key={s} 
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all tabular-nums ${
                        breathStep === s 
                          ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]' 
                          : isLight ? 'bg-white border-slate-300 text-slate-700' : 'bg-[#14161C] border-[#232731] text-slate-300'
                      }`}
                    >
                      <span>
                        {s === 1 && '1ª Inalação'}
                        {s === 2 && '2ª Inalação'}
                        {s === 3 && 'Exalação (7s)'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ETAPA 2: DEFINIÇÃO DO PROBLEMA */}
        {currentStep === 2 && (
          <div className="w-full space-y-7">
            <div className="text-center space-y-2">
              <h2 className={`text-base font-bold font-['Montserrat'] ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                Etapa 2 · Definição do Problema
              </h2>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Classifique o momento e relate os fatos com clareza para a análise comportamental.
              </p>
            </div>

            <div className="space-y-2.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83]">
                Situação do Apoio *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setStatus('ocorrida')}
                  className={`py-3.5 px-4 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                    status === 'ocorrida'
                      ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                      : isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-[#14161C] border-[#232731] text-slate-300'
                  }`}
                >
                  A crise já aconteceu
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('preparacao')}
                  className={`py-3.5 px-4 rounded-2xl border text-xs font-bold transition-all cursor-pointer ${
                    status === 'preparacao'
                      ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                      : isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-[#14161C] border-[#232731] text-slate-300'
                  }`}
                >
                  Preciso me preparar
                </button>
              </div>
            </div>

            <VoiceTextarea
              label="O que aconteceu ou qual o gatilho? *"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Relate detalhadamente os pensamentos, sentimentos e ambiente..."
            />

            <button
              type="button"
              onClick={handleProceedToEtapa3}
              disabled={saving || !description.trim()}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <span>Enviar para Análise do Mentor IA</span>
              <Send className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ETAPA 3: RESULTADO DA IA E COMANDO DE EXECUÇÃO */}
        {currentStep === 3 && (
          <div className="w-full space-y-6">
            <div className="text-center space-y-1.5">
              <h2 className={`text-base font-bold font-['Montserrat'] ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                Etapa 3 · Orientação & Comando de Execução
              </h2>
              <p className={`text-xs ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Análise baseada no Método Glório.
              </p>
            </div>

            {aiLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-3">
                <Sparkles className="w-6 h-6 text-[#CDAE83] animate-spin" />
                <p className={`text-xs font-semibold ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>Mentor IA analisando o caso...</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* AI Command Highlight Box */}
                <div className={`border rounded-2xl p-4 space-y-2 ${isLight ? 'bg-[#FFFFFF] border-[#8C6A3B]/40' : 'bg-[#14161C] border-[#CDAE83]/40'}`}>
                  <div className="flex items-center gap-2 text-[#CDAE83]">
                    <Shield className="w-4 h-4 shrink-0" />
                    <span className="text-[11px] font-bold font-['Montserrat'] uppercase tracking-wider">Comando de Execução Obrigatório</span>
                  </div>
                  <p className={`text-xs font-semibold leading-relaxed ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                    {aiCommand}
                  </p>
                </div>

                {/* Interaction history with fluid reading */}
                <div className="space-y-4">
                  {aiInteractions.map((h, idx) => (
                    <div key={idx} className={`p-4 rounded-2xl text-xs space-y-1 ${h.role === 'user' ? (isLight ? 'bg-slate-100 text-[#0D1117] ml-4' : 'bg-[#1C1F26] text-slate-200 ml-4') : (isLight ? 'bg-white border border-slate-200 text-[#0D1117]' : 'bg-[#14161C] border border-[#232731] text-slate-100')}`}>
                      <strong className="block text-[10px] text-[#CDAE83] font-['Montserrat'] uppercase tracking-wider mb-1">{h.role === 'user' ? 'Você' : 'Mentor IA'}</strong>
                      <div>{renderMarkdown(h.content)}</div>
                    </div>
                  ))}
                </div>

                {/* Clarification input */}
                {iterationsCount < MAX_ITERATIONS ? (
                  <div className="space-y-2 pt-2">
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                      <span>Dúvidas sobre o comando? Esclareça com a IA</span>
                      <span className="text-[#CDAE83] font-semibold">Interação {iterationsCount} de {MAX_ITERATIONS}</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={clarifyInput}
                        onChange={e => setClarifyInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleClarifyWithAi()}
                        placeholder="Ex: Como aplico isso agora?"
                        className={`flex-1 border rounded-2xl px-4 py-3 text-xs focus:outline-none focus:border-[#CDAE83] ${
                          isLight ? 'bg-white border-slate-300 text-[#0D1117]' : 'bg-[#1C1F26] border-[#232731] text-[#F4F4F0]'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={handleClarifyWithAi}
                        className="px-5 py-3 bg-[#CDAE83] text-[#0D0E12] font-bold rounded-2xl hover:bg-[#D8BC94] transition-all cursor-pointer text-xs shrink-0"
                      >
                        Enviar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-[#CDAE83] text-center font-semibold">
                    Limite de 3 esclarecimentos atingido. Prossiga para a execução.
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setCurrentStep(4)}
                  className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] transition-all cursor-pointer flex items-center justify-center gap-2 mt-4"
                >
                  <span>Já executei o comando → Avançar para Etapa 4</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ETAPA 4: RETORNO APÓS EXECUÇÃO */}
        {currentStep === 4 && (
          <div className="w-full space-y-7">
            <div className="text-center space-y-2">
              <h2 className={`text-base font-bold font-['Montserrat'] ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                Etapa 4 · Retorno Pós-Execução
              </h2>
              <p className={`text-xs leading-relaxed ${isLight ? 'text-slate-700' : 'text-slate-300'}`}>
                Como você se sente após aplicar o comando de execução? Avalie seu estado atual.
              </p>
            </div>

            <VoiceTextarea
              label="Relato após a execução do comando *"
              value={postFeedback}
              onChange={e => setPostFeedback(e.target.value)}
              placeholder="Descreva o que mudou no corpo, nos pensamentos e no comportamento..."
            />

            <div className="space-y-3">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83]">
                Estado Atual (1 = Ainda Alterado | 5 = Completamente Regulado)
              </label>
              <div className="grid grid-cols-5 gap-2.5">
                {[1, 2, 3, 4, 5].map(score => (
                  <button
                    key={score}
                    type="button"
                    onClick={() => setPostState(score)}
                    className={`py-3.5 rounded-2xl border font-bold text-xs transition-all cursor-pointer ${
                      postState === score
                        ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12]'
                        : isLight ? 'bg-white border-slate-300 text-slate-800' : 'bg-[#14161C] border-[#232731] text-slate-300'
                    }`}
                  >
                    {score}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCompleteProtocol}
              disabled={saving || !postFeedback.trim()}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{saving ? 'Salvando...' : 'Concluir Protocolo & Retornar a Hoje'}</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
