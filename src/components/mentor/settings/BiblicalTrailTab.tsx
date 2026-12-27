/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { saveBiblicalTrail } from '../../../lib/globalSettings';
import { logAuditEvent } from '../../../lib/logger';
import { UserProfile } from '../../../types/glorio';

interface BiblicalEntry {
  stage: string;
  ageRange: string;
  keywords: string;
  verse: string;
}

interface BiblicalTrailTabProps {
  biblicalEntries: BiblicalEntry[];
  setBiblicalEntries: React.Dispatch<React.SetStateAction<BiblicalEntry[]>>;
  user: UserProfile;
}

export const BiblicalTrailTab: React.FC<BiblicalTrailTabProps> = ({ biblicalEntries, setBiblicalEntries, user }) => {
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg('Salvando trilha bíblica...');
    const success = await saveBiblicalTrail(biblicalEntries);
    if (success) {
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles?.[0] || 'mentor',
        module: 'config',
        action: 'update_settings',
        details: 'Biblical trail updated',
        result: 'success',
      });
      setStatusMsg('Trilha bíblica salva com sucesso!');
    } else {
      setStatusMsg('Erro ao salvar trilha bíblica.');
    }
    setSaving(false);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  return (
    <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4 text-xs">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">Trilha Bíblica Contínua</h3>
          <p className="text-[11px] text-[#94A3B8]">Cadastro por etapa da jornada, faixa etária e palavras-chave.</p>
        </div>
        <button
          type="button"
          onClick={() => setBiblicalEntries(prev => [...prev, { stage: 'Etapa 2', ageRange: '4–6 anos', keywords: 'Amor, Fidelidade', verse: 'João 3:16 - Porque Deus amou...' }])}
          className="p-2 bg-[#CDAE83] text-[#0D0E12] rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Adicionar
        </button>
      </div>

      <div className="space-y-3">
        {biblicalEntries.map((b, i) => (
          <div key={i} className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="grid grid-cols-2 gap-2 flex-1">
                <input
                  type="text"
                  value={b.stage}
                  onChange={e => {
                    const val = e.target.value;
                    setBiblicalEntries(prev => prev.map((item, idx) => idx === i ? { ...item, stage: val } : item));
                  }}
                  className="bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#CDAE83]"
                  placeholder="Etapa da jornada"
                />
                <input
                  type="text"
                  value={b.ageRange}
                  onChange={e => {
                    const val = e.target.value;
                    setBiblicalEntries(prev => prev.map((item, idx) => idx === i ? { ...item, ageRange: val } : item));
                  }}
                  className="bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#94A3B8]"
                  placeholder="Faixa etária"
                />
              </div>
              <button
                type="button"
                onClick={() => setBiblicalEntries(prev => prev.filter((_, idx) => idx !== i))}
                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={b.keywords}
              onChange={e => {
                const val = e.target.value;
                setBiblicalEntries(prev => prev.map((item, idx) => idx === i ? { ...item, keywords: val } : item));
              }}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#F8FAFC]"
              placeholder="Palavras-chave (separadas por vírgula)"
            />
            <textarea
              rows={2}
              value={b.verse}
              onChange={e => {
                const val = e.target.value;
                setBiblicalEntries(prev => prev.map((item, idx) => idx === i ? { ...item, verse: val } : item));
              }}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#F8FAFC]"
              placeholder="Capítulo / Versículo / Texto"
            />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="w-full py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl cursor-pointer hover:bg-[#D8BC94]"
      >
        {saving ? 'Salvando...' : 'Salvar Trilha Bíblica'}
      </button>

      {statusMsg && <p className="text-center text-[11px] text-[#CDAE83]">{statusMsg}</p>}
    </div>
  );
};
