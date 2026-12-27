/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ChevronDown, ChevronUp, Droplets, Sparkles, Shield, Lock, BookOpen,
  Clock, Sun, Dumbbell, Coffee, Wind, Heart, Target
} from 'lucide-react';
import { DailyLogModel, UserProfile, WeeklyTaskItem } from '../../../types/glorio';
import { getDocument, saveDocument, queryDocuments } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { VoiceTextarea } from '../../common/VoiceTextarea';
import { NsdrModal } from './NsdrModal';

interface TodayScreenProps {
  user: UserProfile;
  onOpenJourneyStep?: (stepNum: number | string) => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({ user, onOpenJourneyStep }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [logDate, setLogDate] = useState<string>(todayStr);
  const isPastDate = logDate < todayStr;

  const isStage4 = user.currentJourneyStep === 4 || user.anamneseCompleted;

  const [dailyLog, setDailyLog] = useState<DailyLogModel>({
    user_id: user.id,
    log_date: todayStr,
    tempo_sono: 0,
    qualidade_sono: 0,
    qualidade_acordar: 0,
    oracao_acordar: false,
    leitura_biblica: false,
    sol_manha: false,
    treino_ativacao: false,
    agua_500ml_jejum: false,
    sal_limao_jejum: false,
    banheiro_manha: false,
    retencao_hidrica_inflamatoria: false,
    esperou_cafe_60_90: false,
    peso_kg: user.weightProfile?.currentWeight || 84.5,
    cafe_manha: '',
    cafe_macros: '',
    almoco: '',
    almoco_macros: '',
    suplementacao_medicacao: false,
    suplementacao_detalhes: '',
    pausa_10min_nsdr: false,
    atividade: '',
    custom_atividade: '',
    qualificacao_treino: 0,
    nivel_energia: 0,
    anotacoes: '',
    corte_telas_notificacoes: false,
    duplo_suspiro_ciclos: 0,
    duplo_suspiro_concluido: false,
    oracao_entrada_lar: false,
    concluido_at: new Date().toISOString(),
    jantar: '',
    jantar_2_3h_antes_deitar: false,
    jantar_macros: '',
    agua_litros: 0,
    idas_banheiro: 0,
    hidratacao_concentrada_18h: false,
    zero_acucar: false,
    zero_alcool: false,
    oleos_sementes: false,
    farinhas_acucares: false,
    bebidas_industrializadas: false,
    embutidos_frituras: false,
    bateria_manha: 0,
    bateria_tarde: 0,
    bateria_noite: 0,
    foco_manha: 0,
    foco_tarde: 0,
    foco_noite: 0,
    conversa_esposa: false,
    tempo_filhos: false,
    banho_higiene: false,
    zero_telas_1h: false,
    quarto_escuro_fresco: false,
    oracao_leito: false,
    qualificacao_dia: 0,
    retrospectiva: '',
    audit: '',
    biblical_understanding: '',
    reprocessing_result: '',
    day_reflection: '',
    emotions_difficulties: '',
    evitar: '',
    promover: '',
    vitorias_dia: '',
    pontos_melhor: '',
    horario_acordar: '',
    horario_dormir: '',
    wake_time: '',
    sleep_time: '',
    caffeine_delay_90m: false,
    knee_reprocessing_prayer: false,
    warm_light_night: false,
    cool_room_rem: false
  });

  const [openBlocks, setOpenBlocks] = useState<Record<number, boolean>>({ 0: true, 1: false, 2: false, 3: false });
  const [showNsdrModal, setShowNsdrModal] = useState<boolean>(false);
  const [, setSaveStatus] = useState<string>('· Salvo');
  const [dailyTasks, setDailyTasks] = useState<WeeklyTaskItem[]>([]);

  useEffect(() => {
    loadLogForDate(logDate);
  }, [logDate]);

  useEffect(() => {
    async function loadDailyTasks() {
      try {
        const res = await queryDocuments<WeeklyTaskItem>('weekly_tasks', [
          where('user_id', '==', user.id)
        ]);
        if (res.data) {
          const dateTasks = res.data.filter(t => t.scheduled_date === logDate);
          setDailyTasks(dateTasks);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadDailyTasks();
  }, [user.id, logDate]);

  const handleToggleTaskComplete = async (task: WeeklyTaskItem) => {
    if (isPastDate) return;
    const nextCompleted = !task.completed;
    try {
      const updated: WeeklyTaskItem = {
        ...task,
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : undefined
      };
      const res = await saveDocument('weekly_tasks', task.id, updated);
      if (res.success) {
        setDailyTasks(prev => prev.map(t => t.id === task.id ? updated : t));
      }
    } catch (e) {
      alert('Erro ao atualizar tarefa.');
    }
  };

  const handleUpdateTaskNotes = async (task: WeeklyTaskItem, notes: string) => {
    if (isPastDate) return;
    try {
      const updated: WeeklyTaskItem = {
        ...task,
        notes
      };
      const res = await saveDocument('weekly_tasks', task.id, updated);
      if (res.success) {
        setDailyTasks(prev => prev.map(t => t.id === task.id ? updated : t));
      }
    } catch (e) {}
  };

  const loadLogForDate = async (date: string) => {
    const docId = `${user.id}_${date}`;
    const res = await getDocument<DailyLogModel>('daily_logs', docId);
    if (res.data) {
      setDailyLog(res.data);
    } else {
      let carriedEvitar = '';
      try {
        const yesterday = new Date(new Date(date).getTime() - 86400000).toISOString().split('T')[0];
        const prevRes = await getDocument<DailyLogModel>('daily_logs', `${user.id}_${yesterday}`);
        if (prevRes.data?.evitar) {
          carriedEvitar = prevRes.data.evitar;
        }
      } catch (e) {}

      setDailyLog({
        user_id: user.id,
        log_date: date,
        tempo_sono: 0,
        qualidade_sono: 0,
        qualidade_acordar: 0,
        oracao_acordar: false,
        leitura_biblica: false,
        sol_manha: false,
        treino_ativacao: false,
        agua_500ml_jejum: false,
        sal_limao_jejum: false,
        banheiro_manha: false,
        retencao_hidrica_inflamatoria: false,
        esperou_cafe_60_90: false,
        peso_kg: user.weightProfile?.currentWeight || 84.5,
        cafe_manha: '',
        cafe_macros: '',
        almoco: '',
        almoco_macros: '',
        suplementacao_medicacao: false,
        suplementacao_detalhes: '',
        pausa_10min_nsdr: false,
        atividade: '',
        custom_atividade: '',
        qualificacao_treino: 0,
        nivel_energia: 0,
        anotacoes: '',
        corte_telas_notificacoes: false,
        duplo_suspiro_ciclos: 0,
        duplo_suspiro_concluido: false,
        oracao_entrada_lar: false,
        concluido_at: new Date().toISOString(),
        jantar: '',
        jantar_2_3h_antes_deitar: false,
        jantar_macros: '',
        agua_litros: 0,
        idas_banheiro: 0,
        hidratacao_concentrada_18h: false,
        zero_acucar: false,
        zero_alcool: false,
        oleos_sementes: false,
        farinhas_acucares: false,
        bebidas_industrializadas: false,
        embutidos_frituras: false,
        bateria_manha: 0,
        bateria_tarde: 0,
        bateria_noite: 0,
        foco_manha: 0,
        foco_tarde: 0,
        foco_noite: 0,
        conversa_esposa: false,
        tempo_filhos: false,
        banho_higiene: false,
        zero_telas_1h: false,
        quarto_escuro_fresco: false,
        oracao_leito: false,
        qualificacao_dia: 0,
        retrospectiva: '',
        audit: '',
        biblical_understanding: '',
        reprocessing_result: '',
        day_reflection: '',
        emotions_difficulties: '',
        evitar: carriedEvitar,
        promover: '',
        vitorias_dia: '',
        pontos_melhor: '',
        horario_acordar: '',
        horario_dormir: '',
        wake_time: '',
        sleep_time: '',
        caffeine_delay_90m: false,
        knee_reprocessing_prayer: false,
        warm_light_night: false,
        cool_room_rem: false
      });
    }
  };

  const updateLogField = async (field: keyof DailyLogModel, value: any) => {
    if (isPastDate) return;
    const updated = { ...dailyLog, [field]: value };
    setDailyLog(updated);
    setSaveStatus('· Salvando...');
    const docId = `${user.id}_${logDate}`;
    const res = await saveDocument('daily_logs', docId, updated);
    if (!res.error) {
      setSaveStatus('· Salvo');
    } else {
      setSaveStatus('· Erro');
    }
  };

  const renderScaleSection = (title: string, energyField: keyof DailyLogModel, focusField: keyof DailyLogModel) => (
    <div className="bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-3.5 space-y-3">
      <span className="font-bold text-[#CDAE83] uppercase tracking-wider block text-[11px]">
        {title}
      </span>

      {/* Energia */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] uppercase font-bold text-[#94A3B8]">
          <span>Energia (1 a 5)</span>
          <span>{Number(dailyLog[energyField]) > 0 ? `${dailyLog[energyField]} / 5` : 'Não avaliado'}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map(num => (
            <button
              key={num}
              type="button"
              disabled={isPastDate}
              onClick={() => updateLogField(energyField, num)}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                dailyLog[energyField] === num
                  ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12] shadow-md'
                  : 'bg-[#0D0E12] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8]'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Foco */}
      <div className="space-y-1 pt-1">
        <div className="flex justify-between text-[10px] uppercase font-bold text-[#94A3B8]">
          <span>Foco (1 a 5)</span>
          <span>{Number(dailyLog[focusField]) > 0 ? `${dailyLog[focusField]} / 5` : 'Não avaliado'}</span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5].map(num => (
            <button
              key={num}
              type="button"
              disabled={isPastDate}
              onClick={() => updateLogField(focusField, num)}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                dailyLog[focusField] === num
                  ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12] shadow-md'
                  : 'bg-[#0D0E12] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8]'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const toggleBlock = (idx: number) => {
    setOpenBlocks(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] light:bg-white text-[#F8FAFC] light:text-[#0B132B] pb-32">
      
      <div className="max-w-xl mx-auto px-4 pt-4 space-y-4">

        {isPastDate && (
          <div className="bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-2xl p-3 flex items-center gap-2 text-xs text-[#CDAE83]">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Data passada ({logDate}). Registros em modo somente leitura.</span>
          </div>
        )}

        {/* Routine Accordions (Independent) */}
        <div className="space-y-3">
          
          {/* Block 1: Manhã */}
          <div className="bg-[#14161C] light:bg-[#F8F9FA] border border-[#232731] light:border-slate-300 rounded-3xl p-4 transition-all">
            <div 
              onClick={() => toggleBlock(0)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#CDAE83]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
                  Manhã
                </span>
              </div>
              {openBlocks[0] ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
            </div>

            {openBlocks[0] && (
              <div className="mt-4 pt-4 border-t border-[#232731] light:border-slate-300 space-y-4 text-xs">
                
                {/* Horário que acordou */}
                <div className="bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-xs">Horário que Acordou</span>
                  </div>
                  <input
                    type="time"
                    disabled={isPastDate}
                    value={dailyLog.wake_time || dailyLog.horario_acordar || ''}
                    onChange={e => {
                      updateLogField('wake_time', e.target.value);
                      updateLogField('horario_acordar', e.target.value);
                    }}
                    className="w-full bg-[#14161C] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#CDAE83] font-bold text-center"
                  />
                </div>

                {/* (1) Água 500ml Jejum (com sal integral) */}
                <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Droplets className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B]">1. Água 500ml Jejum (com sal integral)</span>
                  </div>
                  <input 
                    type="checkbox" 
                    disabled={isPastDate}
                    checked={dailyLog.agua_500ml_jejum} 
                    onChange={e => updateLogField('agua_500ml_jejum', e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4"
                  />
                </label>

                {/* (2) Exposição ao Sol Matinal */}
                <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Sun className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B]">2. Exposição ao Sol Matinal</span>
                  </div>
                  <input 
                    type="checkbox" 
                    disabled={isPastDate}
                    checked={dailyLog.sol_manha} 
                    onChange={e => updateLogField('sol_manha', e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4"
                  />
                </label>

                {/* (3) Treino de Ativação */}
                <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Dumbbell className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B]">3. Treino de Ativação</span>
                  </div>
                  <input 
                    type="checkbox" 
                    disabled={isPastDate}
                    checked={dailyLog.treino_ativacao} 
                    onChange={e => updateLogField('treino_ativacao', e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4"
                  />
                </label>

                {/* (4) Leitura Bíblica & Trilha (Standardized card matching step 5 pattern) */}
                <div className="bg-[#1C1F26] light:bg-white border border-[#CDAE83]/40 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-bold text-[#CDAE83] uppercase text-[10px]">4. LEITURA BÍBLICA & TRILHA</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[#CDAE83] font-semibold">{dailyLog.leitura_biblica ? 'Concluído' : 'Pendente'}</span>
                      <input 
                        type="checkbox" 
                        disabled={isPastDate}
                        checked={dailyLog.leitura_biblica} 
                        onChange={e => updateLogField('leitura_biblica', e.target.checked)}
                        className="rounded accent-[#CDAE83] w-4 h-4 cursor-pointer"
                        title="Marcar leitura como concluída"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5 mt-1">
                    <span className="text-[11px] font-['Montserrat'] font-semibold text-[#F8FAFC] light:text-[#0B132B] block">
                      Acesse a Trilha Bíblica Diária e registre sua reflexão →
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenJourneyStep) {
                          onOpenJourneyStep('biblical');
                        } else {
                          window.location.hash = 'jornada';
                          window.location.reload();
                        }
                      }}
                      className="w-full py-2.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Abrir Trilha Bíblica</span>
                    </button>
                  </div>
                </div>

                {/* Atraso de cafeína (90 min) */}
                <div className="grid grid-cols-1 gap-2">
                  <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Coffee className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-[11px]">Atraso Cafeína (90 min)</span>
                    </div>
                    <input 
                      type="checkbox" 
                      disabled={isPastDate}
                      checked={dailyLog.caffeine_delay_90m || false} 
                      onChange={e => updateLogField('caffeine_delay_90m', e.target.checked)}
                      className="rounded accent-[#CDAE83] w-4 h-4"
                    />
                  </label>
                </div>

                {/* Tarefas do Dia & Matriz Semanal */}
                <div className="bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-bold text-[#CDAE83] uppercase text-[10px]">Tarefas do Dia & Matriz Semanal</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (onOpenJourneyStep) onOpenJourneyStep('weekly');
                      }}
                      className="text-[10px] text-[#CDAE83] font-bold hover:underline cursor-pointer"
                    >
                      Ver Matriz & Revisão →
                    </button>
                  </div>

                  {dailyTasks.length === 0 ? (
                    <p className="text-[11px] text-[#94A3B8] italic">Nenhuma tarefa agendada para esta data. Adicione na Matriz Semanal.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {(['essencial', 'importante', 'relevante', 'pendencia'] as const).map(quad => {
                        const qTasks = dailyTasks.filter(t => t.quadrant === quad);
                        if (qTasks.length === 0) return null;
                        const quadLabels: Record<string, string> = {
                          essencial: 'Essencial',
                          importante: 'Importante',
                          relevante: 'Relevante',
                          pendencia: 'Pendência'
                        };
                        return (
                          <div key={quad} className="space-y-1.5 bg-[#1C1F26] light:bg-slate-50 p-2.5 rounded-xl border border-[#232731]">
                            <span className="text-[10px] font-bold uppercase text-[#CDAE83] block">{quadLabels[quad]}</span>
                            {qTasks.map(t => (
                              <div key={t.id} className="flex items-start justify-between gap-2 pt-1">
                                <div className="flex items-center gap-2 flex-1">
                                  <input
                                    type="checkbox"
                                    disabled={isPastDate}
                                    checked={t.completed}
                                    onChange={() => handleToggleTaskComplete(t)}
                                    className="rounded accent-[#CDAE83] w-4 h-4 cursor-pointer"
                                  />
                                  <span className={`text-xs font-semibold ${t.completed ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC] light:text-[#0B132B]'}`}>
                                    {t.title}
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  disabled={isPastDate}
                                  value={t.notes || ''}
                                  onChange={e => handleUpdateTaskNotes(t, e.target.value)}
                                  placeholder="Notas..."
                                  className="w-28 bg-[#0D0E12] light:bg-white border border-[#232731] rounded-lg px-2 py-1 text-[10px] text-[#F8FAFC] light:text-[#0B132B] outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* PASSO ATUAL DA JORNADA */}
                <div className="bg-[#1C1F26] light:bg-white border border-[#CDAE83]/40 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-bold text-[#CDAE83] uppercase text-[10px]">PASSO ATUAL DA JORNADA</span>
                    </div>
                    <span className="text-[10px] text-[#CDAE83] font-semibold">Ativo</span>
                  </div>
                  <div className="space-y-1.5 mt-1">
                    <span className="text-[11px] font-['Montserrat'] font-semibold text-[#F8FAFC] light:text-[#0B132B] block">
                      {isStage4 ? 'Etapa 4 · Reprocessamento (Linha do Tempo, Somático e Temático) →' : 'Etapa 2 · Perfil, Rotina Inicial e Anamnese →'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const targetStep = isStage4 ? 4 : 2;
                        if (onOpenJourneyStep) {
                          onOpenJourneyStep(targetStep);
                        } else {
                          window.location.hash = 'jornada';
                          window.location.reload();
                        }
                      }}
                      className="w-full py-2.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <span>Continuar Jornada</span>
                    </button>
                  </div>
                </div>

                {/* (6) Desjejum & Descrição */}
                <VoiceTextarea
                  label="6. Desjejum & Descrição"
                  disabled={isPastDate}
                  value={dailyLog.cafe_manha}
                  onChange={e => updateLogField('cafe_manha', e.target.value)}
                  placeholder="Ex: Ovos mexidos e café preto"
                />

                {/* Evitar & Promover */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Evitar (Recuperado do dia anterior se vazio)</label>
                    <VoiceTextarea
                      disabled={isPastDate}
                      value={dailyLog.evitar || ''}
                      onChange={e => updateLogField('evitar', e.target.value)}
                      placeholder="Ex: Açúcar refinado, farinhas..."
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Promover (Novo dia)</label>
                    <VoiceTextarea
                      disabled={isPastDate}
                      value={dailyLog.promover || ''}
                      onChange={e => updateLogField('promover', e.target.value)}
                      placeholder="Ex: Água com sal, sol matinal..."
                    />
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Block 2: Meio-Dia */}
          <div className="bg-[#14161C] light:bg-[#F8F9FA] border border-[#232731] light:border-slate-300 rounded-3xl p-4 transition-all">
            <div 
              onClick={() => toggleBlock(1)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#CDAE83]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
                  Meio-Dia
                </span>
              </div>
              {openBlocks[1] ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
            </div>

            {openBlocks[1] && (
              <div className="mt-4 pt-4 border-t border-[#232731] light:border-slate-300 space-y-3 text-xs">
                <VoiceTextarea
                  label="Almoço & Macros"
                  disabled={isPastDate}
                  value={dailyLog.almoco}
                  onChange={e => updateLogField('almoco', e.target.value)}
                  placeholder="Ex: Frango grelhado e salada"
                />
                <div className="bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-4 h-4 text-[#CDAE83]" />
                    <div>
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] block">Pausa 10 min / NSDR (Descanso Profundo)</span>
                      <span className="text-[10px] text-[#CDAE83] font-semibold">
                        {dailyLog.pausa_10min_nsdr ? 'Concluído hoje' : 'Pendente'}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNsdrModal(true)}
                    className="py-2 px-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[10px] uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer"
                  >
                    {dailyLog.pausa_10min_nsdr ? 'Repetir NSDR' : 'Iniciar NSDR'}
                  </button>
                </div>

                <div className="pt-2">
                  {renderScaleSection('Energia & Foco · Manhã', 'bateria_manha', 'foco_manha')}
                </div>
              </div>
            )}
          </div>

          {/* Block 3: Fim do Dia */}
          <div className="bg-[#14161C] light:bg-[#F8F9FA] border border-[#232731] light:border-slate-300 rounded-3xl p-4 transition-all">
            <div 
              onClick={() => toggleBlock(2)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#CDAE83]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
                  Fim do Dia
                </span>
              </div>
              {openBlocks[2] ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
            </div>

            {openBlocks[2] && (
              <div className="mt-4 pt-4 border-t border-[#232731] light:border-slate-300 space-y-3 text-xs">
                <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Heart className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-xs">Oração na Entrada do Lar</span>
                  </div>
                  <input 
                    type="checkbox" 
                    disabled={isPastDate}
                    checked={dailyLog.oracao_entrada_lar} 
                    onChange={e => updateLogField('oracao_entrada_lar', e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <Wind className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-xs">Ciclos de Duplo Suspiro Fisiológico</span>
                  </div>
                  <input 
                    type="checkbox" 
                    disabled={isPastDate}
                    checked={dailyLog.duplo_suspiro_concluido} 
                    onChange={e => updateLogField('duplo_suspiro_concluido', e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4"
                  />
                </label>

                <div className="pt-2">
                  {renderScaleSection('Energia & Foco · Tarde', 'bateria_tarde', 'foco_tarde')}
                </div>
              </div>
            )}
          </div>

          {/* Block 4: Noite */}
          <div className="bg-[#14161C] light:bg-[#F8F9FA] border border-[#232731] light:border-slate-300 rounded-3xl p-4 transition-all">
            <div 
              onClick={() => toggleBlock(3)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#CDAE83]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
                  Noite
                </span>
              </div>
              {openBlocks[3] ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
            </div>

            {openBlocks[3] && (
              <div className="mt-4 pt-4 border-t border-[#232731] light:border-slate-300 space-y-4 text-xs">
                
                {/* Horário que está indo dormir */}
                <div className="bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-4 h-4 text-[#CDAE83]" />
                    <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-xs">Horário que Está Indo Dormir</span>
                  </div>
                  <input
                    type="time"
                    disabled={isPastDate}
                    value={dailyLog.sleep_time || dailyLog.horario_dormir || ''}
                    onChange={e => {
                      updateLogField('sleep_time', e.target.value);
                      updateLogField('horario_dormir', e.target.value);
                    }}
                    className="w-full bg-[#14161C] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#CDAE83] font-bold text-center"
                  />
                </div>

                {/* Marcadores discretos de luz quente e ambiente fresco / sono REM */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Sun className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-[11px]">Luz Quente Noturna</span>
                    </div>
                    <input 
                      type="checkbox" 
                      disabled={isPastDate}
                      checked={dailyLog.warm_light_night || false} 
                      onChange={e => updateLogField('warm_light_night', e.target.checked)}
                      className="rounded accent-[#CDAE83] w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Wind className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-[11px]">Quarto Fresco (18-20°C / REM)</span>
                    </div>
                    <input 
                      type="checkbox" 
                      disabled={isPastDate}
                      checked={dailyLog.cool_room_rem || false} 
                      onChange={e => updateLogField('cool_room_rem', e.target.checked)}
                      className="rounded accent-[#CDAE83] w-4 h-4"
                    />
                  </label>
                </div>

                <VoiceTextarea
                  label="Jantar & Horário"
                  disabled={isPastDate}
                  value={dailyLog.jantar}
                  onChange={e => updateLogField('jantar', e.target.value)}
                  placeholder="Ex: Salmão e aspargos"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Lock className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-[11px]">Zero Telas 1h antes</span>
                    </div>
                    <input 
                      type="checkbox" 
                      disabled={isPastDate}
                      checked={dailyLog.zero_telas_1h} 
                      onChange={e => updateLogField('zero_telas_1h', e.target.checked)}
                      className="rounded accent-[#CDAE83] w-4 h-4"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-[#1C1F26] light:bg-white p-3 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Heart className="w-4 h-4 text-[#CDAE83]" />
                      <span className="font-semibold text-[#F8FAFC] light:text-[#0B132B] text-[11px]">Oração no Leito</span>
                    </div>
                    <input 
                      type="checkbox" 
                      disabled={isPastDate}
                      checked={dailyLog.oracao_leito} 
                      onChange={e => updateLogField('oracao_leito', e.target.checked)}
                      className="rounded accent-[#CDAE83] w-4 h-4"
                    />
                  </label>
                </div>

                {/* Relato do Dia & Emoções */}
                <div className="space-y-4 pt-2 border-t border-[#232731] light:border-slate-300">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Relato do Dia & Emoções</h4>

                  {renderScaleSection('Energia & Foco · Noite', 'bateria_noite', 'foco_noite')}

                  {/* Water and Bathroom with -, + buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase font-bold text-[#94A3B8]">Água (L)</label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isPastDate}
                          onClick={() => updateLogField('agua_litros', Math.max(0, Number(((dailyLog.agua_litros || 0) - 0.5).toFixed(1))))}
                          className="px-2.5 py-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#CDAE83] cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="10"
                          disabled={isPastDate}
                          value={dailyLog.agua_litros || 0}
                          onChange={e => updateLogField('agua_litros', parseFloat(e.target.value) || 0)}
                          className="w-full bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#CDAE83] font-bold text-center"
                        />
                        <button
                          type="button"
                          disabled={isPastDate}
                          onClick={() => updateLogField('agua_litros', Number(((dailyLog.agua_litros || 0) + 0.5).toFixed(1)))}
                          className="px-2.5 py-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#CDAE83] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase font-bold text-[#94A3B8]">Idas ao Banheiro</label>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isPastDate}
                          onClick={() => updateLogField('idas_banheiro', Math.max(0, (dailyLog.idas_banheiro || 0) - 1))}
                          className="px-2.5 py-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#CDAE83] cursor-pointer"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="0"
                          max="20"
                          disabled={isPastDate}
                          value={dailyLog.idas_banheiro || 0}
                          onChange={e => updateLogField('idas_banheiro', parseInt(e.target.value, 10) || 0)}
                          className="w-full bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#CDAE83] font-bold text-center"
                        />
                        <button
                          type="button"
                          disabled={isPastDate}
                          onClick={() => updateLogField('idas_banheiro', (dailyLog.idas_banheiro || 0) + 1)}
                          className="px-2.5 py-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#CDAE83] cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Nível de sono do dia e somatização */}
                  <VoiceTextarea
                    label="Nível de sono do dia e somatização (dores, mal-estar, etc.)"
                    disabled={isPastDate}
                    value={dailyLog.anotacoes || ''}
                    onChange={e => updateLogField('anotacoes', e.target.value)}
                    placeholder="Relate qualidade do sono, dores musculares ou sensações físicas..."
                  />

                  {/* Relato / Retrospectiva */}
                  <VoiceTextarea
                    label="Relato / Retrospectiva"
                    disabled={isPastDate}
                    value={dailyLog.retrospectiva || ''}
                    onChange={e => updateLogField('retrospectiva', e.target.value)}
                    placeholder="Como foi o dia em termos de autogoverno?"
                  />

                  {/* Vitórias do Dia */}
                  <VoiceTextarea
                    label="Vitórias do Dia"
                    disabled={isPastDate}
                    value={dailyLog.vitorias_dia || ''}
                    onChange={e => updateLogField('vitorias_dia', e.target.value)}
                    placeholder="Relate de forma completa as vitórias, avanços e atitudes de autogoverno do dia..."
                  />

                  {/* Pontos de Melhor */}
                  <VoiceTextarea
                    label="Pontos de Melhor"
                    disabled={isPastDate}
                    value={dailyLog.pontos_melhor || ''}
                    onChange={e => updateLogField('pontos_melhor', e.target.value)}
                    placeholder="Relate de forma completa as dificuldades, emoções, descontroles, gatilhos e reações do dia..."
                  />
                </div>

              </div>
            )}
          </div>

        </div>

      </div>

      {showNsdrModal && (
        <NsdrModal
          user={user}
          logDate={logDate}
          onComplete={() => {
            setDailyLog(prev => ({ ...prev, pausa_10min_nsdr: true }));
            setShowNsdrModal(false);
          }}
          onClose={() => setShowNsdrModal(false)}
        />
      )}
    </div>
  );
};
