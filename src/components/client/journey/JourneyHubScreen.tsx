/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Shield, CheckCircle2, Lock, ArrowRight, BookOpen, HelpCircle, Trophy 
} from 'lucide-react';
import { UserProfile } from '../../../types/glorio';

interface JourneyHubScreenProps {
  user: UserProfile;
  onNavigate: (view: 'hub' | 'stage3' | 'timeline' | 'worksheets' | 'stage5' | 'biblical') => void;
}

export const JourneyHubScreen: React.FC<JourneyHubScreenProps> = ({ user, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-bold font-['Montserrat'] tracking-wider">JORNADA</h1>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#C59B27]">· Salvo</span>
          <button 
            type="button" 
            className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
            title="Ajuda"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        
        {/* Ascension Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C59B27]/5 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">
              Ascensão do Homem Glório
            </span>
            <span className="text-xs font-bold text-[#C59B27] bg-[#C59B27]/10 px-2.5 py-1 rounded-xl">
              1.420 XP · Nível 4
            </span>
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-[#C59B27]/20 border border-[#C59B27]/40 rounded-2xl text-[#C59B27]">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-bold font-['Montserrat'] text-[#F8FAFC]">
                Patente: Guardião
              </h2>
              <p className="text-xs text-[#94A3B8]">Governança e maturidade em andamento</p>
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-[#94A3B8]">Progresso do Ciclo</span>
              <span className="text-[#C59B27]">64% concluído</span>
            </div>
            <div className="w-full h-2.5 bg-[#1C1F26] rounded-full overflow-hidden border border-[#232731]">
              <div className="h-full bg-gradient-to-r from-[#C59B27]/60 to-[#C59B27] w-[64%]" />
            </div>
          </div>
        </div>

        {/* Journey Timeline Steps */}
        <div className="space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Esteira de Alinhamento
          </span>

          <div className="relative pl-6 space-y-4 border-l-2 border-[#232731] ml-3">
            
            {/* Step 1 */}
            <div className="relative bg-[#14161C] border border-[#232731] rounded-2xl p-4 opacity-75">
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#C59B27] rounded-full flex items-center justify-center text-[#0D0E12]">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  Etapa 1 · Perfil e Rotina
                </span>
                <span className="text-[10px] text-[#C59B27] font-semibold">Concluído</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative bg-[#14161C] border border-[#232731] rounded-2xl p-4 opacity-75">
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#C59B27] rounded-full flex items-center justify-center text-[#0D0E12]">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  Etapa 2 · Fundamentos do Método
                </span>
                <span className="text-[10px] text-[#C59B27] font-semibold">Concluído</span>
              </div>
            </div>

            {/* Step 3 (Current Active & Expanded) */}
            <div className="relative bg-[#14161C] border-2 border-[#C59B27] rounded-2xl p-5 shadow-xl shadow-[#C59B27]/10">
              <div className="absolute -left-[33px] top-5 w-6 h-6 bg-[#C59B27] rounded-full flex items-center justify-center text-[#0D0E12] ring-4 ring-[#0D0E12]">
                <div className="w-2 h-2 rounded-full bg-[#0D0E12]" />
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
                  Atual · Destacado & Expandido
                </span>
                <span className="text-[10px] bg-[#C59B27]/20 text-[#C59B27] px-2 py-0.5 rounded-full font-bold">
                  Em Andamento
                </span>
              </div>
              <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
                Etapa 3 · Anamnese & Roda dos 9 Eixos
              </h3>
              <p className="text-xs text-[#94A3B8] mb-4">
                Diagnóstico inicial das 9 dimensões de autogoverno (Corpo, Mente e Espírito).
              </p>
              <button
                type="button"
                onClick={() => onNavigate('stage3')}
                className="w-full py-3.5 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-xl hover:bg-[#b08822] shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Continuar Etapa 3</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Step 4 */}
            <div 
              onClick={() => onNavigate('timeline')}
              className="relative bg-[#14161C] border border-[#232731] rounded-2xl p-4 cursor-pointer hover:border-[#C59B27]/50 transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#1C1F26] border border-[#232731] rounded-full flex items-center justify-center text-[#94A3B8]">
                <Lock className="w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  Etapa 4 · Linha do Tempo & Gabaritos
                </span>
                <span className="text-[10px] text-[#94A3B8]">Acessar Caderno</span>
              </div>
            </div>

            {/* Step 5 */}
            <div 
              onClick={() => onNavigate('stage5')}
              className="relative bg-[#14161C] border border-[#232731] rounded-2xl p-4 cursor-pointer hover:border-[#C59B27]/50 transition-all"
            >
              <div className="absolute -left-[31px] top-4 w-5 h-5 bg-[#1C1F26] border border-[#232731] rounded-full flex items-center justify-center text-[#94A3B8]">
                <Lock className="w-3 h-3" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                  Etapa 5 · Metanoia & Alta Definitiva
                </span>
                <span className="text-[10px] text-[#94A3B8]">Bloqueado</span>
              </div>
            </div>

          </div>
        </div>

        {/* Secondary Access / Trilha Bíblica */}
        <div className="pt-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#CDAE83] block px-1 mb-3">
            Acesso Secundário
          </span>
          <div 
            onClick={() => onNavigate('biblical')}
            className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 flex items-center justify-between cursor-pointer hover:border-[#C59B27]/50 transition-all shadow-xl"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-[#C59B27]/10 border border-[#C59B27]/30 rounded-2xl text-[#C59B27]">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">
                  Trilha Bíblica Contínua
                </h4>
                <p className="text-[11px] text-[#94A3B8]">Leitura diária vinculada à sua jornada</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
          </div>
        </div>

      </div>
    </div>
  );
};
