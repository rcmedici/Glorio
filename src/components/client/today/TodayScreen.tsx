/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wind, Plus, ChevronDown, ChevronUp, Check, Droplets, Scale, Battery, Sparkles 
} from 'lucide-react';
import { DailyLogModel, UserProfile } from '../../../types/glorio';
import { getDocument, saveDocument } from '../../../lib/repository';
import { EmergencyBreathModal } from './EmergencyBreathModal';
import { MomentModal } from './MomentModal';

interface TodayScreenProps {
  user: UserProfile;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({ user }) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [logDate, setLogDate] = useState<string>(todayStr);
  const [dailyLog, setDailyLog] = useState<DailyLogModel>({
    user_id: user.id,
    log_date: todayStr,
    tempo_sono: 7.5,
    qualidade_sono: 8,
    qualidade_acordar: 8,
    oracao_acordar: true,
    leitura_biblica: true,
    sol_manha: true,
    agua_500ml_jejum: true,
    sal_limao_jejum: false,
    banheiro_manha: true,
    retencao_hidrica_inflamatoria: false,
    esperou_cafe_60_90: true,
    peso_kg: user.weightProfile?.currentWeight || 84.5,
    cafe_manha: 'Ovos mexidos e café preto',
    cafe_macros: 'Proteína/Gordura',
    almoco: 'Frango grelhado e salada verde',
    almoco_macros: 'Proteína/Fibras',
    suplementacao_medicacao: true,
    suplementacao_detalhes: 'Ômega 3, Magnésio DGL',
    pausa_10min_nsdr: true,
    atividade: 'Musculação / HIIT',
    custom_atividade: '',
    qualificacao_treino: 9,
    nivel_energia: 8,
    anotacoes: '',
    corte_telas_notificacoes: true,
    duplo_suspiro_ciclos: 3,
    duplo_suspiro_concluido: true,
    oracao_entrada_lar: true,
    concluido_at: new Date().toISOString(),
    jantar: 'Salmão e aspargos',
    jantar_2_3h_antes_deitar: true,
    jantar_macros: 'Proteína/Gordura Saudável',
    agua_litros: 1.5,
    idas_banheiro: 4,
    hidratacao_concentrada_18h: true,
    zero_acucar: true,
    zero_alcool: true,
    oleos_sementes: false,
    farinhas_acucares: false,
    bebidas_industrializadas: true,
    embutidos_frituras: true,
    bateria_manha: 8,
    bateria_tarde: 7,
    bateria_noite: 8,
    conversa_esposa: true,
    tempo_filhos: true,
    banho_higiene: true,
    zero_telas_1h: true,
    quarto_escuro_fresco: true,
    oracao_leito: true,
    qualificacao_dia: 9,
    retrospectiva: 'Dia produtivo e alinhado.',
    audit: 'OK'
  });

  const [activeBlock, setActiveBlock] = useState<number>(3); // 0: 05:00, 1: 12:00, 2: 18:00 (garagem), 3: Noite
  const [showBreathModal, setShowBreathModal] = useState<boolean>(false);
  const [showMomentModal, setShowMomentModal] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<string>('· Salvo');

  useEffect(() => {
    loadLog(logDate);
  }, [logDate]);

  const loadLog = async (date: string) => {
    const docId = `${user.id}_${date}`;
    const res = await getDocument<DailyLogModel>('daily_logs', docId);
    if (res.data) {
      setDailyLog(res.data);
    }
  };

