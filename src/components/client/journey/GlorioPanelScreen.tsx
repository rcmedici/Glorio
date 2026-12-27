/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shield, Save, TrendingUp, Calendar, Award, Target, Sparkles
} from 'lucide-react';
import { UserProfile, MasterPlanModel, CycleReviewKpi } from '../../../types/glorio';
import { saveDocument, queryDocuments } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { logAuditEvent } from '../../../lib/logger';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface GlorioPanelScreenProps {
  user: UserProfile;
  onBack: () => void;
  onUserUpdated?: (updated: UserProfile) => void;
}

export const GlorioPanelScreen: React.FC<GlorioPanelScreenProps> = ({ user, onBack, onUserUpdated }) => {
  const [activeTab, setActiveTab] = useState<'painel' | 'plano_mestre' | 'revisoes' | 'metanoia'>('painel');
  const [saveStatus, setSaveStatus] = useState<string>('');

  const [masterPlan, setMasterPlan] = useState<MasterPlanModel>({
    user_id: user.id,
    annual_purpose_text: '',
    objectives: [],
    goals: [],
    tasks: [],
    alliance_artifacts: {
      fixed_cost: 0,
      sanitization: '',
      peace_reserve: 0,
      compensatory_cut: ''
    },
    cycle_completed: false,
    metanoia_verified: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  });

  const [reviewType, setReviewType] = useState<'diaria' | 'semanal' | 'mensal' | 'trimestral' | 'anual'>('semanal');
  const [adherenceScore, setAdherenceScore] = useState<number>(85);
  const [energyScore, setEnergyScore] = useState<number>(8);
  const [reviewNotes, setReviewNotes] = useState<string>('');
  const [, setKpiList] = useState<CycleReviewKpi[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const planRes = await queryDocuments<MasterPlanModel>('master_plans', [where('user_id', '==', user.id)]);
        if (planRes.data && planRes.data.length > 0) {
          setMasterPlan(planRes.data[0]);
        }
        const kpiRes = await queryDocuments<CycleReviewKpi>('cycle_kpis', [where('user_id', '==', user.id)]);
        if (kpiRes.data) {
          setKpiList(kpiRes.data);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadData();
  }, [user.id]);

  const handleSaveMasterPlan = async () => {
    try {
      const docId = masterPlan.id || `${user.id}_master_plan`;
      const payload = {
        ...masterPlan,
        id: docId,
        updated_at: new Date().toISOString()
      };
      const res = await saveDocument('master_plans', docId, payload);
      if (res.success) {
        setMasterPlan(prev => ({ ...prev, id: docId }));
        setSaveStatus('Plano Mestre salvo com sucesso.');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (e) {
      setSaveStatus('Erro ao salvar Plano Mestre.');
    }
  };

  const handleSaveReview = async () => {
    try {
      const newKpi: CycleReviewKpi = {
        user_id: user.id,
        cycle_number: (user.cycle_completed_count || 0) + 1,
        review_date: new Date().toISOString(),
        adherence_score: adherenceScore,
        energy_score: energyScore,
        notes: reviewNotes,
        created_at: new Date().toISOString()
      };
      const res = await saveDocument('cycle_kpis', `${user.id}_kpi_${Date.now()}`, newKpi);
      if (res.success) {
        setKpiList(prev => [newKpi, ...prev]);
        setReviewNotes('');
        setSaveStatus('Revisão e KPI registrados.');
        setTimeout(() => setSaveStatus(''), 3000);
      }
    } catch (e) {
      setSaveStatus('Erro ao registrar revisão.');
    }
  };

  const [showMetanoiaConfirm, setShowMetanoiaConfirm] = useState<boolean>(false);

  const handleVerifyMetanoia = async () => {
    setShowMetanoiaConfirm(false);
    try {
      const nextCycleCount = (user.cycle_completed_count || 0) + 1;
      const nowIso = new Date().toISOString();
      const updatedUser: UserProfile = {
        ...user,
        cycle_completed_count: nextCycleCount,
        metanoia_verified_at: nowIso
      };
      await saveDocument('users', user.id, updatedUser);
      logAuditEvent({
        actorUid: user.id,
        module: 'metanoia_verification',
        action: 'verify_metanoia',
        details: `Cycle ${nextCycleCount} verified and Metanoia consolidated.`,
        result: 'success'
      });
      if (onUserUpdated) onUserUpdated(updatedUser);
      setSaveStatus('Metanoia constatada com sucesso! Novo ciclo iniciado.');
      setTimeout(() => setSaveStatus(''), 4000);
    } catch (e) {
      setSaveStatus('Erro ao constatar Metanoia.');
      setTimeout(() => setSaveStatus(''), 4000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          PAINEL GLÓRIO & PLANO MESTRE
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

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 bg-[#14161C] light:bg-white p-1 rounded-2xl border border-[#232731] light:border-slate-300">
          <button
            type="button"
            onClick={() => setActiveTab('painel')}
            className={`py-2 text-[11px] font-bold uppercase rounded-xl transition-all cursor-pointer ${activeTab === 'painel' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'text-[#94A3B8]'}`}
          >
            Painel
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('plano_mestre')}
            className={`py-2 text-[11px] font-bold uppercase rounded-xl transition-all cursor-pointer ${activeTab === 'plano_mestre' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'text-[#94A3B8]'}`}
          >
            Plano Mestre
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('revisoes')}
            className={`py-2 text-[11px] font-bold uppercase rounded-xl transition-all cursor-pointer ${activeTab === 'revisoes' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'text-[#94A3B8]'}`}
          >
            Revisões
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('metanoia')}
            className={`py-2 text-[11px] font-bold uppercase rounded-xl transition-all cursor-pointer ${activeTab === 'metanoia' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'text-[#94A3B8]'}`}
          >
            Metanoia
          </button>
        </div>

        {saveStatus && (
          <div className="p-3 bg-[#CDAE83]/20 border border-[#CDAE83] rounded-xl text-xs text-[#CDAE83] text-center font-semibold">
            {saveStatus}
          </div>
        )}

        {/* Tab 1: Painel Glorio */}
        {activeTab === 'painel' && (
          <div className="space-y-4">
            <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase text-[#CDAE83] tracking-widest flex items-center gap-2">
                <TrendingUp className="w-4 h-4" /> Consolidado do Ciclo Atual
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#1C1F26] light:bg-slate-50 p-3.5 rounded-xl border border-[#232731]">
                  <span className="text-[10px] text-[#94A3B8] block uppercase font-bold">Ciclos Concluídos</span>
                  <span className="text-lg font-bold font-['Montserrat'] text-[#CDAE83]">{user.cycle_completed_count || 0}</span>
                </div>
                <div className="bg-[#1C1F26] light:bg-slate-50 p-3.5 rounded-xl border border-[#232731]">
                  <span className="text-[10px] text-[#94A3B8] block uppercase font-bold">Última Metanoia</span>
                  <span className="text-xs font-bold text-[#F8FAFC] light:text-[#0B132B]">
                    {user.metanoia_verified_at ? new Date(user.metanoia_verified_at).toLocaleDateString('pt-BR') : 'Pendente'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                O Painel Glorio consolida sua rotina diária, adesão aos pilares de autogoverno e o avanço contínuo rumo à alta performance espiritual, física e mental.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Plano Mestre */}
        {activeTab === 'plano_mestre' && (
          <div className="space-y-4">
            <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase text-[#CDAE83] tracking-widest flex items-center gap-2">
                <Target className="w-4 h-4" /> Propósito Anual & Plano Mestre
              </h2>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Declaração de Propósito Anual</label>
                <textarea
                  value={masterPlan.annual_purpose_text}
                  onChange={e => setMasterPlan({ ...masterPlan, annual_purpose_text: e.target.value })}
                  placeholder="Defina seu propósito anual inegociável..."
                  rows={3}
                  className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl p-3 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none"
                />
              </div>

              {/* Mesa de Aliança Artifacts */}
              <div className="space-y-3 pt-2">
                <h3 className="text-[11px] font-bold uppercase text-[#CDAE83]">Artefatos da Mesa de Aliança</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-[#94A3B8] mb-1">Custo Fixo Operacional</label>
                    <input
                      type="number"
                      value={masterPlan.alliance_artifacts.fixed_cost}
                      onChange={e => setMasterPlan({
                        ...masterPlan,
                        alliance_artifacts: { ...masterPlan.alliance_artifacts, fixed_cost: Number(e.target.value) }
                      })}
                      className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#94A3B8] mb-1">Reserva de Paz</label>
                    <input
                      type="number"
                      value={masterPlan.alliance_artifacts.peace_reserve}
                      onChange={e => setMasterPlan({
                        ...masterPlan,
                        alliance_artifacts: { ...masterPlan.alliance_artifacts, peace_reserve: Number(e.target.value) }
                      })}
                      className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] text-[#94A3B8] mb-1">Saneamento & Corte Compensatório</label>
                  <input
                    type="text"
                    value={masterPlan.alliance_artifacts.compensatory_cut}
                    onChange={e => setMasterPlan({
                      ...masterPlan,
                      alliance_artifacts: { ...masterPlan.alliance_artifacts, compensatory_cut: e.target.value }
                    })}
                    placeholder="O que será cortado ou saneado?"
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSaveMasterPlan}
                className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" /> Salvar Plano Mestre
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Revisões & KPIs */}
        {activeTab === 'revisoes' && (
          <div className="space-y-4">
            <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase text-[#CDAE83] tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Registro de Revisões & KPIs
              </h2>
              <div className="grid grid-cols-5 gap-1">
                {(['diaria', 'semanal', 'mensal', 'trimestral', 'anual'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReviewType(t)}
                    className={`py-2 text-[10px] font-bold uppercase rounded-xl border transition-all cursor-pointer ${reviewType === t ? 'bg-[#CDAE83] text-[#0D0E12] border-[#CDAE83]' : 'bg-[#1C1F26] text-[#94A3B8] border-[#232731]'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Adesão Geral (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={adherenceScore}
                    onChange={e => setAdherenceScore(Number(e.target.value))}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Nível de Energia Médio (1 a 10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={energyScore}
                    onChange={e => setEnergyScore(Number(e.target.value))}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Notas da Revisão</label>
                  <textarea
                    value={reviewNotes}
                    onChange={e => setReviewNotes(e.target.value)}
                    placeholder="Descreva aprendizados, desvios e ajustes..."
                    rows={3}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] light:text-[#0B132B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleSaveReview}
                  className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" /> Registar Revisão ({reviewType})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Metanoia */}
        {activeTab === 'metanoia' && (
          <div className="space-y-4">
            <div className="bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-2xl p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase text-[#CDAE83] tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> Constatação de Metanoia
              </h2>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Ao concluir os ciclos de reprocessamento e alinhar seu Plano Mestre, você pode constatar a Metanoia definitiva para consolidar sua nova identidade e iniciar um novo ciclo de excelência e autogoverno.
              </p>
              {!showMetanoiaConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowMetanoiaConfirm(true)}
                  className="w-full py-3.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
                >
                  <Award className="w-4 h-4" /> Constatar Metanoia & Iniciar Novo Ciclo
                </button>
              ) : (
                <div className="bg-[#1C1F26] p-4 rounded-xl border border-[#CDAE83]/50 space-y-3">
                  <p className="text-xs text-[#F8FAFC]">Deseja constatar e consolidar a Metanoia e iniciar um novo ciclo de governança?</p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowMetanoiaConfirm(false)}
                      className="flex-1 py-2.5 bg-[#14161C] text-[#94A3B8] border border-[#232731] rounded-xl text-xs font-bold uppercase cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={handleVerifyMetanoia}
                      className="flex-1 py-2.5 bg-[#CDAE83] text-[#0D0E12] rounded-xl text-xs font-bold uppercase cursor-pointer shadow hover:bg-[#D8BC94]"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
