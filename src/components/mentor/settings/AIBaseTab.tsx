/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { saveAIConfig, saveAIGeneralDirectives } from '../../../lib/globalSettings';
import { logAuditEvent } from '../../../lib/logger';
import { UserProfile } from '../../../types/glorio';

interface AIBaseTabProps {
  aiConfigs: Record<string, any>;
  setAiConfigs: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  aiGeneralDirectives: string;
  setAiGeneralDirectives: React.Dispatch<React.SetStateAction<string>>;
  user: UserProfile;
}

const INTERACTION_LABELS: Record<string, string> = {
  mentor_chat: '1. Chat com Mentor IA',
  crisis_analysis: '2. Análise de Crise / Pico',
  timeline_final_review: '3. Revisão Final Linha do Tempo',
  timeline_pub_card: '4. Card de Publicação Linha do Tempo',
  journey_share_card: '5. Card de Compartilhamento Jornada',
  mentor_executive_report: '6. Relatório Executivo para Mentor',
};

const AVAILABLE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro',
];

export const AIBaseTab: React.FC<AIBaseTabProps> = ({ 
  aiConfigs, 
  setAiConfigs, 
  aiGeneralDirectives, 
  setAiGeneralDirectives, 
  user 
}) => {
  const [selectedKey, setSelectedKey] = useState<string>('mentor_chat');
  const [savingGeneral, setSavingGeneral] = useState(false);
  const [generalStatusMsg, setGeneralStatusMsg] = useState('');

  const [savingInteraction, setSavingInteraction] = useState(false);
  const [interactionStatusMsg, setInteractionStatusMsg] = useState('');

  const currentConfig = aiConfigs[selectedKey] || {
    model: 'gemini-3.5-flash-lite',
    system_instruction: '',
    prompt_template: '{{prompt}}',
    max_tokens: 1000,
    read_profile: true,
    read_daily_logs: true,
    daily_logs_days: 7,
    read_moments: true,
    read_crises: true,
    read_assessment: true,
    read_timeline_blocks: true,
    read_ai_memory_nodes: true,
  };

  const updateField = (field: string, value: any) => {
    setAiConfigs(prev => ({
      ...prev,
      [selectedKey]: {
        ...(prev[selectedKey] || currentConfig),
        [field]: value,
      }
    }));
  };

  const handleSaveGeneral = async () => {
    setSavingGeneral(true);
    setGeneralStatusMsg('Salvando instruções gerais...');
    const success = await saveAIGeneralDirectives(aiGeneralDirectives);
    if (success) {
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles?.[0] || 'mentor',
        module: 'config',
        action: 'update_settings',
        details: 'AI general directives updated',
        result: 'success',
      });
      setGeneralStatusMsg('Instruções gerais salvas com sucesso!');
    } else {
      setGeneralStatusMsg('Erro ao salvar instruções gerais.');
    }
    setSavingGeneral(false);
    setTimeout(() => setGeneralStatusMsg(''), 3000);
  };

  const handleSaveInteraction = async () => {
    setSavingInteraction(true);
    setInteractionStatusMsg('Salvando configuração de IA...');
    const success = await saveAIConfig(selectedKey, currentConfig);
    if (success) {
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles?.[0] || 'mentor',
        module: 'config',
        action: 'update_settings',
        details: `AI config updated for ${selectedKey}`,
        result: 'success',
      });
      setInteractionStatusMsg(`Configuração de ${INTERACTION_LABELS[selectedKey]} salva com sucesso!`);
    } else {
      setInteractionStatusMsg('Erro ao salvar configuração de IA.');
    }
    setSavingInteraction(false);
    setTimeout(() => setInteractionStatusMsg(''), 3000);
  };

  const currentModel = currentConfig.model || 'gemini-3.5-flash-lite';
  const modelsList = AVAILABLE_MODELS.includes(currentModel) 
    ? AVAILABLE_MODELS 
    : [currentModel, ...AVAILABLE_MODELS];

  return (
    <div className="space-y-6 text-xs">
      
      {/* General Instructions Card */}
      <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">Instruções Gerais (Todas as Interações)</h3>
          <p className="text-[11px] text-[#94A3B8]">Diretrizes globais aplicadas em conjunto com as instruções específicas de cada fluxo.</p>
        </div>

        <textarea
          rows={4}
          value={aiGeneralDirectives}
          onChange={e => setAiGeneralDirectives(e.target.value)}
          className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] font-mono leading-relaxed"
          placeholder="Insira as instruções gerais aplicáveis a todas as chamadas de IA..."
        />

        <button
          type="button"
          onClick={handleSaveGeneral}
          disabled={savingGeneral}
          className="w-full py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl cursor-pointer hover:bg-[#D8BC94]"
        >
          {savingGeneral ? 'Salvando...' : 'Salvar Instruções Gerais'}
        </button>

        {generalStatusMsg && <p className="text-center text-[11px] text-[#CDAE83]">{generalStatusMsg}</p>}
      </div>

      {/* Per-Interaction Parametrization Card */}
      <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-5">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">Parametrização por Interação de IA</h3>
          <p className="text-[11px] text-[#94A3B8]">Configure modelos, instruções, prompts e flags de contexto por fluxo.</p>
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">Selecione a Interação de IA</label>
          <select
            value={selectedKey}
            onChange={e => setSelectedKey(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          >
            {Object.entries(INTERACTION_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-4 bg-[#1C1F26] border border-[#232731] rounded-2xl p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Modelo de IA (`model`)</label>
              <select
                value={currentModel}
                onChange={e => updateField('model', e.target.value)}
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#CDAE83] font-bold focus:outline-none focus:border-[#CDAE83]"
              >
                {modelsList.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Limite Máximo de Tokens (`max_tokens`)</label>
              <input
                type="number"
                value={currentConfig.max_tokens ?? 1000}
                onChange={e => updateField('max_tokens', Number(e.target.value))}
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Instruções de Sistema Específicas (`system_instruction`)</label>
            <textarea
              rows={5}
              value={currentConfig.system_instruction || ''}
              onChange={e => updateField('system_instruction', e.target.value)}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] font-mono leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Template de Prompt (`prompt_template`)</label>
            <textarea
              rows={3}
              value={currentConfig.prompt_template || '{{prompt}}'}
              onChange={e => updateField('prompt_template', e.target.value)}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] font-mono"
            />
          </div>

          {/* Context Flags */}
          <div className="border-t border-[#232731] pt-4 space-y-3">
            <span className="text-[10px] uppercase font-bold text-[#CDAE83] block">Flags de Leitura de Contexto do Aluno</span>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'read_profile', label: 'Ler Perfil do Aluno' },
                { key: 'read_daily_logs', label: 'Ler Registros Diários (H+/H-)' },
                { key: 'read_moments', label: 'Ler Momentos / Eventos' },
                { key: 'read_crises', label: 'Ler Crises e Estopins' },
                { key: 'read_assessment', label: 'Ler Avaliação (Roda dos 9 Eixos)' },
                { key: 'read_timeline_blocks', label: 'Ler Blocos da Linha do Tempo' },
                { key: 'read_ai_memory_nodes', label: 'Ler Nós de Memória IA' },
              ].map(flag => (
                <label key={flag.key} className="flex items-center gap-2 cursor-pointer bg-[#14161C] border border-[#232731] p-3 rounded-xl">
                  <input
                    type="checkbox"
                    checked={currentConfig[flag.key] ?? true}
                    onChange={e => updateField(flag.key, e.target.checked)}
                    className="accent-[#CDAE83] w-4 h-4 rounded"
                  />
                  <span className="text-xs text-[#F8FAFC]">{flag.label}</span>
                </label>
              ))}
            </div>

            {currentConfig.read_daily_logs !== false && (
              <div className="mt-3">
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Dias Anteriores para Histórico Diário (`daily_logs_days`)</label>
                <input
                  type="number"
                  value={currentConfig.daily_logs_days ?? 7}
                  onChange={e => updateField('daily_logs_days', Number(e.target.value))}
                  className="w-36 bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC]"
                />
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveInteraction}
          disabled={savingInteraction}
          className="w-full py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl cursor-pointer hover:bg-[#D8BC94]"
        >
          {savingInteraction ? 'Salvando...' : `Salvar Configuração (${INTERACTION_LABELS[selectedKey]})`}
        </button>

        {interactionStatusMsg && <p className="text-center text-[11px] text-[#CDAE83]">{interactionStatusMsg}</p>}
      </div>

    </div>
  );
};
