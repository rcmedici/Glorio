/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, Calendar, Shield, Trophy, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../../types/glorio';

interface UsageHistoryScreenProps {
  user: UserProfile;
}

export const UsageHistoryScreen: React.FC<UsageHistoryScreenProps> = ({ user }) => {
  const [filter, setFilter] = useState('Todos');
  const [period, setPeriod] = useState('30d');

  const historyItems = [
    { date: '18 de Dezembro', time: '14:02', category: 'Momentos', title: 'Momento Difícil registrado (Estopim no trabalho)', desc: 'EID 7 · Peito apertado' },
    { date: '18 de Dezembro', time: '05:30', category: 'Rotina', title: 'Ativação Matinal (H+) concluída', desc: 'Sono 7.5h · 500ml água + sal' },
    { date: '17 de Dezembro', time: '21:30', category: 'Rotina', title: 'Filtro da Garagem & Duplo Suspiro', desc: '3 ciclos concluídos · Oração lar' },
    { date: '16 de Dezembro', time: '19:00', category: 'Jornada', title: 'Anamnese Inicial · Roda dos 9 Eixos', desc: 'Atualização de baseline concluída' },
    { date: '15 de Dezembro', time: '10:00', category: 'Perfil', title: 'Atualização Biométrica e Treinos', desc: 'Peso atualizado para 81,2 kg' },
  ];

  const filteredItems = filter === 'Todos' 
    ? historyItems 
    : historyItems.filter(item => item.category.toLowerCase() === filter.toLowerCase());

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">Histórico de Uso</h1>
          <span className="text-[10px] text-[#C59B27] font-semibold">· Registros Criptografados</span>
        </div>
        <div className="flex gap-1.5">
          {['7d', '30d', 'Tudo'].map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                period === p ? 'bg-[#C59B27] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        {/* Filter Chips */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {['Todos', 'Rotina', 'Momentos', 'Jornada', 'Perfil'].map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`py-2 px-4 rounded-xl border text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Timeline List */}
        <div className="space-y-4">
          {filteredItems.map((item, idx) => (
            <div key={idx} className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 shadow-xl space-y-2">
              <div className="flex items-center justify-between text-[10px] text-[#94A3B8]">
                <span className="font-semibold text-[#CDAE83]">{item.date} · {item.time}</span>
                <span className="bg-[#1C1F26] border border-[#232731] px-2 py-0.5 rounded-md font-medium text-[#C59B27]">
                  {item.category}
                </span>
              </div>
              <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                {item.title}
              </h3>
              <p className="text-xs text-[#94A3B8]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