  const updateLogField = async (field: keyof DailyLogModel, value: any) => {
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

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 mx-auto">
          <button 
            type="button" 
            onClick={() => {
              const d = new Date(logDate);
              d.setDate(d.getDate() - 1);
              setLogDate(d.toISOString().split('T')[0]);
            }}
            className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            &lt;
          </button>
          <div className="text-center">
            <h1 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">Hoje</h1>
            <p className="text-[10px] text-[#94A3B8]">
              {new Date(logDate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}
            </p>
          </div>
          <button 
            type="button" 
            onClick={() => {
              const d = new Date(logDate);
              d.setDate(d.getDate() + 1);
              setLogDate(d.toISOString().split('T')[0]);
            }}
            className="text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
          >
            &gt;
          </button>
        </div>
        <span className="text-xs font-semibold text-[#C59B27] absolute right-6">{saveStatus}</span>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        
        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setShowBreathModal(true)}
            className="py-3.5 px-4 bg-[#14161C] border border-[#C59B27]/50 rounded-2xl flex items-center justify-center gap-2 text-xs font-['Montserrat'] font-bold text-[#C59B27] hover:bg-[#C59B27]/10 transition-all cursor-pointer"
          >
            <Wind className="w-4 h-4" />
            <span>Crise / Estopim (30s)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowMomentModal(true)}
            className="py-3.5 px-4 bg-[#C59B27] text-[#0D0E12] rounded-2xl flex items-center justify-center gap-2 text-xs font-['Montserrat'] font-bold hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Momento</span>
          </button>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-3.5 text-center">
            <span className="text-lg font-bold font-['Montserrat'] text-[#C59B27] block">72%</span>
            <span className="text-[10px] uppercase font-semibold text-[#94A3B8]">H+/H- Concluído</span>
          </div>
          <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-3.5 text-center">
            <span className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC] block">{dailyLog.agua_litros} / 3,0L</span>
            <span className="text-[10px] uppercase font-semibold text-[#94A3B8]">Água Consumida</span>
          </div>
          <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-3.5 text-center">
            <span className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC] block">{dailyLog.peso_kg} kg</span>
            <span className="text-[10px] uppercase font-semibold text-[#94A3B8]">Peso Diário</span>
          </div>
        </div>

        {/* 4 Accordion Blocks */}
        <div className="space-y-3">
          
          {/* Block 1: 05:00 Ativação Matinal */}
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 transition-all">
            <div 
              onClick={() => setActiveBlock(activeBlock === 0 ? -1 : 0)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C59B27]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  05:00 · Ativação Matinal (H+)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded-full font-semibold">Concluído</span>
                {activeBlock === 0 ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
              </div>
            </div>

            {activeBlock === 0 && (
              <div className="mt-4 pt-4 border-t border-[#232731] space-y-3 text-xs">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={dailyLog.oracao_acordar} 
                    onChange={e => updateLogField('oracao_acordar', e.target.checked)}
                    className="w-4 h-4 accent-[#C59B27] rounded" 
                  />
                  <span>Oração ao acordar & Gratidão</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={dailyLog.sol_manha} 
                    onChange={e => updateLogField('sol_manha', e.target.checked)}
                    className="w-4 h-4 accent-[#C59B27] rounded" 
                  />
                  <span>Exposição solar matinal (10-15 min)</span>
                </label>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={dailyLog.agua_500ml_jejum} 
                    onChange={e => updateLogField('agua_500ml_jejum', e.target.checked)}
                    className="w-4 h-4 accent-[#C59B27] rounded" 
                  />
                  <span>500ml de água em jejum + Sal & Limão</span>
                </label>
              </div>
            )}
          </div>

          {/* Block 2: 12:00 Meio-Dia */}
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 transition-all">
            <div 
              onClick={() => setActiveBlock(activeBlock === 1 ? -1 : 1)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C59B27]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  12:00 · Meio-Dia, Almoço & Treino
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded-full font-semibold">Concluído</span>
                {activeBlock === 1 ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
              </div>
            </div>

            {activeBlock === 1 && (
              <div className="mt-4 pt-4 border-t border-[#232731] space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#94A3B8]">Almoço</span>
                  <input 
                    type="text" 
                    value={dailyLog.almoco} 
                    onChange={e => updateLogField('almoco', e.target.value)}
                    className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={dailyLog.pausa_10min_nsdr} 
                    onChange={e => updateLogField('pausa_10min_nsdr', e.target.checked)}
                    className="w-4 h-4 accent-[#C59B27] rounded" 
                  />
                  <span>Pausa 10-20 min NSDR / Relaxamento</span>
                </label>
              </div>
            )}
          </div>

          {/* Block 3: 18:00 Filtro da Garagem (Active in screenshot) */}
          <div className="bg-[#14161C] border-2 border-[#C59B27] rounded-3xl p-4 shadow-xl">
            <div 
              onClick={() => setActiveBlock(activeBlock === 2 ? -1 : 2)}
              className="flex items-center justify-between cursor-pointer mb-3"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C59B27] animate-pulse" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  18:00 · Filtro da Garagem
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-[#0D0E12] bg-[#C59B27] px-2 py-0.5 rounded-full font-bold">Active</span>
                <ChevronUp className="w-4 h-4 text-[#C59B27]" />
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={dailyLog.corte_telas_notificacoes} 
                  onChange={e => updateLogField('corte_telas_notificacoes', e.target.checked)}
                  className="w-4 h-4 accent-[#C59B27] rounded" 
                />
                <span className="font-medium text-[#F8FAFC]">Celular fora de alcance (Corte de telas)</span>
              </label>

              <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#CDAE83]">Duplo Suspiro · 2/3 ciclos</span>
                  <div className="flex items-center gap-1">
                    <button 
                      type="button"
                      onClick={() => updateLogField('duplo_suspiro_ciclos', Math.max(0, dailyLog.duplo_suspiro_ciclos - 1))}
                      className="w-7 h-7 bg-[#14161C] border border-[#232731] rounded-lg flex items-center justify-center text-xs hover:border-[#C59B27] cursor-pointer"
                    >
                      -
                    </button>
                    <button 
                      type="button"
                      onClick={() => updateLogField('duplo_suspiro_ciclos', Math.min(3, dailyLog.duplo_suspiro_ciclos + 1))}
                      className="w-7 h-7 bg-[#14161C] border border-[#232731] rounded-lg flex items-center justify-center text-xs hover:border-[#C59B27] cursor-pointer"
                    >
                      +
                    </button>
                    <button 
                      type="button"
                      onClick={() => setShowBreathModal(true)}
                      className="p-1.5 bg-[#C59B27]/20 text-[#C59B27] rounded-lg ml-1 hover:bg-[#C59B27]/30 transition-all cursor-pointer"
                      title="Abrir Respirador"
                    >
                      <Wind className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2">
                  {[1, 2, 3].map(c => (
                    <div 
                      key={c} 
                      className={`h-2 flex-1 rounded-full ${c <= dailyLog.duplo_suspiro_ciclos ? 'bg-[#C59B27]' : 'bg-[#232731]'}`} 
                    />
                  ))}
                </div>
                <span className="text-[10px] text-[#94A3B8] block text-center">Ciclo {dailyLog.duplo_suspiro_ciclos} de 3</span>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={dailyLog.oracao_entrada_lar} 
                  onChange={e => updateLogField('oracao_entrada_lar', e.target.checked)}
                  className="w-4 h-4 accent-[#C59B27] rounded" 
                />
                <span className="font-medium text-[#F8FAFC]">Oração de entrada no lar (Armadura)</span>
              </label>
            </div>
          </div>

          {/* Block 4: Noite */}
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 transition-all">
            <div 
              onClick={() => setActiveBlock(activeBlock === 3 ? -1 : 3)}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C59B27]" />
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  Noite · Jantar, Hidratação, Bateria & H-
                </span>
              </div>
              {activeBlock === 3 ? <ChevronUp className="w-4 h-4 text-[#94A3B8]" /> : <ChevronDown className="w-4 h-4 text-[#94A3B8]" />}
            </div>

            {activeBlock === 3 && (
              <div className="mt-4 pt-4 border-t border-[#232731] space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-[#94A3B8]">Jantar</span>
                  <input 
                    type="text" 
                    value={dailyLog.jantar} 
                    onChange={e => updateLogField('jantar', e.target.value)}
                    className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC]"
                  />
                </div>
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={dailyLog.quarto_escuro_fresco} 
                    onChange={e => updateLogField('quarto_escuro_fresco', e.target.checked)}
                    className="w-4 h-4 accent-[#C59B27] rounded" 
                  />
                  <span>Quarto escuro e fresco (sono profundo)</span>
                </label>
              </div>
            )}
          </div>

        </div>

        {/* Hydration & Bathroom Controls Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 space-y-4">
          
          {/* Water Control */}
          <div className="flex items-center justify-between py-2 border-b border-[#232731]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Água Consumida</span>
              <span className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">Água (L): {dailyLog.agua_litros}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => updateLogField('agua_litros', Math.max(0, Number((dailyLog.agua_litros - 0.5).toFixed(1))))}
                className="w-11 h-11 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-center text-sm font-bold hover:border-[#C59B27] cursor-pointer"
              >
                -
              </button>
              <span className="w-12 text-center text-sm font-bold text-[#C59B27]">{dailyLog.agua_litros} L</span>
              <button 
                type="button"
                onClick={() => updateLogField('agua_litros', Number((dailyLog.agua_litros + 0.5).toFixed(1)))}
                className="w-11 h-11 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-center text-sm font-bold hover:border-[#C59B27] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Bathroom Control */}
          <div className="flex items-center justify-between py-2 border-b border-[#232731]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Idas ao Banheiro</span>
              <span className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">Banheiro: {dailyLog.idas_banheiro}</span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                type="button"
                onClick={() => updateLogField('idas_banheiro', Math.max(0, dailyLog.idas_banheiro - 1))}
                className="w-11 h-11 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-center text-sm font-bold hover:border-[#C59B27] cursor-pointer"
              >
                -
              </button>
              <span className="w-12 text-center text-sm font-bold text-[#C59B27]">{dailyLog.idas_banheiro}</span>
              <button 
                type="button"
                onClick={() => updateLogField('idas_banheiro', dailyLog.idas_banheiro + 1)}
                className="w-11 h-11 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-center text-sm font-bold hover:border-[#C59B27] cursor-pointer"
              >
                +
              </button>
            </div>
          </div>

          {/* Biological Trash Can */}
          <div className="pt-1">
            <span className="text-[10px] uppercase font-bold text-[#94A3B8] block mb-2">Lixeira Biológica (Evitados):</span>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1.5 bg-red-950/40 border border-red-900/60 text-red-300 rounded-xl text-xs font-semibold">
                Açúcar
              </span>
              <span className="px-3 py-1.5 bg-red-950/40 border border-red-900/60 text-red-300 rounded-xl text-xs font-semibold">
                Álcool
              </span>
            </div>
          </div>

        </div>

      </div>

      {/* Modals */}
      {showBreathModal && (
        <EmergencyBreathModal onClose={() => setShowBreathModal(false)} />
      )}

      {showMomentModal && (
        <MomentModal 
          userId={user.id} 
          onClose={() => setShowMomentModal(false)} 
          onSaved={() => {
            // Refresh log or show toast
          }} 
        />
      )}
    </div>
  );
};
