/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, CheckCircle2, Plus, Calendar, Sparkles, RefreshCw, Target, Trash2, Check, ArrowRight
} from 'lucide-react';
import { UserProfile, WeeklyTaskItem, DecisionQuadrant, SundayReviewRecord, MasterPlanModel } from '../../../types/glorio';
import { queryDocuments, saveDocument, deleteDocumentRecord } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { calculateWeeklyTransition, processSundayReview } from '../../../lib/weeklyTasksEngine';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface WeeklyDecisionMatrixScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const WeeklyDecisionMatrixScreen: React.FC<WeeklyDecisionMatrixScreenProps> = ({ user, onBack }) => {
  const [tasks, setTasks] = useState<WeeklyTaskItem[]>([]);
  const [masterPlan, setMasterPlan] = useState<MasterPlanModel | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string>('');

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskQuadrant, setNewTaskQuadrant] = useState<DecisionQuadrant>('essencial');
  const [newTaskNotes, setNewTaskNotes] = useState<string>('');
  const [newTaskGoalId, setNewTaskGoalId] = useState<string>('');

  // Sunday review modal state
  const [showSundayModal, setShowSundayModal] = useState<boolean>(false);
  const [replannedNotes, setReplannedNotes] = useState<string>('');

  const todayStr = new Date().toISOString().split('T')[0];
  // Calculate current week key (e.g. YYYY-Www or YYYY-MM-DD of current Sunday)
  const currDate = new Date();
  const sunday = new Date(currDate.setDate(currDate.getDate() - currDate.getDay()));
  const weekKey = sunday.toISOString().split('T')[0];

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const tasksRes = await queryDocuments<WeeklyTaskItem>('weekly_tasks', [
          where('user_id', '==', user.id)
        ]);
        if (tasksRes.data) {
          const weekTasks = tasksRes.data.filter(t => t.week_key === weekKey);
          const transition = calculateWeeklyTransition(weekTasks, weekKey, user.id);
          setTasks(transition.tasks);
        }

        const planRes = await queryDocuments<MasterPlanModel>('master_plans', [
          where('user_id', '==', user.id)
        ]);
        if (planRes.data && planRes.data.length > 0) {
          setMasterPlan(planRes.data[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user.id, weekKey]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    try {
      const taskId = `task_${user.id}_${Date.now()}`;
      const newItem: WeeklyTaskItem = {
        id: taskId,
        user_id: user.id,
        week_key: weekKey,
        scheduled_date: todayStr,
        quadrant: newTaskQuadrant,
        title: newTaskTitle.trim(),
        notes: newTaskNotes.trim() || undefined,
        completed: false,
        goal_id: newTaskGoalId || undefined
      };
      const res = await saveDocument('weekly_tasks', taskId, newItem);
      if (res.success) {
        setTasks(prev => [...prev, newItem]);
        setNewTaskTitle('');
        setNewTaskNotes('');
        setSaveStatus('Tarefa adicionada à Matriz.');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (e) {
      setSaveStatus('Erro ao criar tarefa.');
    }
  };

  const handleToggleComplete = async (task: WeeklyTaskItem) => {
    const nextCompleted = !task.completed;
    try {
      const updated: WeeklyTaskItem = {
        ...task,
        completed: nextCompleted,
        completed_at: nextCompleted ? new Date().toISOString() : undefined
      };
      const res = await saveDocument('weekly_tasks', task.id, updated);
      if (res.success) {
        setTasks(prev => prev.map(t => t.id === task.id ? updated : t));
      } else {
        setSaveStatus('Erro ao atualizar tarefa.');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (e) {
      setSaveStatus('Erro ao atualizar tarefa.');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      await deleteDocumentRecord('weekly_tasks', taskId);
      setTasks(prev => prev.filter(t => t.id !== taskId));
    } catch (e) {
      setSaveStatus('Erro ao excluir tarefa.');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleProcessSundayReview = async () => {
    try {
      const { review, updatedTasks } = await processSundayReview(user.id, weekKey, tasks, replannedNotes);
      await saveDocument('sunday_reviews', review.id!, review);
      for (const t of updatedTasks) {
        if (t.id) {
          await saveDocument('weekly_tasks', t.id, t);
        }
      }
      setTasks(updatedTasks);
      setShowSundayModal(false);
      setSaveStatus('Revisão Dominical concluída e ciclo replanejado.');
      setTimeout(() => setSaveStatus(''), 4000);
    } catch (e) {
      setSaveStatus('Erro ao processar Revisão Dominical.');
      setTimeout(() => setSaveStatus(''), 4000);
    }
  };

  const quadrants: { key: DecisionQuadrant; title: string; subtitle: string; color: string }[] = [
    { key: 'essencial', title: 'Essencial', subtitle: 'Alto impacto e urgência imediata', color: 'border-emerald-500/40 text-emerald-400' },
    { key: 'importante', title: 'Importante', subtitle: 'Alto impacto, menor urgência', color: 'border-[#CDAE83]/40 text-[#CDAE83]' },
    { key: 'relevante', title: 'Relevante', subtitle: 'Manutenção e suporte operacional', color: 'border-blue-500/40 text-blue-400' },
    { key: 'pendencia', title: 'Pendência', subtitle: 'Acúmulos e débitos da semana', color: 'border-amber-500/40 text-amber-400' },
  ];

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          MATRIZ DE DECISÃO SEMANAL
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSundayModal(true)}
            className="px-3 py-1.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer flex items-center gap-1.5 shadow"
          >
            <Sparkles className="w-3.5 h-3.5" /> Revisão
          </button>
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
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {saveStatus && (
          <div className="p-3 bg-[#CDAE83]/20 border border-[#CDAE83] rounded-xl text-xs text-[#CDAE83] text-center font-semibold">
            {saveStatus}
          </div>
        )}

        {/* Task Creation Form */}
        <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-3 shadow-sm">
          <h2 className="text-xs font-bold uppercase text-[#CDAE83] tracking-widest flex items-center gap-2">
            <Plus className="w-4 h-4" /> Adicionar Tarefa à Matriz
          </h2>
          <form onSubmit={handleCreateTask} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Título da Tarefa</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  placeholder="Ex: Concluir módulo de reprocessamento..."
                  required
                  className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Quadrante</label>
                <select
                  value={newTaskQuadrant}
                  onChange={e => setNewTaskQuadrant(e.target.value as DecisionQuadrant)}
                  className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                >
                  <option value="essencial">Essencial</option>
                  <option value="importante">Importante</option>
                  <option value="relevante">Relevante</option>
                  <option value="pendencia">Pendência</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Observações / Notas</label>
                <input
                  type="text"
                  value={newTaskNotes}
                  onChange={e => setNewTaskNotes(e.target.value)}
                  placeholder="Detalhes opcionais..."
                  className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                />
              </div>
              {masterPlan && masterPlan.goals && masterPlan.goals.length > 0 && (
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Vincular a Meta do Plano Mestre</label>
                  <select
                    value={newTaskGoalId}
                    onChange={e => setNewTaskGoalId(e.target.value)}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                  >
                    <option value="">Nenhuma meta vinculada</option>
                    {masterPlan.goals.map(g => (
                      <option key={g.id} value={g.id}>{g.title}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Registar Tarefa Semanal
            </button>
          </form>
        </div>

        {/* 4 Quadrants Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quadrants.map(q => {
            const quadrantTasks = tasks.filter(t => t.quadrant === q.key);
            return (
              <div key={q.key} className={`bg-[#14161C] light:bg-white border rounded-2xl p-4 space-y-3 ${q.color}`}>
                <div className="flex justify-between items-start border-b border-[#232731] pb-2">
                  <div>
                    <h3 className="text-xs font-bold font-['Montserrat'] uppercase">{q.title}</h3>
                    <p className="text-[10px] text-[#94A3B8]">{q.subtitle}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#1C1F26] rounded-full text-[10px] font-bold text-[#CDAE83]">
                    {quadrantTasks.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {quadrantTasks.length === 0 ? (
                    <p className="text-[11px] text-[#94A3B8] italic py-2">Nenhuma tarefa neste quadrante.</p>
                  ) : (
                    quadrantTasks.map(t => (
                      <div key={t.id} className={`p-3 rounded-xl border flex items-start justify-between gap-2 transition-all ${t.completed ? 'bg-[#1C1F26]/50 border-emerald-900/40 opacity-60' : 'bg-[#1C1F26] border-[#232731]'}`}>
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={t.completed}
                              onChange={() => handleToggleComplete(t)}
                              className="rounded accent-[#CDAE83] w-4 h-4 cursor-pointer"
                            />
                            <span className={`text-xs font-semibold ${t.completed ? 'line-through text-[#94A3B8]' : 'text-[#F8FAFC] light:text-[#0B132B]'}`}>
                              {t.title}
                            </span>
                          </div>
                          {t.notes && <p className="text-[10px] text-[#94A3B8] pl-6">{t.notes}</p>}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(t.id)}
                          className="text-[#94A3B8] hover:text-red-400 p-1 cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Sunday Review Modal */}
        {showSundayModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#232731] pb-3">
                <h3 className="text-xs font-bold font-['Montserrat'] uppercase text-[#CDAE83]">Revisão Dominical & Replanejamento</h3>
                <button type="button" onClick={() => setShowSundayModal(false)} className="text-[#94A3B8] hover:text-[#F8FAFC] text-sm">✕</button>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                A Revisão Dominical consolida as pendências da semana e permite replanejar o ciclo para definir as prioridades de segunda-feira.
              </p>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Notas de Replanejamento</label>
                <textarea
                  value={replannedNotes}
                  onChange={e => setReplannedNotes(e.target.value)}
                  placeholder="O que será ajustado para a próxima semana..."
                  rows={4}
                  className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSundayModal(false)}
                  className="flex-1 py-3 bg-[#1C1F26] text-[#94A3B8] font-bold text-xs uppercase rounded-xl border border-[#232731] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleProcessSundayReview}
                  className="flex-1 py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow"
                >
                  Processar Revisão
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
