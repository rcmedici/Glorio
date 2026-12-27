/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { GroupModel, UserProfile } from '../../types/glorio';
import { saveDocument, deleteDocumentRecord } from '../../lib/repository';

interface MentorGroupsManagerProps {
  user: UserProfile;
  groups: GroupModel[];
  setGroups: React.Dispatch<React.SetStateAction<GroupModel[]>>;
  clients: UserProfile[];
}

export const MentorGroupsManager: React.FC<MentorGroupsManagerProps> = ({ user, groups, setGroups, clients }) => {
  const handleCreateGroup = async () => {
    const groupId = `g_${Date.now()}`;
    const newGroup: GroupModel = {
      id: groupId,
      name: 'Novo Grupo Glório',
      lead_mentor_id: user.id,
      co_mentor_ids: [],
      member_ids: [],
      type: 'mentorship_group',
      active: true,
      created_at: new Date().toISOString()
    };
    const res = await saveDocument('groups', groupId, newGroup);
    if (!res.error) {
      setGroups(prev => [...prev, newGroup]);
    } else {
      alert(`Erro ao criar grupo: ${res.error}`);
    }
  };

  const handleUpdateGroupName = async (groupId: string, name: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, name } : g));
    const target = groups.find(g => g.id === groupId);
    if (target) {
      await saveDocument('groups', groupId, { ...target, name });
    }
  };

  const handleToggleGroupActive = async (groupId: string, active: boolean) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, active } : g));
    const target = groups.find(g => g.id === groupId);
    if (target) {
      await saveDocument('groups', groupId, { ...target, active });
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (confirm('Deseja realmente desabilitar e remover este grupo?')) {
      await deleteDocumentRecord('groups', groupId);
      setGroups(prev => prev.filter(g => g.id !== groupId));
    }
  };

  return (
    <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 space-y-4 shadow-xl text-xs">
      <div className="space-y-3">
        {groups.length === 0 ? (
          <div className="p-6 text-center bg-[#1C1F26] border border-[#232731] rounded-2xl text-xs text-[#94A3B8]">
            Nenhum grupo cadastrado no Firestore. Clique em "+ Criar Grupo" para iniciar.
          </div>
        ) : (
          groups.map(g => {
            const memberCount = clients.filter(c => c.group_ids && c.group_ids.includes(g.id || '')).length;
            return (
              <div key={g.id} className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 space-y-3 shadow">
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
                  <input
                    type="text"
                    value={g.name}
                    onChange={e => g.id && handleUpdateGroupName(g.id, e.target.value)}
                    className="flex-1 min-w-0 bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs font-bold text-[#F8FAFC] focus:border-[#CDAE83]"
                  />
                  <div className="shrink-0 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => g.id && handleToggleGroupActive(g.id, !g.active)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[10px] cursor-pointer ${
                        g.active !== false 
                          ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]' 
                          : 'bg-transparent border border-[#232731] text-[#94A3B8]'
                      }`}
                    >
                      {g.active !== false ? 'Ativo' : 'Inativo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => g.id && handleDeleteGroup(g.id)}
                      className="px-3 py-1.5 bg-transparent border border-[#232731] text-[#94A3B8] hover:text-red-400 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      X
                    </button>
                  </div>
                </div>
                <div className="text-left self-start w-full text-[10px] text-[#CDAE83] font-semibold">
                  <span>{memberCount} alunos</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="pt-2 flex justify-center">
        <button
          type="button"
          onClick={handleCreateGroup}
          className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] rounded-xl font-bold text-xs uppercase cursor-pointer shadow"
        >
          + Criar Grupo
        </button>
      </div>
    </div>
  );
};
