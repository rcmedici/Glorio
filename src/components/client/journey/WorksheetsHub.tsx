/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, Mic, ArrowRight, Shield } from 'lucide-react';
import { WorksheetModel, UserProfile } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface WorksheetsHubProps {
  user: UserProfile;
  onBack: () => void;
}

export const WorksheetsHub: React.FC<WorksheetsHubProps> = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState<'gabarito_1' | 'gabarito_2' | 'gabarito_3'>('gabarito_1');
  const [fact, setFact] = useState('Meu sócio encerrou a chamada às 17h42 afirmando que precisava revisar o relatório de caixa e que conversaria comigo amanhã de manhã às 08h30.');
  const [story, setStory] = useState('Ele está me ocultando dados do caixa, quer me tirar da sociedade e me pegou de surpresa para me pressionar na reunião de amanhã.');
  const [primaryWound, setPrimaryWound] = useState('Injustiça');
  const [eidInitial, setEidInitial] = useState(7);
  const [saving, setSaving] = useState(false);

  const wounds = ['Rejeição', 'Abandono', 'Injustiça', 'Traição / Desamparo'];

  const handleSave = async () => {
    setSaving(true);
    const docId = `${user.id}_${activeTab}`;
    const payload: WorksheetModel = {
      id: docId,
      user_id: user.id,
      type: activeTab,
      data: {
        fact,
        story,
        primaryWound,
        eidInitial
      },
      created_at: new Date().toISOString()
    };
    await saveDocument('worksheets', docId, payload);
    setSaving(false);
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
          <h1 className="text-base font-bold font-['Montserrat'] tracking-wider">Caderno de Campo</h1>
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
        
        {/* Tabs Segmented Control */}
        <div className="grid grid-cols-3 p-1.5 bg-[#14161C] border border-[#232731] rounded-2xl">
          {[
            { id: 'gabarito_1', label: 'Gabarito 1' },
            { id: 'gabarito_2', label: 'Gabarito 2 · 3P' },
            { id: 'gabarito_3', label: 'Gabarito 3 · Mesa' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2.5 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#1C1F26] text-[#C59B27] shadow'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'gabarito_1' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">
                Gabarito 1 · Fato vs. História
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Contraste o fato neutro contra a narrativa criada pela mente.
              </p>
            </div>

            {/* Box 1: O Fato */}
            <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#CDAE83] block">
                01 · O Fato (Câmera Neutra)
              </span>
              <p className="text-[11px] text-[#94A3B8]">O que uma câmera neutra registraria, sem julgamentos ou adjetivos?</p>
              <div className="relative">
                <textarea
                  rows={4}
                  maxLength={500}
                  value={fact}
                  onChange={e => setFact(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all resize-none"
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <button type="button" className="text-[#94A3B8] hover:text-[#C59B27]">
                    <Mic className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] text-[#94A3B8]">{fact.length}/500</span>
                </div>
              </div>
            </div>

            {/* VS Divider */}
            <div className="flex items-center justify-center">
              <span className="px-3 py-1 bg-[#14161C] border border-[#232731] rounded-full text-[10px] font-bold text-[#C59B27] uppercase">
                VS
              </span>
            </div>

            {/* Box 2: A História */}
            <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#CDAE83] block">
                02 · A História (Narrativa Criada)
              </span>
              <p className="text-[11px] text-[#94A3B8]">O que a sua mente fabricou ou projetou sobre esse fato?</p>
              <div className="relative">
                <textarea
                  rows={4}
                  maxLength={500}
                  value={story}
                  onChange={e => setStory(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all resize-none"
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <button type="button" className="text-[#94A3B8] hover:text-[#C59B27]">
                    <Mic className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] text-[#94A3B8]">{story.length}/500</span>
                </div>
              </div>
            </div>

            {/* Box 3: Ferida Primária */}
            <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#CDAE83] block">
                03 · Ferida Primária Ativada
              </span>
              <p className="text-[11px] text-[#94A3B8]">Qual dor profunda foi acionada por essa história?</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {wounds.map(w => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setPrimaryWound(w)}
                    className={`py-2 px-4 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      primaryWound === w
                        ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                        : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Box 4: EID Inicial */}
            <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#CDAE83] block">
                    04 · EID Inicial (0 a 10)
                  </span>
                  <p className="text-[11px] text-[#94A3B8]">Nível de ativação emocional (Estado de Impacto Doloroso)</p>
                </div>
                <span className="w-10 h-10 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-center text-sm font-bold text-[#C59B27]">
                  {eidInitial}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={eidInitial}
                onChange={e => setEidInitial(parseInt(e.target.value, 10))}
                className="w-full accent-[#C59B27] cursor-pointer pt-2"
              />
            </div>

            {/* Submit Button */}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{saving ? 'Salvando...' : 'Salvar e Seguir para o Reprocessamento (3P)'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <p className="text-[11px] text-center text-[#94A3B8]">
              Salvo no Caderno de Campo digital · Etapa 4
            </p>
          </div>
        )}

        {activeTab === 'gabarito_2' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#C59B27]">Gabarito 2 · Reprocessamento em 3P</h3>
            <p className="text-xs text-[#94A3B8]">
              Ferramenta de observador neutro (Cinema Mental e Duplo Suspiro Fisiológico). Restrito ao autogoverno sem imersão em 1ª Posição.
            </p>
          </div>
        )}

        {activeTab === 'gabarito_3' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#C59B27]">Gabarito 3 · Mesa de Aliança</h3>
            <p className="text-xs text-[#94A3B8]">
              Saneamento financeiro, custo fixo, reserva de paz e pacto de transparência familiar.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
