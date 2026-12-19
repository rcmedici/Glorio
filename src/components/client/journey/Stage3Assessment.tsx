/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { HelpCircle, ChevronLeft, ArrowRight, Check } from 'lucide-react';
import { AssessmentModel, UserProfile } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface Stage3AssessmentProps {
  user: UserProfile;
  onBack: () => void;
  onCompleted: () => void;
}

export const Stage3Assessment: React.FC<Stage3AssessmentProps> = ({ user, onBack, onCompleted }) => {
  const [step, setStep] = useState<number>(5); // Default to Step 5 as in screenshot
  const [axes, setAxes] = useState<Record<string, number>>({
    'Paz no Lar': 7,
    'Paternidade': 8,
    'Trabalho': 6,
    'Finanças': 7,
    'Altar': 8,
    'Hardware': 7,
    'Sono': 6,
    'Domínio': 7,
    'Clareza': 8
  });
  const [loading, setLoading] = useState<boolean>(false);

  const axisList = [
    'Paz no Lar', 'Paternidade', 'Trabalho', 'Finanças', 
    'Altar', 'Hardware', 'Sono', 'Domínio', 'Clareza'
  ];

  const handleSliderChange = (axis: string, val: number) => {
    setAxes(prev => ({ ...prev, [axis]: val }));
  };

  const handleSave = async () => {
    setLoading(true);
    const assessmentData: AssessmentModel = {
      id: user.id,
      bronca_principal: '',
      objetivos_iniciais: '',
      tempo_arrastamento: '',
      precos_problema: '',
      media_sono_inicial_horas: 7,
      estouros_semana_inicial: 2,
      reacao_dominante: '',
      distribuicao_reacoes: {},
      ressaca_moral: '',
      somatic_points: 0,
      thematic_patterns: [],
      uso_alcool: '',
      como_acorda: '',
      clima_casa_pais: '',
      figura_pai: '',
      cobranca_menino_perfeito: '',
      frase_vida: '',
      conexao_deus: '',
      roda_baseline: axes,
      roda_atual: axes,
      completed: true,
      history: []
    };

    await saveDocument('assessments', user.id, assessmentData);
    setLoading(false);
    onCompleted();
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
          <h1 className="text-base font-bold font-['Montserrat'] tracking-wider">Anamnese Inicial</h1>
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
        
        {/* Wizard Progress Bar */}
        <div className="space-y-2">
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map(s => (
              <div 
                key={s} 
                className={`h-2 rounded-full ${s <= step ? 'bg-[#C59B27]' : 'bg-[#1C1F26] border border-[#232731]'}`} 
              />
            ))}
          </div>
          <p className="text-xs text-center font-['Montserrat'] font-semibold text-[#CDAE83]">
            Passo {step} de 5 · Roda dos 9 Eixos
          </p>
        </div>

        {/* Header Description */}
        <div className="text-center">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#F8FAFC] mb-1">
            Step 5: Assessment das 9 Dimensões
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Avalie de 1 a 10 seu nível atual de autogoverno em cada dimensão:
          </p>
        </div>

        {/* Radar 9 Axes SVG Chart */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 flex flex-col items-center shadow-xl relative">
          <div className="w-64 h-64 relative flex items-center justify-center">
            <svg className="w-full h-full text-[#C59B27]" viewBox="0 0 200 200">
              {/* Concentric spiderwebs */}
              <polygon points="100,30 149,49 170,90 159,139 120,165 80,165 41,139 30,90 51,49" fill="none" stroke="#232731" strokeWidth="1" />
              <polygon points="100,50 132,63 146,95 138,131 110,149 70,149 42,131 34,95 48,63" fill="none" stroke="#232731" strokeWidth="1" />
              <polygon points="100,70 116,77 123,100 119,123 100,135 60,135 43,123 38,100 64,77" fill="none" stroke="#232731" strokeWidth="1" />
              
              {/* Data Polygon */}
              <polygon 
                points="100,45 138,58 140,95 130,128 110,140 75,140 50,120 42,95 55,60" 
                fill="#C59B27" 
                fillOpacity="0.25" 
                stroke="#C59B27" 
                strokeWidth="2" 
              />
            </svg>
          </div>
          <span className="text-xs font-semibold text-[#CDAE83] mt-2">
            Radar de Autogoverno (Baseline)
          </span>
        </div>

        {/* Sliders List */}
        <div className="space-y-3">
          {axisList.map((axis, idx) => {
            const val = axes[axis] || 7;
            return (
              <div key={axis} className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-3 shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">
                    0{idx + 1} · {axis}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 bg-[#1C1F26] border border-[#232731] rounded-xl flex items-center justify-center text-xs font-bold text-[#C59B27]">
                      {val}
                    </span>
                    <button 
                      type="button"
                      onClick={() => handleSliderChange(axis, 0)}
                      className="text-[10px] bg-[#1C1F26] border border-[#232731] px-2.5 py-1.5 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all"
                    >
                      Sem Nota
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={val}
                  onChange={e => handleSliderChange(axis, parseInt(e.target.value, 10))}
                  className="w-full accent-[#C59B27] cursor-pointer"
                />
              </div>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="grid grid-cols-2 gap-3 pt-4">
          <button
            type="button"
            onClick={onBack}
            className="py-4 bg-[#14161C] border border-[#232731] rounded-2xl font-['Montserrat'] font-bold text-xs tracking-wider uppercase text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          >
            Voltar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer"
          >
            {loading ? 'Salvando...' : 'Concluir Anamnese'}
          </button>
        </div>

      </div>
    </div>
  );
};
