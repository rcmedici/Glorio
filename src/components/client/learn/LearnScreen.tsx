/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Search, Filter, CheckCircle2, Play, ExternalLink, Shield, Sparkles, X, Check
} from 'lucide-react';
import { UserProfile, LearningModuleItem, LearningProgressRecord } from '../../../types/glorio';
import { getGuideVideos, GlobalSettings, getGlobalSettings } from '../../../lib/globalSettings';
import { getUserLearningProgress, saveUserLearningProgress } from '../../../lib/learningProgress';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface LearnScreenProps {
  user: UserProfile;
  onBack?: () => void;
}

export const LearnScreen: React.FC<LearnScreenProps> = ({ user, onBack }) => {
  const [modules, setModules] = useState<LearningModuleItem[]>([]);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  const [selectedStage, setSelectedStage] = useState<string>('all');
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalModule, setActiveModalModule] = useState<LearningModuleItem | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const videos = await getGuideVideos();
        // Map guide videos / help items to LearningModuleItem
        const mapped: LearningModuleItem[] = (videos || []).map((v: any, index: number) => ({
          id: v.id || `mod_${index}`,
          stage_number: Number(v.stage_number || v.stage || 1),
          age_range: v.age_range || 'Geral',
          theme: v.theme || v.screen || 'Fundamentos',
          explanatory_text: v.description || v.text || 'Instruções fundamentais do método e governança 3P.',
          video_url: v.url || '',
          opening_mode: 'modal'
        }));

        if (mapped.length === 0) {
          // Fallback default modules if none configured
          mapped.push(
            {
              id: 'mod_1',
              stage_number: 1,
              age_range: 'Adultos',
              theme: 'Governança 3P',
              explanatory_text: 'Princípios fundamentais de reprocessamento e autogoverno.',
              video_url: '',
              opening_mode: 'modal'
            },
            {
              id: 'mod_2',
              stage_number: 2,
              age_range: 'Geral',
              theme: 'Rotina Matinal',
              explanatory_text: 'Execução correta da hidratação em jejum, sol matinal e treino de ativação.',
              video_url: '',
              opening_mode: 'modal'
            }
          );
        }

        setModules(mapped);

        const progRecords = await getUserLearningProgress(user.id);
        const progMap: Record<string, boolean> = {};
        progRecords.forEach(r => {
          if (r.completed) progMap[r.module_id] = true;
        });
        setProgress(progMap);
      } catch (e) {
        console.error(e);
      }
    }
    loadData();
  }, [user.id]);

  const handleToggleComplete = async (moduleId: string) => {
    const nextVal = !progress[moduleId];
    setProgress(prev => ({ ...prev, [moduleId]: nextVal }));
    await saveUserLearningProgress(user.id, moduleId, nextVal);
  };

  const filteredModules = modules.filter(m => {
    if (selectedStage !== 'all' && String(m.stage_number) !== selectedStage) return false;
    if (selectedTheme !== 'all' && m.theme !== selectedTheme) return false;
    if (searchQuery.trim() && !m.theme.toLowerCase().includes(searchQuery.toLowerCase()) && !m.explanatory_text.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const uniqueThemes = Array.from(new Set(modules.map(m => m.theme)));

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          APRENDA & CENTRAL DE CONTEÚDO
        </span>
        {onBack ? (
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
        ) : <div />}
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">

        {/* Filters & Search */}
        <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 p-4 rounded-2xl space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Pesquisar por tema ou conteúdo..."
              className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl pl-9 pr-3 py-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B] outline-none focus:border-[#CDAE83]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Filtrar por Etapa</label>
              <select
                value={selectedStage}
                onChange={e => setSelectedStage(e.target.value)}
                className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2 text-xs text-[#F8FAFC] light:text-[#0B132B]"
              >
                <option value="all">Todas as Etapas</option>
                <option value="1">Etapa 1</option>
                <option value="2">Etapa 2</option>
                <option value="3">Etapa 3</option>
                <option value="4">Etapa 4</option>
                <option value="5">Etapa 5</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Filtrar por Tema</label>
              <select
                value={selectedTheme}
                onChange={e => setSelectedTheme(e.target.value)}
                className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2 text-xs text-[#F8FAFC] light:text-[#0B132B]"
              >
                <option value="all">Todos os Temas</option>
                {uniqueThemes.map(th => (
                  <option key={th} value={th}>{th}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Modules List */}
        <div className="space-y-3">
          {filteredModules.length === 0 ? (
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-2xl p-8 text-center text-xs text-[#94A3B8]">
              Nenhum módulo encontrado para os filtros selecionados.
            </div>
          ) : (
            filteredModules.map(mod => {
              const isCompleted = progress[mod.id] || false;
              return (
                <div 
                  key={mod.id} 
                  className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-3 hover:border-[#CDAE83] transition-all"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold uppercase text-[#CDAE83]">Etapa {mod.stage_number} · {mod.theme}</span>
                    <span className="bg-[#1C1F26] light:bg-slate-100 text-[#94A3B8] px-2 py-0.5 rounded-full">{mod.age_range || 'Geral'}</span>
                  </div>

                  <p className="text-xs text-[#F8FAFC] light:text-[#0B132B] font-semibold leading-relaxed">
                    {mod.explanatory_text}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#232731] light:border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        if (mod.video_url && mod.opening_mode === 'inline') {
                          window.open(mod.video_url, '_blank');
                        } else {
                          setActiveModalModule(mod);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#CDAE83] hover:underline cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{mod.video_url ? 'Assistir / Abrir Módulo' : 'Ler Conteúdo'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleComplete(mod.id)}
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-1.5 cursor-pointer ${isCompleted ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900' : 'bg-[#1C1F26] text-[#94A3B8] border border-[#232731]'}`}
                    >
                      {isCompleted ? <><Check className="w-3 h-3" /> Concluído</> : 'Marcar Concluído'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Module Detail Modal */}
        {activeModalModule && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-[#232731] pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#CDAE83]">Etapa {activeModalModule.stage_number}</span>
                  <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">{activeModalModule.theme}</h3>
                </div>
                <button type="button" onClick={() => setActiveModalModule(null)} className="text-[#94A3B8] hover:text-[#F8FAFC] text-sm">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Video Player / Hiding player if no video */}
              {activeModalModule.video_url && activeModalModule.video_url.trim().length > 0 ? (
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-[#232731]">
                  <iframe
                    src={activeModalModule.video_url.replace('watch?v=', 'embed/')}
                    title={activeModalModule.theme}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              ) : null}

              <div className="space-y-2 text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed">
                <p className="whitespace-pre-line text-[#F8FAFC] light:text-[#0B132B]">{activeModalModule.explanatory_text}</p>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#232731]">
                <button
                  type="button"
                  onClick={() => {
                    handleToggleComplete(activeModalModule.id);
                    setActiveModalModule(null);
                  }}
                  className="px-4 py-2.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Concluir Módulo
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
