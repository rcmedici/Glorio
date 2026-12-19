/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Bell, Play, Pin, Calendar, Globe, Book, ShoppingBag, ArrowRight, Shield 
} from 'lucide-react';
import { UserProfile } from '../../../types/glorio';

interface HubScreenProps {
  user: UserProfile;
  onOpenSessions: () => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({ user, onOpenSessions }) => {
  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold font-['Montserrat'] tracking-wider">Hub</h1>
            <span className="text-xs font-semibold text-[#C59B27]">· Salvo</span>
          </div>
          <p className="text-[11px] text-[#94A3B8]">Comunidade, Lives e Ecossistema Glório</p>
        </div>
        <button 
          type="button" 
          className="p-2.5 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C59B27]" />
        </button>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        {/* Live Card */}
        <div className="bg-[#14161C] border border-[#C59B27]/40 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-36 h-36 bg-[#C59B27]/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                Ao Vivo em Breve
              </span>
            </div>
            <span className="text-[10px] font-semibold text-[#CDAE83] uppercase tracking-wider">
              Programação Oficial
            </span>
          </div>

          <h2 className="text-base font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
            Lives Semanais · Terças e Quartas às 06:00
          </h2>
          <p className="text-xs text-[#94A3B8] mb-4">
            Prática guiada, reprocessamento coletivo em 3P e rotina.
          </p>

          <button
            type="button"
            className="w-full py-3.5 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/25 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Entrar na Live</span>
          </button>
        </div>

        {/* Comunicados */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Comunicados
            </span>
            <span className="text-xs font-semibold text-[#C59B27] cursor-pointer hover:underline">
              Ver Todos
            </span>
          </div>

          <div className="space-y-2.5">
            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-start gap-3.5">
              <div className="p-2.5 bg-[#C59B27]/10 border border-[#C59B27]/30 rounded-xl text-[#C59B27] shrink-0 mt-0.5">
                <Pin className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
                  Encontro de Alinhamento: Quarta 06:00
                </h3>
                <p className="text-[11px] text-[#94A3B8] mb-1.5">
                  Link da sala de mentoria em grupo atualizado.
                </p>
                <span className="text-[10px] font-semibold text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded-md">
                  Fixado
                </span>
              </div>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-start gap-3.5">
              <div className="p-2.5 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] shrink-0 mt-0.5">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
                  Novo Bloco de Reprocessamento Liberado
                </h3>
                <p className="text-[11px] text-[#94A3B8]">
                  Atualização do caderno de campo digital v4.0.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Ecossistema Glório */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Ecossistema Glório
          </span>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex flex-col justify-between h-28 cursor-pointer hover:border-[#C59B27]/50 transition-all">
              <Globe className="w-5 h-5 text-[#C59B27]" />
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Site Oficial</h4>
                <p className="text-[10px] text-[#94A3B8]">Google Sites · Conteúdo & VSL</p>
              </div>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex flex-col justify-between h-28 cursor-pointer hover:border-[#C59B27]/50 transition-all">
              <Book className="w-5 h-5 text-[#C59B27]" />
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Livro O Homem Glório</h4>
                <p className="text-[10px] text-[#94A3B8]">Adquirir na Amazon</p>
              </div>
            </div>

            <div className="col-span-2 bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-[#C59B27]/50 transition-all">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#C59B27]">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Arsenal / Loja Glório</h4>
                  <p className="text-[10px] text-[#94A3B8]">Equipamentos de Rotina</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
            </div>
          </div>
        </div>

        {/* Minha Assinatura */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Minha Assinatura
          </span>

          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0D0E12] bg-[#C59B27] px-2.5 py-1 rounded-full">
                Mentoria 10x Ativa
              </span>
              <span className="text-xs text-[#94A3B8]">7 de 10 sessões restantes</span>
            </div>

            <div>
              <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">
                Plano Mentoria Individual · 10 Sessões 1:1
              </h3>
              <p className="text-xs text-[#94A3B8]">Acompanhamento intensivo com Mentor Restaurador</p>
            </div>

            <button
              type="button"
              onClick={onOpenSessions}
              className="w-full py-3.5 bg-[#1C1F26] border border-[#C59B27]/50 text-[#C59B27] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#C59B27]/10 transition-all cursor-pointer"
            >
              Minhas Sessões 1:1
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
