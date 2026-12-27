/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Sparkles, ArrowRight } from 'lucide-react';

interface UpgradeBenefitsModalProps {
  type: 'app_migration' | 'mentorship_1_1';
  targetUrl: string;
  onClose: () => void;
}

export const UpgradeBenefitsModal: React.FC<UpgradeBenefitsModalProps> = ({ type, targetUrl, onClose }) => {
  const isMigration = type === 'app_migration';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5 text-xs relative animate-in fade-in zoom-in duration-200">
        
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 bg-[#1C1F26] light:bg-slate-100 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-2">
          <div className="w-10 h-10 bg-[#CDAE83]/20 border border-[#CDAE83]/50 rounded-2xl flex items-center justify-center text-[#CDAE83]">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold font-['Montserrat'] text-[#CDAE83] uppercase tracking-wider">
            {isMigration ? 'Migração para o Aplicativo Completo' : 'Mentoria Humana 1:1 · Pacote de Sessões'}
          </h3>
          <p className="text-xs text-[#94A3B8] light:text-slate-600">
            {isMigration 
              ? 'Desbloqueie a esteira completa de engenharia comportamental, linha do tempo interativa, reprocessamento somático em loop e autonomia total.' 
              : 'Tenha acompanhamento humano individual com um Restaurador/Mentor sênior para análise técnica e alinhamento de alta performance.'}
          </p>
        </div>

        <div className="space-y-2.5 bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 rounded-2xl p-4">
          <span className="text-[10px] uppercase font-bold text-[#CDAE83] block">Vantagens Exclusivas:</span>
          {isMigration ? (
            <ul className="space-y-2 text-[#F8FAFC] light:text-[#0B132B]">
              <li className="flex items-center gap-2">✓ Acesso integral à Jornada de Alinhamento (Etapas 1 a 5)</li>
              <li className="flex items-center gap-2">✓ Linha do tempo interativa com reprocessamento emocional</li>
              <li className="flex items-center gap-2">✓ Mentor IA 24h para suporte estóico-cristão em 3P</li>
            </ul>
          ) : (
            <ul className="space-y-2 text-[#F8FAFC] light:text-[#0B132B]">
              <li className="flex items-center gap-2">✓ Sessões 1:1 periódicas com especialista</li>
              <li className="flex items-center gap-2">✓ Relatórios executivos detalhados de aderência e EID</li>
              <li className="flex items-center gap-2">✓ Direcionamento preciso para alta definitiva</li>
            </ul>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            if (targetUrl) {
              window.open(targetUrl, '_blank');
            }
          }}
          className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase tracking-wider rounded-2xl hover:bg-[#D8BC94] transition-all shadow-lg shadow-[#CDAE83]/20 cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{isMigration ? 'Migrar para o Plano Anual' : 'Contratar Pacote 1:1'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

      </div>
    </div>
  );
};
