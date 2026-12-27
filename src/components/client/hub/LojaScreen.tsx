/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ShoppingBag, Book, Shield, Users, ArrowRight, ExternalLink } from 'lucide-react';
import { UserProfile } from '../../../types/glorio';
import { getGlobalSettings, GlobalSettings } from '../../../lib/globalSettings';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface LojaScreenProps {
  user: UserProfile;
  onBack?: () => void;
}

export const LojaScreen: React.FC<LojaScreenProps> = ({ user, onBack }) => {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);

  useEffect(() => {
    getGlobalSettings().then(setSettings);
  }, []);

  const subUrl = settings?.app_subscription_url || 'https://glorio.pro/assinatura';
  const mentoriaUrl = settings?.mentorship_1_1_url || 'https://wa.me/5511999990000?text=Quero%20adquirir%20o%20pacote%20de%20mentoria%201:1';
  const amazonUrl = settings?.amazon_book_url || 'https://amazon.com.br';
  const lojaUrl = 'https://loja.glorio.pro';

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          LOJA & ECOSSISTEMA GLÓRIO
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

      <div className="max-w-md mx-auto w-full px-5 py-6 space-y-7">

        <div className="space-y-4">
          
          {/* Card 1 (Highlight): Assinatura Anual Glório */}
          <div className="p-5 bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-3xl space-y-3">
            <div className="flex items-center gap-2.5">
              <Shield className="w-5 h-5 text-[#CDAE83]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">Assinatura App Anual</span>
            </div>
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
              Assinatura Anual Glório
            </h3>
            <p className="text-xs text-[#94A3B8] light:text-slate-600">
              R$ 497 / ano ou 12x R$ 49. Acesso completo a todas as rotinas diárias (H+/H-), diário de reprocessamento, esteira de alinhamento e Mentor IA.
            </p>
            <a
              href={subUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-2 py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase tracking-wider rounded-2xl hover:bg-[#D8BC94] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>Renovar ou Gerenciar Assinatura</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Card 2: Pacote de Mentoria 1:1 */}
          <div className="p-5 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-3xl space-y-3">
            <div className="flex items-center gap-2.5">
              <Users className="w-5 h-5 text-[#CDAE83]" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">Mentoria Individual</span>
            </div>
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
              Pacote de Mentoria 1:1
            </h3>
            <p className="text-xs text-[#94A3B8] light:text-slate-600">
              4 sessões de 60 min com restaurador sênior + plano personalizado de reprocessamento emocional e blindagem de herança.
            </p>
            <a
              href={mentoriaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full mt-2 py-3 border border-[#CDAE83] text-[#CDAE83] hover:bg-[#CDAE83]/10 font-['Montserrat'] font-bold text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>Adquirir Pacote de Mentoria</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          {/* Card 3: Livro O Homem Glório (Amazon) */}
          <div className="p-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-3xl flex items-center gap-4">
            <div className="w-14 h-20 bg-[#1C1F26] light:bg-slate-100 border border-[#CDAE83]/30 rounded-xl flex items-center justify-center shrink-0">
              <Book className="w-6 h-6 text-[#CDAE83]" />
            </div>
            <div className="flex-1 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">Leitura Oficial</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">Livro · O Homem Glório</h4>
              <p className="text-[11px] text-[#94A3B8] light:text-slate-600">Fundamentos do método para governança de aliança.</p>
              <a
                href={amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#CDAE83] hover:underline pt-1"
              >
                <span>Adquirir na Amazon</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Card 4: Arsenal Glório (Nuvemshop) */}
          <div className="p-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-3xl flex items-center gap-4">
            <div className="w-14 h-20 bg-[#1C1F26] light:bg-slate-100 border border-[#CDAE83]/30 rounded-xl flex items-center justify-center shrink-0">
              <ShoppingBag className="w-6 h-6 text-[#CDAE83]" />
            </div>
            <div className="flex-1 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">Arsenal & Equipamentos</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">Loja Oficial Glório</h4>
              <p className="text-[11px] text-[#94A3B8] light:text-slate-600">Suplementação de corpo e saúde e itens de rotina.</p>
              <a
                href={lojaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#CDAE83] hover:underline pt-1"
              >
                <span>Acessar Loja Oficial</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
