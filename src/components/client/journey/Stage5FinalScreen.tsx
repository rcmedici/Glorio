/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, Check, Shield, Award } from 'lucide-react';
import { Stage4FinalModel, UserProfile } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface Stage5FinalScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const Stage5FinalScreen: React.FC<Stage5FinalScreenProps> = ({ user, onBack }) => {
  const [vows, setVows] = useState({
    votoRegulador: true,
    votoQuartoFechado: true,
    votoHardware: true,
  });
  const [signature, setSignature] = useState(user.full_name || 'Rodrigo Médici');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSign = async () => {
    setSaving(true);
    const docId = user.id;
    const payload: Stage4FinalModel = {
      id: docId,
      user_id: user.id,
      metanoia_identidade: 'Homem de Aliança e Governança',
      metanoia_quitacao: 'Passado reprocessado e integrado',
      votos: ['Voto Regulador', 'Voto do Quarto Fechado', 'Voto do Hardware'],
      pilares: ['Altar', 'Hardware', 'Lar', 'Negócios'],
      futuro: 'Governo e Legado',
      voto_solene: true,
      completed_at: new Date().toISOString()
    };
    await saveDocument('stage4_final', docId, payload);
    setSaving(false);
    setSuccess(true);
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
          <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">Etapa 5 · Conclusão & Voto</h1>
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
        
        {/* Header Intro */}
        <div className="text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block mb-1">
            Etapa Final · Encerramento de Ciclo
          </span>
          <h2 className="text-xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
            Metanoia & Posicionamento
          </h2>
          <p className="text-xs text-[#94A3B8]">
            A renovação da mente e o altar estabelecido (Rm 12:2)
          </p>
        </div>

        {/* Painel Glório 2x2 */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Painel Glório · Os 4 Pilares
          </span>
          <div className="grid grid-cols-2 gap-3">
            
            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#C59B27] block">Altar</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Presença, Ordem & Aliança</h4>
              <p className="text-[11px] text-[#94A3B8]">Consolidado</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#C59B27] block">Hardware</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Corpo, Sono & Rotina H+</h4>
              <p className="text-[11px] text-[#94A3B8]">84,5 kg · Estável</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#C59B27] block">Lar</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Esposa, Filhos & Mesa</h4>
              <p className="text-[11px] text-[#94A3B8]">Pacto de Paz</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#C59B27] block">Negócios</span>
              <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC]">Provisão, Trabalho & Finanças</h4>
              <p className="text-[11px] text-[#94A3B8]">Reserva de Paz Ok</p>
            </div>

          </div>
        </div>

        {/* Os 3 Votos de Autogoverno */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Os 3 Votos de Autogoverno
          </span>

          <div className="space-y-2.5">
            <label className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={vows.votoRegulador}
                onChange={e => setVows(v => ({ ...v, votoRegulador: e.target.checked }))}
                className="w-5 h-5 accent-[#C59B27] rounded mt-0.5"
              />
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">Voto Regulador</h4>
                <p className="text-[11px] text-[#94A3B8]">Compromisso com o domínio próprio e reprocessamento em 3P</p>
              </div>
            </label>

            <label className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={vows.votoQuartoFechado}
                onChange={e => setVows(v => ({ ...v, votoQuartoFechado: e.target.checked }))}
                className="w-5 h-5 accent-[#C59B27] rounded mt-0.5"
              />
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">Voto do Quarto Fechado</h4>
                <p className="text-[11px] text-[#94A3B8]">Sustentação silenciosa do altar pessoal e oração diária</p>
              </div>
            </label>

            <label className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={vows.votoHardware}
                onChange={e => setVows(v => ({ ...v, votoHardware: e.target.checked }))}
                className="w-5 h-5 accent-[#C59B27] rounded mt-0.5"
              />
              <div>
                <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">Voto do Hardware</h4>
                <p className="text-[11px] text-[#94A3B8]">Zelo intransigente pelo vaso: sono, sol, treino e pureza</p>
              </div>
            </label>
          </div>
        </div>

        {/* Voto Solene de Posicionamento Card */}
        <div className="bg-[#14161C] border-2 border-[#C59B27] rounded-3xl p-6 shadow-xl relative overflow-hidden space-y-4">
          <div className="flex items-center justify-center text-[#C59B27] mb-2">
            <Award className="w-8 h-8" />
          </div>
          <div className="text-center">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block mb-2">
              Voto Solene de Posicionamento
            </span>
            <p className="text-xs italic text-[#F8FAFC] leading-relaxed">
              &quot;Diante de Deus e de minha casa, firmo hoje meu posicionamento como homem de aliança, restaurador de herança e governante de minhas próprias inclinações.&quot;
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Assinatura Digital</label>
              <input
                type="text"
                value={signature}
                onChange={e => setSignature(e.target.value)}
                className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#C59B27] italic font-serif"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Data</label>
              <input
                type="text"
                disabled
                value={new Date().toLocaleDateString('pt-BR')}
                className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#94A3B8]"
              />
            </div>
          </div>
        </div>

        {success && (
          <div className="p-4 bg-emerald-950/40 border border-emerald-800 text-emerald-200 text-xs rounded-2xl text-center font-semibold">
            Voto firmado com sucesso! Alta Definitiva concedida.
          </div>
        )}

        {/* Submit Button */}
        <button
          type="button"
          onClick={handleSign}
          disabled={saving}
          className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>{saving ? 'Firmando Voto...' : 'Firmar Voto & Alta Definitiva'}</span>
        </button>

      </div>
    </div>
  );
};
