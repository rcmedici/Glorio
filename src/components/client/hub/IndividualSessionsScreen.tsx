/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ChevronLeft, HelpCircle, Lock, CheckCircle2, Calendar, Shield } from 'lucide-react';
import { UserProfile } from '../../../types/glorio';

interface IndividualSessionsScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const IndividualSessionsScreen: React.FC<IndividualSessionsScreenProps> = ({ user, onBack }) => {
  const sessions = [
    { num: '01', date: '20/10/2026', status: 'Concluída', memory: 'Memória de Infância (Quebra de Confiança)', eid: '8 → 0', type: '3P', locked: true },
    { num: '02', date: '03/11/2026', status: 'Concluída', memory: 'Confronto Financeiro (Sócio anterior)', eid: '7 → 0', type: '3P', locked: true },
    { num: '03', date: '17/11/2026', status: 'Concluída', memory: 'Ausência Paterna (Bloco D: 11-14 anos)', eid: '9 → 1', type: '3P', locked: true },
    { num: '04', date: '01/12/2026', status: 'Concluída', memory: 'Estopim no Casamento (Outubro 2024)', eid: '8 → 0', type: '1P', locked: true },
    { num: '05', date: '22/12/2026 · 19:30', status: 'Confirmada', memory: 'Gatilho de Insuficiência / Trabalho', eid: 'Pendente', type: '3P (Padrão)', locked: true },
    { num: '06', date: 'Disponível', status: 'Sessão Disponível · Agendar', memory: 'Definir memória alvo...', eid: '-', type: '-', locked: false },
    { num: '07', date: 'Disponível', status: 'Disponível', memory: 'Aguardando agendamento', eid: '-', type: '-', locked: false },
    { num: '08', date: 'Disponível', status: 'Disponível', memory: 'Aguardando agendamento', eid: '-', type: '-', locked: false },
    { num: '09', date: 'Disponível', status: 'Disponível', memory: 'Aguardando agendamento', eid: '-', type: '-', locked: false },
    { num: '10', date: 'Disponível', status: 'Disponível', memory: 'Aguardando agendamento', eid: '-', type: '-', locked: false },
  ];

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <button 
          type="button" 
          onClick={onBack}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">Sessões Individuais 1:1</h1>
          <span className="text-[10px] text-[#C59B27] font-semibold">· Salvo</span>
        </div>
        <button 
          type="button" 
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        <p className="text-xs text-[#94A3B8] text-center">
          Acompanhamento individual com Mentor Restaurador
        </p>

        {/* Progress Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
              Saldo do Pacote: 4 de 10 realizadas
            </span>
            <span className="text-[10px] bg-[#C59B27]/10 border border-[#C59B27]/30 text-[#C59B27] px-2.5 py-1 rounded-xl font-semibold">
              3 agendadas
            </span>
          </div>

          {/* Progress bar */}
          <div className="grid grid-cols-10 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
              <div 
                key={i} 
                className={`h-2 rounded-sm ${i <= 4 ? 'bg-[#C59B27]' : i === 5 ? 'bg-[#C59B27]/60 animate-pulse' : 'bg-[#1C1F26] border border-[#232731]'}`} 
              />
            ))}
          </div>

          <p className="text-[11px] text-[#CDAE83]">
            Próxima sessão: Sessão 05 · Terça, 22/12 às 19:30
          </p>
        </div>

        {/* Sessions List */}
        <div className="space-y-3">
          {sessions.map((s, idx) => {
            const isConfirmed = s.status === 'Confirmada';
            const isConcluded = s.status === 'Concluída';
            return (
              <div
                key={s.num}
                className={`bg-[#14161C] border rounded-3xl p-4 flex flex-col gap-2.5 transition-all ${
                  isConfirmed 
                    ? 'border-2 border-[#C59B27] shadow-xl shadow-[#C59B27]/10' 
                    : 'border-[#232731]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-extrabold font-['Montserrat'] text-[#C59B27]">
                      {s.num}
                    </span>
                    <div>
                      <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] block">
                        {s.date} · {s.status}
                      </span>
                      <span className="text-[11px] text-[#94A3B8]">
                        {s.memory}
                      </span>
                    </div>
                  </div>

                  {s.type !== '-' && (
                    <span className={`text-[10px] px-2.5 py-1 rounded-xl font-bold flex items-center gap-1 ${
                      s.type.includes('1P') 
                        ? 'bg-amber-950/40 border border-[#C59B27] text-[#C59B27]'
                        : 'bg-[#1C1F26] border border-[#232731] text-[#CDAE83]'
                    }`}>
                      {s.type} <Lock className="w-3 h-3" />
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#232731] text-[10px] text-[#94A3B8]">
                  <span>Aluno (Modo Leitura)</span>
                  {s.eid !== '-' && <span>EID: {s.eid}</span>}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Note */}
        <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-start gap-3">
          <Lock className="w-4 h-4 text-[#C59B27] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#94A3B8] leading-relaxed">
            Nota: Posição (3P/1P) e notas do Mentor são editadas exclusivamente pelo Restaurador durante a sessão.
          </p>
        </div>

      </div>
    </div>
  );
};
