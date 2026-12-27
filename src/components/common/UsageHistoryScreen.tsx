/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Wind, Calendar, Shield, Trophy, CheckCircle2, BookOpen, Brain, FileText, Smile } from 'lucide-react';
import { UserProfile, DailyLogModel, CrisisRecord } from '../../types/glorio';
import { queryDocuments } from '../../lib/repository';
import { where } from 'firebase/firestore';

interface UsageHistoryScreenProps {
  user: UserProfile;
  targetUserId?: string;
}

export const UsageHistoryScreen: React.FC<UsageHistoryScreenProps> = ({ user, targetUserId }) => {
  const [filter, setFilter] = useState('Todos');
  const [period, setPeriod] = useState('30d');
  const [historyItems, setHistoryItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const activeUserId = targetUserId || user.id;

  useEffect(() => {
    async function loadHistory() {
      setLoading(true);
      const items: any[] = [];

      // Query daily_logs
      const logsRes = await queryDocuments<DailyLogModel>('daily_logs', [
        where('user_id', '==', activeUserId)
      ]);

      if (logsRes.data) {
        logsRes.data.forEach(log => {
          const dateStr = log.log_date || 'Hoje';
          
          items.push({
            id: `log_${log.id}`,
            date: dateStr,
            time: '06:00',
            category: 'Rotina',
            title: `Aterrisagem Matinal & H+ (${log.log_date})`,
            desc: `Sono: ${log.tempo_sono || 7.5}h · Água jejum: ${log.agua_500ml_jejum ? 'Sim' : 'Não'} · Sol: ${log.sol_manha ? 'Sim' : 'Não'}`
          });

          if (log.biblical_understanding) {
            items.push({
              id: `log_bib_${log.id}`,
              date: dateStr,
              time: '07:00',
              category: 'Hoje',
              title: 'Leitura Bíblica & Entendimento',
              desc: log.biblical_understanding
            });
          }

          if (log.reprocessing_result) {
            items.push({
              id: `log_rep_${log.id}`,
              date: dateStr,
              time: '14:00',
              category: 'Hoje',
              title: 'Resultado do Reprocessamento Emocional',
              desc: log.reprocessing_result
            });
          }

          if (log.day_reflection || log.retrospectiva) {
            items.push({
              id: `log_ref_${log.id}`,
              date: dateStr,
              time: '21:00',
              category: 'Hoje',
              title: 'Relato do Dia & Retrospectiva',
              desc: log.day_reflection || log.retrospectiva
            });
          }

          if (log.emotions_difficulties) {
            items.push({
              id: `log_emo_${log.id}`,
              date: dateStr,
              time: '19:30',
              category: 'Hoje',
              title: 'Emoções & Dificuldades Registradas',
              desc: log.emotions_difficulties
            });
          }
        });
      }

      // Query crises collection
      const crisesRes = await queryDocuments<CrisisRecord>('crises', [
        where('user_id', '==', activeUserId)
      ]);

      if (crisesRes.data) {
        crisesRes.data.forEach(c => {
          const stepNum = c.current_step || 1;
          const isCompleted = c.completion_status === 'concluida';
          const badgeText = isCompleted ? 'Concluída (4/4)' : `Interrompida (Etapa ${stepNum}/4)`;

          items.push({
            id: `crisis_${c.id}`,
            date: c.log_date || 'Recente',
            time: new Date(c.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            category: 'Crises',
            title: `Protocolo de Crise · ${c.status === 'ocorrida' ? 'A crise já aconteceu' : 'Preciso me preparar'}`,
            badge: badgeText,
            desc: c.description,
            ai_command: c.ai_command,
            post_feedback: c.post_execution_feedback,
            post_state: c.post_execution_state,
            ai_interactions: c.ai_interactions || []
          });
        });
      }

      // Query moments
      const momentsRes = await queryDocuments<any>('moments', [
        where('user_id', '==', activeUserId)
      ]);

      if (momentsRes.data) {
        momentsRes.data.forEach(m => {
          items.push({
            id: `moment_${m.id}`,
            date: m.date || 'Recente',
            time: m.time || '12:00',
            category: 'Momentos',
            title: `Momento / Estopim (${m.type || 'vitória'})`,
            desc: m.description || m.context || 'Registro somático'
          });
        });
      }

      setHistoryItems(items);
      setLoading(false);
    }
    loadHistory();
  }, [targetUserId, user]);

  const filteredItems = filter === 'Todos' 
    ? historyItems 
    : historyItems.filter(item => item.category.toLowerCase() === filter.toLowerCase());

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">Histórico de Uso & Crises</h1>
          <span className="text-[10px] text-[#CDAE83] font-semibold">· Registros Criptografados</span>
        </div>
        <div className="flex gap-1.5">
          {['7d', '30d', 'Tudo'].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                period === p ? 'bg-[#CDAE83] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['Todos', 'Rotina', 'Crises', 'Momentos', 'Hoje', 'Jornada'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`py-2 px-4 rounded-xl border text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Timeline List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-10 text-xs text-[#94A3B8]">Carregando histórico...</div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-10 text-xs text-[#94A3B8]">Nenhum registro encontrado para esta categoria.</div>
          ) : (
            filteredItems.map((item) => {
              const isExpanded = expandedId === item.id;
              const hasAi = item.ai_interactions && item.ai_interactions.length > 0;
              const isCrisis = item.category === 'Crises';

              return (
                <div key={item.id} className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 shadow-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
                    <span className="font-semibold text-[#CDAE83]">{item.date} · {item.time}</span>
                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${item.badge.includes('Concluída') ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800' : 'bg-amber-950/60 text-amber-300 border border-amber-800'}`}>
                          {item.badge}
                        </span>
                      )}
                      <span className="bg-[#1C1F26] border border-[#232731] px-2 py-0.5 rounded-md font-medium text-[#CDAE83]">
                        {item.category}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                    {item.title}
                  </h3>

                  <div className="space-y-1.5 text-xs text-[#94A3B8]">
                    <div>
                      <strong className="text-slate-300">Relato Inicial:</strong> {item.desc}
                    </div>

                    {item.ai_command && (
                      <div className="bg-[#CDAE83]/10 border border-[#CDAE83]/30 p-2.5 rounded-xl text-amber-200">
                        <strong className="text-[#CDAE83] block text-[10px] uppercase font-bold">Comando de Execução (IA):</strong>
                        <span>{item.ai_command}</span>
                      </div>
                    )}

                    {item.post_feedback && (
                      <div className="bg-[#1C1F26] p-2.5 rounded-xl border border-[#232731]">
                        <strong className="text-slate-300 block text-[10px] uppercase font-bold">Retorno Pós-Execução:</strong>
                        <p>{item.post_feedback}</p>
                        {item.post_state && (
                          <span className="inline-block mt-1 text-[10px] text-[#CDAE83] font-semibold">
                            Nota de Regulação: {item.post_state} / 5
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {hasAi && (
                    <div className="pt-2 border-t border-[#232731] mt-2">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : item.id)}
                        className="w-full flex items-center justify-between text-xs text-[#CDAE83] font-semibold py-1 hover:underline cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5">
                          <Wind className="w-3.5 h-3.5" />
                          <span>Interações e Esclarecimentos com IA ({item.ai_interactions.length})</span>
                        </span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>

                      {isExpanded && (
                        <div className="mt-3 space-y-2.5 bg-[#1C1F26] p-3 rounded-2xl border border-[#232731]">
                          {item.ai_interactions.map((ai: any, i: number) => (
                            <div key={i} className={`text-xs p-2.5 rounded-xl ${ai.role === 'user' ? 'bg-[#14161C] text-slate-200 ml-4' : 'bg-[#CDAE83]/10 text-amber-200 mr-4 border border-[#CDAE83]/30'}`}>
                              <span className="font-bold block text-[10px] text-[#CDAE83] mb-0.5">{ai.role === 'user' ? 'Você' : 'Mentor IA'}</span>
                              <span>{ai.content}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
