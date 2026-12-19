/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, X, Shield, CheckCircle2 } from 'lucide-react';
import { TimelineBlockModel, UserProfile } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface TimelineBlocksScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const TimelineBlocksScreen: React.FC<TimelineBlocksScreenProps> = ({ user, onBack }) => {
  const [selectedBlock, setSelectedBlock] = useState<string | null>(null);
  const [blockData, setBlockData] = useState<Partial<TimelineBlockModel>>({
    onde_morava: '',
    com_quem_morava: '',
    atmosfera_casa: '',
    onde_estudava_trabalhava: '',
    amigos_relacao: '',
    saude_cuidados: '',
    condicao_fisica: '',
    maior_peso_fase: 75,
  });

  const blocks = [
    { id: 'A', label: '0–3 anos', status: 'Preenchido' },
    { id: 'B', label: '4–6 anos', status: 'Preenchido' },
    { id: 'C', label: '7–10 anos', status: 'Preenchido' },
    { id: 'D', label: '11–14 anos', status: 'Em edição' },
    { id: 'E', label: '15–18 anos', status: 'Vazio' },
    { id: 'F', label: '19–25 anos', status: 'Vazio' },
    { id: 'G', label: '26–32 anos', status: 'Vazio' },
    { id: 'H', label: '33–40 anos', status: 'Vazio' },
    { id: 'I', label: '41–50 anos', status: 'Bloqueado' },
    { id: 'J', label: '51–60 anos', status: 'Bloqueado' },
    { id: 'K', label: '61–70 anos', status: 'Bloqueado' },
    { id: 'L', label: '71–80 anos', status: 'Bloqueado' },
    { id: 'M', label: '81–90 anos', status: 'Bloqueado' },
  ];

  const handleSaveBlock = async () => {
    if (!selectedBlock) return;
    const docId = `${user.id}_${selectedBlock}`;
    const payload: TimelineBlockModel = {
      id: docId,
      block_id: selectedBlock,
      user_id: user.id,
      onde_morava: blockData.onde_morava || '',
      com_quem_morava: blockData.com_quem_morava || '',
      atmosfera_casa: blockData.atmosfera_casa || '',
      onde_estudava_trabalhava: blockData.onde_estudava_trabalhava || '',
      amigos_relacao: blockData.amigos_relacao || '',
      saude_cuidados: blockData.saude_cuidados || '',
      condicao_fisica: blockData.condicao_fisica || '',
      maior_peso_fase: blockData.maior_peso_fase || 75,
      completed_at: new Date().toISOString()
    };

    await saveDocument('timeline_blocks', docId, payload);
    setSelectedBlock(null);
  };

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
          <h1 className="text-base font-bold font-['Montserrat'] tracking-wider">Linha do Tempo</h1>
          <span className="text-[10px] text-[#C59B27] font-semibold">· Salvo</span>
        </div>
        <button 
          type="button" 
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        <p className="text-xs text-[#94A3B8] px-1">
          Blocos etários A–M · Toque em um bloco para ambientar
        </p>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-2 gap-3">
          {blocks.map(b => {
            const isSelected = selectedBlock === b.id;
            return (
              <div
                key={b.id}
                onClick={() => b.status !== 'Bloqueado' && setSelectedBlock(b.id)}
                className={`bg-[#14161C] border rounded-3xl p-5 flex flex-col justify-between h-36 transition-all ${
                  isSelected 
                    ? 'border-[#C59B27] shadow-xl shadow-[#C59B27]/10' 
                    : b.status === 'Bloqueado'
                    ? 'border-[#232731] opacity-50 cursor-not-allowed'
                    : 'border-[#232731] hover:border-[#C59B27]/50 cursor-pointer'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-3xl font-extrabold font-['Montserrat'] text-[#C59B27]">
                    {b.id}
                  </span>
                  <span className="text-xs font-medium text-[#94A3B8]">
                    {b.label}
                  </span>
                </div>

                <div>
                  <span className={`text-[10px] px-2.5 py-1 rounded-xl font-semibold inline-flex items-center gap-1 ${
                    b.status === 'Preenchido' 
                      ? 'bg-emerald-950/40 border border-emerald-800 text-emerald-300'
                      : b.status === 'Em edição'
                      ? 'bg-[#C59B27]/20 border border-[#C59B27]/40 text-[#C59B27]'
                      : b.status === 'Vazio'
                      ? 'bg-[#1C1F26] border border-[#232731] text-[#94A3B8]'
                      : 'bg-red-950/20 border border-red-900/40 text-red-400'
                  }`}>
                    {b.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Ambientation Modal */}
      {selectedBlock && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#14161C] border border-[#232731] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
            <div className="w-12 h-1.5 bg-[#C59B27] rounded-full mx-auto mb-4 shrink-0" />
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC]">
                Bloco {selectedBlock} · Ambientação
              </h3>
              <button
                type="button"
                onClick={() => setSelectedBlock(null)}
                className="p-1.5 bg-[#1C1F26] border border-[#232731] rounded-full text-[#94A3B8]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 mb-6 text-xs">
              <div>
                <label className="block uppercase font-bold text-[#CDAE83] mb-1">Onde morava?</label>
                <input
                  type="text"
                  value={blockData.onde_morava || ''}
                  onChange={e => setBlockData(prev => ({ ...prev, onde_morava: e.target.value }))}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                  placeholder="Cidade, bairro, tipo de casa..."
                />
              </div>

              <div>
                <label className="block uppercase font-bold text-[#CDAE83] mb-1">Atmosfera da casa</label>
                <textarea
                  rows={2}
                  value={blockData.atmosfera_casa || ''}
                  onChange={e => setBlockData(prev => ({ ...prev, atmosfera_casa: e.target.value }))}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                  placeholder="Clima emocional, brigas, paz, rigidez..."
                />
              </div>

              <div>
                <label className="block uppercase font-bold text-[#CDAE83] mb-1">Saúde & Cuidados</label>
                <input
                  type="text"
                  value={blockData.saude_cuidados || ''}
                  onChange={e => setBlockData(prev => ({ ...prev, saude_cuidados: e.target.value }))}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                  placeholder="Doenças, médicos, internações..."
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleSaveBlock}
              className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer"
            >
              Salvar Bloco {selectedBlock}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
