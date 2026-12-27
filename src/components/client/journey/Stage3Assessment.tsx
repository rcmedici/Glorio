/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowRight, Check, Shield, AlertTriangle } from 'lucide-react';
import { AssessmentModel, UserProfile } from '../../../types/glorio';
import { getDocument, saveDocument } from '../../../lib/repository';
import { VoiceTextarea } from '../../common/VoiceTextarea';
import { logErrorEvent } from '../../../lib/logger';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface Stage3AssessmentProps {
  user: UserProfile;
  onBack: () => void;
  onCompleted: (updatedUser: UserProfile) => void;
}

export const Stage3Assessment: React.FC<Stage3AssessmentProps> = ({ user, onBack, onCompleted }) => {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const isCompleted = (user as any).anamneseCompleted;

  // Step 1: Contexto Atual
  const [momentoAtual, setMomentoAtual] = useState('');
  const [pressoes, setPressoes] = useState('');
  const [motivoInicio, setMotivoInicio] = useState('');

  // Step 2: Corpo & Rotina Física
  const [sonoHoras, setSonoHoras] = useState('');
  const [energiaDiaria, setEnergiaDiaria] = useState('');
  const [rotinaAlimentar, setRotinaAlimentar] = useState('');
  const [desgastesFisicos, setDesgastesFisicos] = useState('');

  // Step 3: Mente & Emoções
  const [padraoEstresse, setPadraoEstresse] = useState('');
  const [ansiedadeFoco, setAnsiedadeFoco] = useState('');
  const [gatilhosEmocionais, setGatilhosEmocionais] = useState('');

  // Step 4: Espírito, Valores & Relações
  const [propositoValores, setPropositoValores] = useState('');
  const [pazNoLar, setPazNoLar] = useState('');
  const [vinculosPrincipais, setVinculosPrincipais] = useState('');

  // Step 5: Roda dos 9 Eixos
  const axisList = [
    '01 · Paz no Lar',
    '02 · Paternidade / Família',
    '03 · Trabalho / Carreira',
    '04 · Finanças',
    '05 · Altar / Espiritualidade',
    '06 · Corpo / Biologia',
    '07 · Sono / Descanso',
    '08 · Domínio Emocional',
    '09 · Clareza & Propósito'
  ];

  const [axes, setAxes] = useState<Record<string, number>>({
    '01 · Paz no Lar': 7,
    '02 · Paternidade / Família': 7,
    '03 · Trabalho / Carreira': 7,
    '04 · Finanças': 7,
    '05 · Altar / Espiritualidade': 7,
    '06 · Corpo / Biologia': 7,
    '07 · Sono / Descanso': 7,
    '08 · Domínio Emocional': 7,
    '09 · Clareza & Propósito': 7
  });

  const [axisNotes, setAxisNotes] = useState<Record<string, string>>({
    '01 · Paz no Lar': '',
    '02 · Paternidade / Família': '',
    '03 · Trabalho / Carreira': '',
    '04 · Finanças': '',
    '05 · Altar / Espiritualidade': '',
    '06 · Corpo / Biologia': '',
    '07 · Sono / Descanso': '',
    '08 · Domínio Emocional': '',
    '09 · Clareza & Propósito': ''
  });

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      const msg = 'Atenção: Seu navegador não suporta reconhecimento de voz nativo. A digitação manual permanece ativa.';
      setVoiceWarning(msg);
      logErrorEvent({
        severity: 'low',
        source: 'frontend',
        module: 'anamnese',
        message: 'SpeechRecognition not supported in browser',
        userUid: user.id
      });
    }

    if (isCompleted) {
      alert('Esta anamnese já foi concluída e está bloqueada para reabertura.');
      onBack();
      return;
    }
    getDocument<AssessmentModel>('assessments', user.id).then(res => {
      if (res.data?.completed) {
        alert('Esta anamnese já foi concluída e está bloqueada para reabertura.');
        onBack();
        return;
      }
      if (res.data) {
        if (res.data.bronca_principal) setMomentoAtual(res.data.bronca_principal);
        if (res.data.objetivos_iniciais) setMotivoInicio(res.data.objetivos_iniciais);
        if (res.data.tempo_arrastamento) setPressoes(res.data.tempo_arrastamento);
        if (res.data.como_acorda) setEnergiaDiaria(res.data.como_acorda);
        if (res.data.clima_casa_pais) setPazNoLar(res.data.clima_casa_pais);
        if (res.data.frase_vida) setPropositoValores(res.data.frase_vida);
        if (res.data.roda_baseline) setAxes(res.data.roda_baseline);
        if ((res.data as any).roda_baseline_notas) setAxisNotes((res.data as any).roda_baseline_notas);
      }
    });
  }, [user.id, isCompleted, onBack]);

  const handleSliderChange = (axis: string, val: number) => {
    setAxes(prev => ({ ...prev, [axis]: val }));
  };

  const handleNoteChange = (axis: string, val: string) => {
    setAxisNotes(prev => ({ ...prev, [axis]: val }));
  };

  const handleSaveAll = async () => {
    setLoading(true);
    const assessmentData: any = {
      id: user.id,
      bronca_principal: momentoAtual,
      objetivos_iniciais: motivoInicio,
      tempo_arrastamento: pressoes,
      precos_problema: '',
      media_sono_inicial_horas: parseFloat(sonoHoras) || 7,
      estouros_semana_inicial: 2,
      reacao_dominante: '',
      distribuicao_reacoes: {},
      ressaca_moral: '',
      somatic_points: 0,
      thematic_patterns: [],
      uso_alcool: '',
      como_acorda: energiaDiaria,
      clima_casa_pais: pazNoLar,
      figura_pai: '',
      cobranca_menino_perfeito: '',
      frase_vida: propositoValores,
      conexao_deus: '',
      sonoHoras,
      energiaDiaria,
      rotinaAlimentar,
      desgastesFisicos,
      padraoEstresse,
      ansiedadeFoco,
      gatilhosEmocionais,
      propositoValores,
      pazNoLar,
      vinculosPrincipais,
      roda_baseline: axes,
      roda_baseline_notas: axisNotes,
      roda_atual: axes,
      completed: true,
      history: []
    };

    await saveDocument('assessments', user.id, assessmentData);
    const updatedUser = { 
      ...user, 
      anamneseCompleted: true, 
      currentJourneyStep: 4,
      anamneseCompletedAt: new Date().toISOString() 
    };
    await saveDocument('users', user.id, updatedUser);
    setLoading(false);
    onCompleted(updatedUser);
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F4F4F0] light:text-[#0D1117] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          ETAPA 3 · ANAMNESE COMPORTAMENTAL
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            screenReaderTts.stopScreenReader();
            onBack();
          }}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#F8FAFC] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-md mx-auto w-full px-5 py-6 space-y-6">
        
        {voiceWarning && (
          <div className="bg-amber-500/15 border border-amber-500/40 rounded-2xl p-3 flex items-center gap-2 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{voiceWarning}</span>
          </div>
        )}

        {/* Progress Bar (5 segments) */}
        <div className="space-y-2">
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map(s => (
              <div 
                key={s} 
                className={`h-2 rounded-full transition-all ${
                  s <= step 
                    ? 'bg-[#CDAE83] light:bg-[#8C6A3B]' 
                    : 'bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300'
                }`} 
              />
            ))}
          </div>
          <p className="text-xs text-center font-['Montserrat'] font-semibold text-[#CDAE83] light:text-[#8C6A3B]">
            Passo {step} de 5 · {
              step === 1 ? 'Contexto Atual' :
              step === 2 ? 'Corpo & Rotina Física' :
              step === 3 ? 'Mente & Emoções' :
              step === 4 ? 'Espírito, Valores & Relações' :
              'Roda dos 9 Eixos'
            }
          </p>
        </div>

        {/* STEP 1: Contexto Atual */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83] light:text-[#8C6A3B] uppercase tracking-wider">
                Passo 1 de 5 · Contexto Atual
              </h2>
              <p className="text-xs text-[#94A3B8] light:text-slate-600">
                Descreva seu momento de vida atual, maiores pressões e o motivo de iniciar o método.
              </p>
            </div>

            <div className="space-y-4">
              <VoiceTextarea
                label="Como você descreve seu momento de vida atual?"
                value={momentoAtual}
                onChange={e => setMomentoAtual(e.target.value)}
                placeholder="Ex: Fase de alta cobrança profissional e desgaste na rotina familiar..."
              />

              <VoiceTextarea
                label="Quais são suas maiores pressões e estressores no momento?"
                value={pressoes}
                onChange={e => setPressoes(e.target.value)}
                placeholder="Ex: Prazos apertados, falta de tempo para a família, ansiedade financeira..."
              />

              <VoiceTextarea
                label="Qual o principal motivo ou estilhaço que te trouxe ao método Glório?"
                value={motivoInicio}
                onChange={e => setMotivoInicio(e.target.value)}
                placeholder="Ex: Autogoverno pessoal, eliminar estalos de raiva e recuperar clareza..."
              />
            </div>
          </div>
        )}

        {/* STEP 2: Corpo & Rotina Física */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83] light:text-[#8C6A3B] uppercase tracking-wider">
                Passo 2 de 5 · Corpo & Rotina Física
              </h2>
              <p className="text-xs text-[#94A3B8] light:text-slate-600">
                Avalie sono, energia diária, alimentação, exercícios e desgastes físicos.
              </p>
            </div>

            <div className="space-y-4">
              <VoiceTextarea
                label="Como está sua média de sono e qualidade ao acordar?"
                value={sonoHoras}
                onChange={e => setSonoHoras(e.target.value)}
                placeholder="Ex: Durmo 6 horas, acordo cansado e com sensação de peso..."
              />

              <VoiceTextarea
                label="Como avalia sua energia ao longo do dia?"
                value={energiaDiaria}
                onChange={e => setEnergiaDiaria(e.target.value)}
                placeholder="Ex: Queda acentuada de energia após o almoço, dependência de café..."
              />

              <VoiceTextarea
                label="Como está sua rotina alimentar e hidratação?"
                value={rotinaAlimentar}
                onChange={e => setRotinaAlimentar(e.target.value)}
                placeholder="Ex: Consumo frequente de ultraprocessados, pouca água pura..."
              />

              <VoiceTextarea
                label="Apresenta dores crônicas, desgastes físicos ou sedentarismo?"
                value={desgastesFisicos}
                onChange={e => setDesgastesFisicos(e.target.value)}
                placeholder="Ex: Dores lombares frequentes, sem prática de exercícios físicos..."
              />
            </div>
          </div>
        )}

        {/* STEP 3: Mente & Emoções */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83] light:text-[#8C6A3B] uppercase tracking-wider">
                Passo 3 de 5 · Mente & Emoções
              </h2>
              <p className="text-xs text-[#94A3B8] light:text-slate-600">
                Avalie padrão de estresse, ansiedade, foco/distrações e gatilhos recorrentes.
              </p>
            </div>

            <div className="space-y-4">
              <VoiceTextarea
                label="Qual o seu padrão de estresse e reatividade emocional?"
                value={padraoEstresse}
                onChange={e => setPadraoEstresse(e.target.value)}
                placeholder="Ex: Pavio curto com facilidade para irritação sob pressão..."
              />

              <VoiceTextarea
                label="Como está seu nível de ansiedade e capacidade de foco?"
                value={ansiedadeFoco}
                onChange={e => setAnsiedadeFoco(e.target.value)}
                placeholder="Ex: Mente acelerada, dificuldade de concentração em tarefas profundas..."
              />

              <VoiceTextarea
                label="Quais são seus principais gatilhos ou válvulas de escape?"
                value={gatilhosEmocionais}
                onChange={e => setGatilhosEmocionais(e.target.value)}
                placeholder="Ex: Uso excessivo de telas, procrastinação, isolamento quando sobrecarregado..."
              />
            </div>
          </div>
        )}

        {/* STEP 4: Espírito, Valores & Relações */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83] light:text-[#8C6A3B] uppercase tracking-wider">
                Passo 4 de 5 · Espírito, Valores & Relações
              </h2>
              <p className="text-xs text-[#94A3B8] light:text-slate-600">
                Avalie propósito, paz no lar, disciplina espiritual/valores e vínculos principais.
              </p>
            </div>

            <div className="space-y-4">
              <VoiceTextarea
                label="Como está sua conexão com seus valores fundamentais e propósito?"
                value={propositoValores}
                onChange={e => setPropositoValores(e.target.value)}
                placeholder="Ex: Sinto que estou operando no piloto automático sem alinhar com meus princípios..."
              />

              <VoiceTextarea
                label="Como avalia o clima emocional e a paz no seu lar?"
                value={pazNoLar}
                onChange={e => setPazNoLar(e.target.value)}
                placeholder="Ex: Tensões frequentes com cônjuge ou filhos, necessidade de diálogo alinhado..."
              />

              <VoiceTextarea
                label="Como estão seus principais vínculos de aliança e amizades?"
                value={vinculosPrincipais}
                onChange={e => setVinculosPrincipais(e.target.value)}
                placeholder="Ex: Pouco tempo dedicado a relacionamentos saudáveis, isolamento..."
              />
            </div>
          </div>
        )}

        {/* STEP 5: Roda dos 9 Eixos */}
        {step === 5 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83] light:text-[#8C6A3B] uppercase tracking-wider">
                Passo 5 de 5 · Roda dos 9 Eixos
              </h2>
              <p className="text-xs text-[#94A3B8] light:text-slate-600">
                Atribua nota (1 a 10) e adicione uma justificativa/observação por voz ou texto para cada um dos 9 eixos.
              </p>
            </div>

            {/* Sliders List with VoiceTextarea note field for each axis */}
            <div className="space-y-4">
              {axisList.map((axis) => {
                const val = axes[axis] ?? 7;
                const note = axisNotes[axis] || '';
                return (
                  <div key={axis} className="bg-[#111318] light:bg-[#FFFFFF] border border-[rgba(255,255,255,0.08)] light:border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold font-['Montserrat'] text-[#F4F4F0] light:text-[#0D1117]">
                        {axis}
                      </span>
                      <span className="w-7 h-7 bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-200 rounded-xl flex items-center justify-center text-xs font-bold text-[#CDAE83] light:text-[#8C6A3B]">
                        {val}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={val}
                      onChange={e => handleSliderChange(axis, parseInt(e.target.value, 10))}
                      className="w-full accent-[#CDAE83] cursor-pointer"
                    />
                    <VoiceTextarea
                      label="Justificativa / Observação"
                      value={note}
                      onChange={e => handleNoteChange(axis, e.target.value)}
                      placeholder="Justificativa ou observação curta para este eixo..."
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="grid grid-cols-2 gap-3 pt-4">
          <button
            type="button"
            onClick={() => {
              if (step > 1) setStep(step - 1);
              else onBack();
            }}
            className="py-3.5 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl font-['Montserrat'] font-bold text-xs tracking-wider uppercase text-[#94A3B8] light:text-slate-700 hover:text-[#F4F4F0] transition-all cursor-pointer shadow-sm"
          >
            ← Voltar
          </button>

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="py-3.5 bg-[#CDAE83] light:bg-[#8C6A3B] text-[#0D1117] light:text-white font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl border-0 hover:opacity-90 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Continuar</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={loading}
              className="py-3.5 bg-[#CDAE83] light:bg-[#8C6A3B] text-[#0D1117] light:text-white font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl border-0 hover:opacity-90 shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{loading ? 'Salvando...' : 'Concluir Anamnese'}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
