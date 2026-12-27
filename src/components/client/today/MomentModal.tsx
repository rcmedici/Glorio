/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Trophy, Flame } from 'lucide-react';
import { MomentModel } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';
import { VoiceTextarea } from '../../common/VoiceTextarea';

interface MomentModalProps {
  userId: string;
  onClose: () => void;
  onSaved: () => void;
}

export const MomentModal: React.FC<MomentModalProps> = ({ userId, onClose, onSaved }) => {
  const [type, setType] = useState<'vitoria' | 'dificil'>('dificil');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState('Trabalho');
  const [customContext, setCustomContext] = useState('');
  const [somaticText, setSomaticText] = useState('');
  const [loading, setLoading] = useState(false);

  const contexts = ['Trabalho', 'Família', 'Sozinho', 'Trânsito', 'Outro'];

  const handleSave = async () => {
    if (!description.trim()) return;
    setLoading(true);

    const now = new Date().toISOString();
    const logDate = now.split('T')[0];
    const finalContext = context === 'Outro' ? (customContext || 'Outro') : context;

    const newMoment: MomentModel = {
      user_id: userId,
      log_date: logDate,
      type,
      description: `${description} [Contexto: ${finalContext}] [Somático: ${somaticText || 'N/A'}]`,
      context: finalContext,
      somatic_points: 1,
      created_at: now
    };

    const res = await saveDocument('moments', `${userId}_${Date.now()}`, newMoment);
    setLoading(false);

    if (!res.error) {
      onSaved();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0D0E12] text-[#F8FAFC] flex flex-col">
      <div className="max-w-xl mx-auto w-full px-4 py-6 space-y-6 flex-1 flex flex-col justify-between">
        
        {/* Top Header */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Registrar Momento · Engenharia Comportamental
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-2 bg-[#14161C] border border-[#232731] rounded-full text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <h2 className="text-xl font-bold font-['Montserrat'] text-[#F8FAFC]">
            Como foi esse momento?
          </h2>

          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('vitoria')}
              className={`py-3.5 px-4 rounded-2xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                type === 'vitoria'
                  ? 'bg-emerald-950/30 border-emerald-600 text-emerald-400 shadow-lg'
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Vitória</span>
            </button>

            <button
              type="button"
              onClick={() => setType('dificil')}
              className={`py-3.5 px-4 rounded-2xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                type === 'dificil'
                  ? 'bg-amber-950/30 border-[#CDAE83] text-[#CDAE83] shadow-lg'
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              <Flame className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Momento Difícil</span>
            </button>
          </div>

          {/* Relato Curto com VoiceTextarea */}
          <VoiceTextarea
            label="O que aconteceu? (Relato Curto)"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Descreva brevemente o gatilho ou evento..."
          />

          {/* Contexto / Ambiente */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83]">
              Contexto / Ambiente
            </label>
            <div className="flex flex-wrap gap-2">
              {contexts.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setContext(c)}
                  className={`py-2 px-4 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    context === c
                      ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                      : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            {context === 'Outro' && (
              <input
                type="text"
                value={customContext}
                onChange={e => setCustomContext(e.target.value)}
                placeholder="Especifique o contexto..."
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl px-4 py-3 text-xs text-[#F8FAFC] mt-2"
              />
            )}
          </div>

          {/* Mapa Somático com VoiceTextarea */}
          <VoiceTextarea
            label="Mapa Somático (Onde e o que sentiu no corpo)"
            value={somaticText}
            onChange={e => setSomaticText(e.target.value)}
            placeholder="Ex: Peito apertado, nó na garganta, tensão nos ombros..."
          />
        </div>

        {/* Fixed Bottom Action Buttons */}
        <div className="sticky bottom-0 bg-[#0D0E12] pt-4 pb-6 space-y-3 border-t border-[#232731] mt-6">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading || !description.trim()}
            className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Salvando...' : 'Salvar Momento'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 bg-[#14161C] border border-[#232731] text-[#94A3B8] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:text-[#F8FAFC] transition-all cursor-pointer"
          >
            Cancelar
          </button>
        </div>

      </div>
    </div>
  );
};
