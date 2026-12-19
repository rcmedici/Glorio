/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, BookOpen, Mic, Check } from 'lucide-react';
import { UserProfile } from '../../../types/glorio';

interface BiblicalTrailScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const BiblicalTrailScreen: React.FC<BiblicalTrailScreenProps> = ({ user, onBack }) => {
  const [stageFilter, setStageFilter] = useState('Etapa 3 · Anamnese');
  const [blockFilter, setBlockFilter] = useState('D · 11-14 anos');
  const [reflectionAnswer, setReflectionAnswer] = useState('');
  const [completed, setCompleted] = useState(false);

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
          <h1 className="text-base font-bold font-['Montserrat'] tracking-wider">Trilha Bíblica</h1>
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
        
        <p className="text-xs text-[#94A3B8] text-center">
          Alinhamento espiritual contínuo vinculado à sua caminhada
        </p>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-3">
          <select 
            value={stageFilter}
            onChange={e => setStageFilter(e.target.value)}
            className="w-full bg-[#14161C] border border-[#232731] rounded-2xl px-3 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
          >
            <option>Etapa 3 · Anamnese</option>
            <option>Etapa 1 · Perfil e Rotina</option>
            <option>Etapa 2 · Fundamentos</option>
          </select>

          <select 
            value={blockFilter}
            onChange={e => setBlockFilter(e.target.value)}
            className="w-full bg-[#14161C] border border-[#232731] rounded-2xl px-3 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
          >
            <option>D · 11-14 anos</option>
            <option>A · 0-3 anos</option>
            <option>B · 4-6 anos</option>
          </select>
        </div>

        {/* Scripture Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 space-y-5 shadow-xl">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block mb-1">
              Ref: Provérbios 4:23-27
            </span>
            <h2 className="text-xl font-bold font-['Montserrat'] text-[#F8FAFC]">
              Guarda o Teu Coração
            </h2>
          </div>

          <div className="bg-[#1C1F26] border-l-4 border-[#C59B27] rounded-r-2xl p-4 italic text-xs text-[#CDAE83] leading-relaxed">
            &quot;Acima de tudo o que se deve guardar, guarda o teu coração, porque dele procedem as fontes da vida. Desvia de ti a falsidade da boca, e afasta de ti a perversidade dos lábios.&quot;
            <span className="block not-italic text-[10px] text-[#94A3B8] mt-2">— Provérbios 4:23-24</span>
          </div>

          <p className="text-xs text-[#94A3B8] leading-relaxed">
            A amígdala reage em milissegundos à ameaça percebida, mas a sabedoria bíblica já alertava sobre a vigilância do centro das afeições e decisões. Guardar o coração no método Glório não é isolamento, mas engenharia comportamental: estabelecer sentinelas sobre o que entra pelos olhos, ouvidos e rotinas, garantindo que o hardware biológico sirva ao espírito.
          </p>

          {/* Reflection Question Box */}
          <div className="bg-[#1C1F26] border-2 border-[#C59B27]/40 rounded-2xl p-4 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#C59B27] block">
              🔥 Pergunta de Reflexão
            </span>
            <p className="text-xs font-medium text-[#F8FAFC]">
              Quais estímulos ou narrativas você tem permitido entrar sem filtro em sua rotina que hoje ameaçam o seu autogoverno?
            </p>
            <div className="relative">
              <textarea
                rows={3}
                value={reflectionAnswer}
                onChange={e => setReflectionAnswer(e.target.value)}
                placeholder="Anotar resposta no caderno de campo..."
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#C59B27] resize-none"
              />
              <button type="button" className="absolute bottom-3 right-3 text-[#94A3B8] hover:text-[#C59B27]">
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {completed && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs rounded-2xl text-center font-semibold">
            Leitura concluída com sucesso! +15 XP adicionados.
          </div>
        )}

        {/* Submit Button */}
        <button
          type="button"
          onClick={() => setCompleted(true)}
          className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5"
        >
          <span>Concluir Leitura do Dia</span>
          <span className="text-[10px] font-normal text-[#0D0E12]/70">Marcar como lido · +15 XP</span>
        </button>

      </div>
    </div>
  );
};
