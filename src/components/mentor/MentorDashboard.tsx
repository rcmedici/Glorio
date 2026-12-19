/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, UserPlus, FileSpreadsheet, Search, Shield, ChevronRight, MoreVertical, CheckCircle2, AlertTriangle 
} from 'lucide-react';
import { UserProfile, GroupModel } from '../../types/glorio';

interface MentorDashboardProps {
  user: UserProfile;
}

export const MentorDashboard: React.FC<MentorDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'clients' | 'groups' | 'invite'>('clients');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('Todos');

  const clients = [
    { id: '1', name: 'Rodrigo Médici', modality: 'Mentoria 1:1', status: 'Ativo', adherence: '42% (Baixo)', eid: '7,2', alert: true, avatar: 'RM' },
    { id: '2', name: 'Arthur Fonseca', modality: 'Mentoria 1:1', status: 'Ativo', adherence: '86% (Consistente)', eid: '1,4', alert: false, avatar: 'AF' },
    { id: '3', name: 'Gabriel Barbosa', modality: 'Plano Anual', status: 'Ativo', adherence: '72% (Estável)', eid: 'Etapa 4', alert: false, avatar: 'GB' },
    { id: '4', name: 'Lucas Martins', modality: 'Grupo Gratuito', status: 'Convite Pendente', adherence: 'Convite enviado há 2 dias', eid: '-', alert: false, avatar: 'LM' },
  ];

  const handleExportXLSX = () => {
    alert('Relatório consolidado (.xlsx) gerado com 4 abas (Resumo, Rotina, Anamnese, Reprocessamentos) com sucesso!');
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Mentor Bar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#C59B27]/20 border border-[#C59B27] flex items-center justify-center text-xs font-bold text-[#C59B27]">
            RM
          </div>
          <div>
            <h1 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">Mentor</h1>
            <p className="text-[10px] text-[#CDAE83] uppercase tracking-wider">Restaurador Principal</p>
          </div>
        </div>
        <span className="text-xs bg-[#C59B27]/10 border border-[#C59B27]/30 text-[#C59B27] px-3 py-1 rounded-xl font-semibold">
          · Admin
        </span>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        
        {/* Title & Subtitle */}
        <div>
          <h2 className="text-xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
            Painel do Restaurador
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Gestão de Clientes, Grupos & Alinhamento
          </p>
        </div>

        {/* Segmented Tabs */}
        <div className="grid grid-cols-3 p-1.5 bg-[#14161C] border border-[#232731] rounded-2xl">
          <button
            type="button"
            onClick={() => setActiveTab('clients')}
            className={`py-3 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
              activeTab === 'clients' ? 'bg-[#1C1F26] text-[#C59B27] shadow' : 'text-[#94A3B8]'
            }`}
          >
            Meus Clientes
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('groups')}
            className={`py-3 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
              activeTab === 'groups' ? 'bg-[#1C1F26] text-[#C59B27] shadow' : 'text-[#94A3B8]'
            }`}
          >
            Grupos & Times
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invite')}
            className={`py-3 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
              activeTab === 'invite' ? 'bg-[#1C1F26] text-[#C59B27] shadow' : 'text-[#94A3B8]'
            }`}
          >
            + Novo Convite
          </button>
        </div>

        {activeTab === 'clients' && (
          <div className="space-y-4">
            
            {/* Search & Filter */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#94A3B8]">
                  <Search className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar por nome ou e-mail..."
                  className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3 pl-10 pr-4 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#C59B27]"
                />
              </div>

              <select
                value={filter}
                onChange={e => setFilter(e.target.value)}
                className="bg-[#14161C] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
              >
                <option>Filtro: Todos</option>
                <option>Mentoria 1:1</option>
                <option>Plano Anual</option>
                <option>Precisam de Atenção</option>
              </select>
            </div>

            <p className="text-[11px] text-[#94A3B8]">
              32 Ativos · 3 Precisam de atenção · 5 Convites
            </p>

            {/* Clients List */}
            <div className="space-y-3">
              {clients.map(c => (
                <div key={c.id} className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 flex items-center justify-between shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#1C1F26] border border-[#232731] flex items-center justify-center text-xs font-bold text-[#C59B27] relative">
                      {c.avatar}
                      {c.alert && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-[#0D0E12] text-[9px] font-bold flex items-center justify-center">
                          !
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">
                        {c.name}
                      </h3>
                      <div className="flex items-center gap-2 text-[10px]">
                        <span className="text-[#C59B27] font-semibold">{c.modality}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span className="text-emerald-400 font-medium">{c.status}</span>
                      </div>
                      <p className="text-[10px] text-[#94A3B8] mt-0.5">
                        H+/H-: {c.adherence} · EID: {c.eid}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="px-4 py-2 bg-[#1C1F26] border border-[#C59B27]/50 text-[#C59B27] font-['Montserrat'] font-bold text-[10px] uppercase rounded-xl hover:bg-[#C59B27]/10 transition-all cursor-pointer"
                    >
                      Abrir
                    </button>
                    <button type="button" className="p-2 text-[#94A3B8] hover:text-[#F8FAFC]">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Export XLSX Button */}
            <button
              type="button"
              onClick={handleExportXLSX}
              className="w-full py-4 bg-[#14161C] border border-[#232731] rounded-2xl flex items-center justify-center gap-2 text-xs font-['Montserrat'] font-bold text-[#CDAE83] hover:border-[#C59B27]/50 transition-all cursor-pointer mt-4"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Exportar relatório consolidado (.xlsx)</span>
            </button>

          </div>
        )}

        {activeTab === 'groups' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#C59B27]">Gestão de Grupos & Times</h3>
            <p className="text-xs text-[#94A3B8]">
              Definição de Restaurador Principal (lead_mentor_id) e Co-Mentores (co_mentor_ids) por grupo.
            </p>
          </div>
        )}

        {activeTab === 'invite' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Gerar Novo Convite</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">E-mail do Aluno</label>
                <input
                  type="email"
                  placeholder="aluno@exemplo.com"
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Tipo de Processo</label>
                <select className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]">
                  <option>Mentoria Individual 1:1</option>
                  <option>Plano Anual</option>
                  <option>Consultoria em Grupo</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => alert('Link de convite gerado e enviado com sucesso!')}
                className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg transition-all cursor-pointer mt-2"
              >
                Gerar Link de Convite
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
