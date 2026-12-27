/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { saveGuideVideos } from '../../../lib/globalSettings';
import { logAuditEvent } from '../../../lib/logger';
import { UserProfile } from '../../../types/glorio';

interface VideoEntry {
  screen: string;
  title: string;
  url: string;
  mode: string;
}

interface VideosTabProps {
  guideVideos: VideoEntry[];
  setGuideVideos: React.Dispatch<React.SetStateAction<VideoEntry[]>>;
  user: UserProfile;
}

export const VideosTab: React.FC<VideosTabProps> = ({ guideVideos, setGuideVideos, user }) => {
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleSave = async () => {
    setSaving(true);
    setStatusMsg('Salvando vídeos guia...');
    const success = await saveGuideVideos(guideVideos);
    if (success) {
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles?.[0] || 'mentor',
        module: 'config',
        action: 'update_settings',
        details: 'Guide videos updated',
        result: 'success',
      });
      setStatusMsg('Vídeos guia salvos com sucesso!');
    } else {
      setStatusMsg('Erro ao salvar vídeos guia.');
    }
    setSaving(false);
    setTimeout(() => setStatusMsg(''), 3000);
  };

  return (
    <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">Vídeos Guia por Tela</h3>
          <p className="text-[11px] text-[#94A3B8]">Organize vídeos explicativos com abertura em modal ou nova janela.</p>
        </div>
        <button
          type="button"
          onClick={() => setGuideVideos(prev => [...prev, { screen: 'Nova Tela', title: 'Novo Vídeo Explicativo', url: 'https://youtube.com/...', mode: 'modal' }])}
          className="p-2 bg-[#CDAE83] text-[#0D0E12] rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Adicionar
        </button>
      </div>

      <div className="space-y-3">
        {guideVideos.map((v, i) => (
          <div key={i} className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex flex-col gap-2 text-xs">
            <div className="flex items-center justify-between">
              <input
                type="text"
                value={v.screen}
                onChange={e => {
                  const val = e.target.value;
                  setGuideVideos(prev => prev.map((item, idx) => idx === i ? { ...item, screen: val } : item));
                }}
                className="bg-[#14161C] border border-[#232731] rounded-lg px-2 py-1 text-xs text-[#CDAE83] font-bold w-32"
                placeholder="Nome da Tela"
              />
              <div className="flex items-center gap-2">
                <select
                  value={v.mode}
                  onChange={e => {
                    const val = e.target.value;
                    setGuideVideos(prev => prev.map((item, idx) => idx === i ? { ...item, mode: val } : item));
                  }}
                  className="bg-[#14161C] border border-[#232731] text-[10px] text-[#94A3B8] rounded-lg p-1"
                >
                  <option value="modal">Abrir em Modal</option>
                  <option value="new_window">Abrir em Nova Janela</option>
                </select>
                <button
                  type="button"
                  onClick={() => setGuideVideos(prev => prev.filter((_, idx) => idx !== i))}
                  className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <input
              type="text"
              value={v.title}
              onChange={e => {
                const val = e.target.value;
                setGuideVideos(prev => prev.map((item, idx) => idx === i ? { ...item, title: val } : item));
              }}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#F8FAFC]"
              placeholder="Título do Vídeo"
            />
            <input
              type="url"
              value={v.url}
              onChange={e => {
                const val = e.target.value;
                setGuideVideos(prev => prev.map((item, idx) => idx === i ? { ...item, url: val } : item));
              }}
              className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2 text-xs text-[#94A3B8]"
              placeholder="URL do YouTube / Vídeo"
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
        {saving ? 'Salvando...' : 'Salvar Vídeos Guia'}
      </button>

      {statusMsg && <p className="text-center text-[11px] text-[#CDAE83]">{statusMsg}</p>}
    </div>
  );
};
