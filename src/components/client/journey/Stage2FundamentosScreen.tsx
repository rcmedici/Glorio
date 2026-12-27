/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ChevronLeft, BookOpen, Video, Check, ArrowRight, Book } from 'lucide-react';
import { UserProfile } from '../../../types/glorio';
import { getGlobalSettings, GlobalSettings } from '../../../lib/globalSettings';

import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface Stage2FundamentosScreenProps {
  user: UserProfile;
  onBack: () => void;
  onCompleted: () => void;
}

export const Stage2FundamentosScreen: React.FC<Stage2FundamentosScreenProps> = ({ user, onBack, onCompleted }) => {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    getGlobalSettings().then(setSettings);
  }, []);

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] text-[#F8FAFC] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          ETAPA 2 · FUNDAMENTOS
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

        {/* Title Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#CDAE83]/20 border border-[#CDAE83]/40 rounded-2xl text-[#CDAE83]">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold font-['Montserrat'] text-[#F8FAFC]">
                Fundamentos do Método Glório
              </h1>
              <p className="text-xs text-[#94A3B8]">Governança, 3P e Corpo Biológico</p>
            </div>
          </div>

          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Nesta etapa fundamental, você compreende a arquitetura do autogoverno. O método opera na intersecção entre a neurobiologia (regulação do sistema nervoso simpático/parassimpático através do Duplo Suspiro Fisiológico e consistência H+/H-) e o alinhamento de princípios imutáveis (Fato vs. História, observador neutro em 3P).
          </p>
        </div>

        {/* Book Card from HUB Screen */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-[#CDAE83]/20 border border-[#CDAE83]/40 rounded-2xl text-[#CDAE83]">
              <Book className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">
                Livro · O Homem Glório (Amazon)
              </h3>
              <p className="text-xs text-[#94A3B8]">Leitura de apoio fundamental</p>
            </div>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Leitura fundamental de apoio e fundamentos do método para governança de aliança e eliminação de estilhaços emocionais.
          </p>
          {settings?.amazon_book_url && (
            <a
              href={settings.amazon_book_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#CDAE83] hover:underline pt-1"
            >
              <span>Adquirir Livro na Amazon</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Video / Media Configured in Global Settings */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            <Video className="w-4 h-4" />
            <span>Vídeo Guia Oficial (Configurado no Painel)</span>
          </div>

          <div className="aspect-video bg-[#1C1F26] border border-[#232731] rounded-2xl flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#CDAE83]/20 border border-[#CDAE83] flex items-center justify-center text-[#CDAE83]">
              <Video className="w-6 h-6" />
            </div>
            <p className="text-xs font-semibold text-[#F8FAFC]">
              Vídeo Explicativo: Governança Comportamental e o Alinhamento 3P
            </p>
            {settings?.amazon_book_url && (
              <a
                href={settings.amazon_book_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#CDAE83] hover:underline"
              >
                <span>Acessar Referência / Vídeo Guia</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Complete Button */}
        {completed ? (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs rounded-2xl text-center font-semibold">
            Etapa 2 concluída com sucesso! Liberando Etapa 3...
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCompleted(true);
              setTimeout(() => {
                onCompleted();
              }, 1200);
            }}
            className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>Concluir Etapa 2 e Avançar</span>
          </button>
        )}

      </div>
    </div>
  );
};
