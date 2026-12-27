/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Eye } from 'lucide-react';
import { UserProfile } from '../../types/glorio';

interface MentorUsersTableProps {
  search: string;
  setSearch: (val: string) => void;
  clients: UserProfile[];
  selectedClients: string[];
  setSelectedClients: React.Dispatch<React.SetStateAction<string[]>>;
  handleSelectAll: () => void;
  handleToggleActiveBatch: (active: boolean) => void;
  setInspectClient: (client: UserProfile) => void;
  setInspectView: (view: any) => void;
}

export const MentorUsersTable: React.FC<MentorUsersTableProps> = ({
  search,
  setSearch,
  clients,
  selectedClients,
  setSelectedClients,
  handleSelectAll,
  handleToggleActiveBatch,
  setInspectClient,
  setInspectView
}) => {
  const filteredClients = clients.filter(c => 
    (c.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.email || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      {/* Search */}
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
            className="w-full bg-[#14161C] border border-[#232731] rounded-2xl py-3 pl-10 pr-4 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83]"
          />
        </div>
      </div>

      {/* Batch Action Toolbar */}
      <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={selectedClients.length === filteredClients.length && filteredClients.length > 0}
            onChange={handleSelectAll}
            className="rounded border-[#232731] bg-[#1C1F26] text-[#CDAE83] focus:ring-0 cursor-pointer"
          />
          <span className="text-[11px] text-[#94A3B8]">Selecionar Todos ({selectedClients.length} sel.)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleToggleActiveBatch(true)}
            className="px-2.5 py-1.5 bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83] rounded-xl font-bold text-[10px] cursor-pointer"
          >
            Ativar
          </button>
          <button
            type="button"
            onClick={() => handleToggleActiveBatch(false)}
            className="px-2.5 py-1.5 bg-transparent border border-[#232731] text-[#94A3B8] rounded-xl font-bold text-[10px] cursor-pointer"
          >
            Desativar
          </button>
        </div>
      </div>

      {/* Clients List */}
      <div className="space-y-3">
        {filteredClients.length === 0 ? (
          <div className="p-6 text-center bg-[#14161C] border border-[#232731] rounded-3xl text-xs text-[#94A3B8]">
            Nenhum cliente cadastrado no Firestore.
          </div>
        ) : (
          filteredClients.map(c => {
            const isSelected = selectedClients.includes(c.id);
            const initials = c.full_name ? c.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'GL';
            const modalityLabel = c.process_type === 'individual' ? '1:1' : c.process_type === 'grupo' ? 'Grupo' : 'App';

            return (
              <div key={c.id} className="bg-[#14161C] border border-[#232731] rounded-3xl p-4 flex items-center justify-between shadow-xl">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => {
                      setSelectedClients(prev => isSelected ? prev.filter(id => id !== c.id) : [...prev, c.id]);
                    }}
                    className="rounded border-[#232731] bg-[#1C1F26] text-[#CDAE83] focus:ring-0 cursor-pointer"
                  />
                  <div className="w-10 h-10 rounded-2xl bg-[#1C1F26] border border-[#232731] flex items-center justify-center text-xs font-bold text-[#CDAE83]">
                    {initials}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">
                      {c.full_name || 'Sem Nome'} <span className="text-[10px] text-[#94A3B8]">({c.email})</span>
                    </h3>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className="text-[#CDAE83] font-semibold">{modalityLabel}</span>
                      <span className="text-[#94A3B8]">·</span>
                      <span className={`px-2 py-0.5 rounded-lg ${c.active !== false ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]' : 'bg-transparent border border-[#232731] text-[#94A3B8]'}`}>
                        {c.active !== false ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    title="Inspecionar Perfil"
                    aria-label="Inspecionar Perfil"
                    onClick={() => {
                      setInspectClient(c);
                      setInspectView('today');
                    }}
                    className="w-9 h-9 rounded-full border border-[#CDAE83]/40 bg-[#1C1F26] text-[#CDAE83] hover:bg-[#CDAE83]/10 flex items-center justify-center transition-all cursor-pointer shadow-sm"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
