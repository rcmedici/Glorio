/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Trophy, Flame, Mic, Check } from 'lucide-react';
import { MomentModel } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface MomentModalProps {
  userId: string;
  onClose: () => void;
  onSaved: () => void;
}

export const MomentModal: React.FC<MomentModalProps> = ({ userId, onClose, onSaved }) => {
  const [type, setType] = useState<'vitoria' | 'dificil'>('dificil');
  const [description, setDescription] = useState('');
  const [context, setContext] = useState('Trabalho');
  const [bodyPart, setBodyPart] = useState<'cabeca' | 'tronco' | 'membros'>('tronco');
  const [selectedSomatic, setSelectedSomatic] = useState<string>('Peito Apertado');
  const [loading, setLoading] = useState(false);

  const contexts = ['Trabalho', 'Família', 'Sozinho', 'Trânsito', 'Outro'];
  const somaticOptions: Record<string, string[]> = {
    cabeca: ['Mente Acelerada', 'Visão Túnel', 'Mandíbula Trava', 'Pressão Têmporas'],
    tronco: ['Peito Apertado', 'Nó na Garganta', 'Estômago Preso', 'Resp. Curta', 'Tensão nos Ombros'],
    membros: ['Mãos Geladas', 'Pernas Irrequetas', 'Falta de Firmeza']
  };

  const handleSave = async () => {
    if (!description.trim()) return;
    setLoading(true);

    const now = new Date().toISOString();
    const logDate = now.split('T')[0];

    const newMoment: MomentModel = {
      user_id: userId,
      log_date: logDate,
      type,
      description,
      context,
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-[#14161C] border border-[#232731] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl flex flex-col max-h-[92vh] overflow-y-auto">
        
        {/* Handle & Header */}
        <div className="w-12 h-1.5 bg-[#C59B27] rounded-full mx-auto mb-4 shrink-0" />
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C59B27]">
            Registrar Momento
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-[#1C1F26] border border-[#232731] rounded-full text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h2 className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC] mb-4">
          Como foi esse momento?
        </h2>

        {/* Type Selector */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setType('vitoria')}
            className={`py-3.5 px-4 rounded-2xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
              type === 'vitoria'
                ? 'bg-emerald-950/30 border-emerald-600 text-emerald-400 shadow-lg'
                : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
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
                ? 'bg-amber-950/30 border-[#C59B27] text-[#C59B27] shadow-lg'
                : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">Momento Difícil</span>
          </button>
        </div>

        {/* Relato Curto */}
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83] mb-2">
            O que aconteceu? (Relato Curto)
          </label>
          <div className="relative">
            <textarea
              rows={3}
              maxLength={250}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Descreva brevemente o gatilho ou evento..."
              className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#C59B27] transition-all resize-none"
            />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <button 
                type="button" 
                className="p-1.5 bg-[#14161C] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#C59B27] transition-all"
                title="Gravar áudio"
              >
                <Mic className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-[#94A3B8]">{description.length} / 250</span>
            </div>
          </div>
        </div>

        {/* Contexto / Ambiente */}
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83] mb-2">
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
                    ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                    : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Mapa Somático */}
        <div className="mb-6">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#CDAE83] mb-2">
            Onde você sentiu no corpo? (Mapa Somático)
          </label>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { id: 'cabeca', label: 'Cabeça' },
              { id: 'tronco', label: 'Tronco' },
              { id: 'membros', label: 'Membros' },
            ].map(part => (
              <button
                key={part.id}
                type="button"
                onClick={() => setBodyPart(part.id as any)}
                className={`py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  bodyPart === part.id
                    ? 'bg-[#C59B27] border-[#C59B27] text-[#0D0E12]'
                    : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8]'
                }`}
              >
                {part.label}
              </button>
            ))}
          </div>

          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex gap-4 items-center">
            {/* Simple anatomical vector graphic placeholder */}
            <div className="w-20 h-28 bg-[#14161C] border border-[#232731] rounded-xl flex items-center justify-center shrink-0">
              <svg className="w-12 h-12 text-[#C59B27]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2a3 3 0 100 6 3 3 0 000-6zM6 10h12v12H6z"/>
              </svg>
            </div>
            <div className="flex flex-wrap gap-2 flex-1">
              {somaticOptions[bodyPart].map(opt => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedSomatic(opt)}
                  className={`py-2 px-3 rounded-xl border text-xs transition-all cursor-pointer ${
                    selectedSomatic === opt
                      ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                      : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSave}
          disabled={loading || !description.trim()}
          className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer disabled:opacity-50"
        >
          {loading ? 'Salvando...' : 'Registrar e Salvar Momento'}
        </button>
        <p className="text-[11px] text-center text-[#94A3B8] mt-3">
          Registrado no Hardware Diário · Hoje
        </p>

      </div>
    </div>
  );
};
