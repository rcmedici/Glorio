/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Shield, CheckCircle2, Lock, Check, Compass, BookOpen, UserCheck, Flame, Award, ArrowRight
} from 'lucide-react';
import { UserProfile, ShareCardSnapshot } from '../../../types/glorio';
import { getGlobalSettings, GlobalSettings } from '../../../lib/globalSettings';
import { queryDocuments } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { EvolutionShareCard } from './EvolutionShareCard';

interface JourneyHubScreenProps {
  user: UserProfile;
  onNavigate: (view: 'hub' | 'stage3' | 'timeline' | 'worksheets' | 'stage5' | 'biblical' | 'stage2') => void;
}

export const JourneyHubScreen: React.FC<JourneyHubScreenProps> = ({ user, onNavigate }) => {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [savedCards, setSavedCards] = useState<ShareCardSnapshot[]>([]);

  useEffect(() => {
    getGlobalSettings().then(setSettings);

    async function loadCards() {
      const res = await queryDocuments<ShareCardSnapshot>('journey_cards', [
        where('user_id', '==', user.id)
      ]);
      if (res.data && res.data.length > 0) {
        setSavedCards(res.data);
      }
    }
    loadCards();
  }, [user]);

  const isAnamneseDone = user.anamneseCompleted || false;

  return (
    <div className="min-h-screen bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] pb-28 pt-4">
      <div className="max-w-xl mx-auto px-4 space-y-6">

        {/* Unified Shareable Evolution Card */}
        <EvolutionShareCard 
          user={user} 
          currentStageNumber={user.currentJourneyStep || 1} 
          currentStageName="Trilha de Autogoverno Glório"
          savedCards={savedCards}
          onCardGenerated={(newCard) => setSavedCards(prev => [newCard, ...prev])}
        />

        {/* Esteira de Alinhamento (5 Etapas) */}
        <div className="space-y-4">
          <div className="flex items-center justify-center px-1 text-center">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#CDAE83]">
              Esteira de Alinhamento · 5 Etapas do Método
            </span>
          </div>

          <div className="relative pl-6 space-y-4 border-l-2 border-[#232731] light:border-slate-300 ml-3">
            
            {/* Etapa 1 · Fundamentos e Vídeo Guia */}
            <div 
              onClick={() => onNavigate('stage2')}
              className="relative bg-[#14161C] light:bg-white border border-[#CDAE83]/40 light:border-[#8C6A3B]/40 rounded-2xl p-4 cursor-pointer hover:border-[#CDAE83] transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#CDAE83] rounded-full flex items-center justify-center text-[#0D0E12]">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                  Etapa 1 · Fundamentos e Vídeo Guia
                </span>
                <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
              </div>
              <p className="text-[11px] text-[#94A3B8] light:text-[#4B5563]">Leitura e vídeos fundamentais de governança 3P.</p>
            </div>

            {/* Etapa 2 · Perfil, Rotina Inicial e Anamnese */}
            <div 
              onClick={() => onNavigate('stage3')}
              className="relative bg-[#14161C] light:bg-white border border-[#232731] light:border-[#E2E8F0] rounded-2xl p-4 cursor-pointer hover:border-[#CDAE83] transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#CDAE83] rounded-full flex items-center justify-center text-[#0D0E12]">
                {isAnamneseDone ? <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" /> : <span className="text-[10px] font-bold">2</span>}
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                  Etapa 2 · Perfil, Rotina Inicial e Anamnese
                </span>
                <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
              </div>
              <p className="text-[11px] text-[#94A3B8] light:text-[#4B5563]">Baseline biométrica, horários de ativação e diagnóstico das 9 dimensões.</p>
            </div>

            {/* Etapa 3 · Plano Glório Inicial */}
            <div 
              onClick={() => onNavigate('worksheets')}
              className="relative bg-[#14161C] light:bg-white border border-[#232731] light:border-[#E2E8F0] rounded-2xl p-4 cursor-pointer hover:border-[#CDAE83] transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#CDAE83] rounded-full flex items-center justify-center text-[#0D0E12]">
                <span className="text-[10px] font-bold">3</span>
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                  Etapa 3 · Plano Glório Inicial
                </span>
                <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
              </div>
              <p className="text-[11px] text-[#94A3B8] light:text-[#4B5563]">Configuração inicial do plano de voo e alinhamento de conduta.</p>
            </div>

            {/* Etapa 4 · Reprocessamento (Linha do Tempo, Somático e Temático) */}
            <div 
              onClick={() => onNavigate('timeline')}
              className="relative bg-[#14161C] light:bg-white border border-[#232731] light:border-[#E2E8F0] rounded-2xl p-4 cursor-pointer hover:border-[#CDAE83] transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#CDAE83] rounded-full flex items-center justify-center text-[#0D0E12]">
                <span className="text-[10px] font-bold">4</span>
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                  Etapa 4 · Reprocessamento (Linha do Tempo, Somático e Temático)
                </span>
                <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
              </div>
              <p className="text-[11px] text-[#94A3B8] light:text-[#4B5563]">Log de datas, Anos A a M, reprocessamento somático e temático.</p>
            </div>

            {/* Etapa 5 · Consolidação da Metanoia, Plano Glório Final, Reprocessamento Futuro (Blindagem) e Potencializador */}
            <div 
              onClick={() => onNavigate('stage5')}
              className="relative bg-[#14161C] light:bg-white border border-[#232731] light:border-[#E2E8F0] rounded-2xl p-4 cursor-pointer hover:border-[#CDAE83] transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#CDAE83] rounded-full flex items-center justify-center text-[#0D0E12]">
                <span className="text-[10px] font-bold">5</span>
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                  Etapa 5 · Metanoia, Plano Glório Final & Blindagem
                </span>
                <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
              </div>
              <p className="text-[11px] text-[#94A3B8] light:text-[#4B5563]">Consolidação da nova identidade, voto solene e reprocessamento futuro.</p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
