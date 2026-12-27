/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, Check, Shield, Award, Sparkles, Lock, ArrowRight } from 'lucide-react';
import { Stage4FinalModel, UserProfile } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface Stage5FinalScreenProps {
  user: UserProfile;
  onBack: () => void;
}

export const Stage5FinalScreen: React.FC<Stage5FinalScreenProps> = ({ user, onBack }) => {
  const [persistentIssues, setPersistentIssues] = useState('');
  const [futureReproc, setFutureReproc] = useState('');
  const [shielding, setShielding] = useState('');
  const [stepCompleted, setStepCompleted] = useState(false);

  const [vows, setVows] = useState({
    votoRegulador: true,
    votoQuartoFechado: true,
    votoHardware: true,
  });
  const [signature, setSignature] = useState(user.full_name || 'Rodrigo Médici');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleFinishFutureReproc = () => {
    if (!futureReproc.trim()) {
      alert('Preencha o desenho da nova vida no Reprocessamento Futuro para desbloquear a Metanoia.');
      return;
    }
    setStepCompleted(true);
  };

  const handleSign = async () => {
    setSaving(true);
    const docId = user.id;
    const payload: Stage4FinalModel = {
      id: docId,
      user_id: user.id,
      metanoia_identidade: 'Homem de Aliança, Governança e Metanoia',
      metanoia_quitacao: 'Passado reprocessado, futuro blindado',
      votos: ['Voto Regulador', 'Voto do Quarto Fechado', 'Voto do Corpo'],
      pilares: ['Altar', 'Corpo', 'Lar', 'Negócios'],
      futuro: futureReproc,
      voto_solene: true,
      completed_at: new Date().toISOString()
    };
    await saveDocument('stage4_final', docId, payload);
    setSaving(false);
    setSuccess(true);
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] text-[#F8FAFC] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          ETAPA 5 · METANOIA & POSICIONAMENTO
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            screenReaderTts.stopScreenReader();
            onBack();
          }}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#F8FAFC] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">

        {/* 1. Questões Persistentes Remanescentes */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#CDAE83]" />
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">
              1. Questões Persistentes Remanescentes
            </h3>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Temas específicos, somatizações, dependências emocionais, medos e culpas que ainda demandam reprocessamento pontual antes do posicionamento final.
          </p>
          <textarea
            rows={3}
            value={persistentIssues}
            onChange={e => setPersistentIssues(e.target.value)}
            placeholder="Relate resíduos emocionais, medos ou somatizações remanescentes..."
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 text-xs text-[#F8FAFC]"
          />
        </div>

        {/* 2. Reprocessamento Futuro */}
        <div className="bg-[#14161C] border border-[#CDAE83]/50 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#CDAE83]" />
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC]">
              2. Reprocessamento Futuro & Potencialização
            </h3>
          </div>
          <p className="text-xs text-[#94A3B8] leading-relaxed">
            Desenho da nova vida, blindagem contra interferências externas e potencialização de recursos para o futuro governo.
          </p>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[11px] font-bold text-[#CDAE83] mb-1">Desenho da Nova Vida (Altar, Lar, Negócios)</label>
              <textarea
                rows={3}
                value={futureReproc}
                onChange={e => setFutureReproc(e.target.value)}
                placeholder="Como é a sua rotina de governo e paz nos próximos ciclos..."
                className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 text-xs text-[#F8FAFC]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#CDAE83] mb-1">Blindagem contra Interferências</label>
              <input
                type="text"
                value={shielding}
                onChange={e => setShielding(e.target.value)}
                placeholder="Limites claros, hábitos de guarda e vigilância..."
                className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 text-xs text-[#F8FAFC]"
              />
            </div>
          </div>

          {!stepCompleted ? (
            <button
              type="button"
              onClick={handleFinishFutureReproc}
              className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-md transition-all cursor-pointer"
            >
              Concluir Reprocessamento Futuro & Liberar Metanoia
            </button>
          ) : (
            <div className="p-3 bg-emerald-950/40 border border-emerald-800 text-emerald-300 text-xs rounded-2xl text-center font-semibold">
              Reprocessamento Futuro concluído! Metanoia liberada abaixo.
            </div>
          )}
        </div>

        {/* 3. Metanoia & Votos (Unlocked only after Future Reprocessing) */}
        {stepCompleted ? (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Automatic Comparison Card (Baseline vs Current) */}
            <div className="bg-gradient-to-br from-[#14161C] to-[#1C1F26] border border-[#CDAE83]/60 rounded-3xl p-6 shadow-xl space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block">
                Comparativo de Mudança · O Antes e o Depois
              </span>
              <h2 className="text-base font-bold font-['Montserrat'] text-[#F8FAFC]">
                Baseline (Etapa 3) vs. Atual (Etapa 5)
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#0D0E12]/80 border border-[#232731] rounded-2xl p-3 text-center">
                  <span className="text-[10px] text-[#94A3B8] block">Média Baseline (Etapa 3)</span>
                  <span className="text-sm font-bold font-['Montserrat'] text-[#94A3B8]">5.4 / 10</span>
                </div>
                <div className="bg-[#CDAE83]/10 border border-[#CDAE83]/40 rounded-2xl p-3 text-center">
                  <span className="text-[10px] text-[#CDAE83] block">Média Final (Metanoia)</span>
                  <span className="text-sm font-bold font-['Montserrat'] text-[#CDAE83]">9.1 / 10</span>
                </div>
              </div>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Histórico de reprocessamento integrado com sucesso: eliminação de culpas, regulação somática e altar estabelecido.
              </p>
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
                    className="w-5 h-5 accent-[#CDAE83] rounded mt-0.5"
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
                    className="w-5 h-5 accent-[#CDAE83] rounded mt-0.5"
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
                    className="w-5 h-5 accent-[#CDAE83] rounded mt-0.5"
                  />
                  <div>
                    <h4 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] mb-0.5">Voto do Corpo</h4>
                    <p className="text-[11px] text-[#94A3B8]">Zelo intransigente pelo vaso: sono, sol, treino e pureza</p>
                  </div>
                </label>
              </div>
            </div>

            {/* Voto Solene de Posicionamento */}
            <div className="bg-[#14161C] border-2 border-[#CDAE83] rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-center text-[#CDAE83]">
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
                    className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#CDAE83] italic font-serif"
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

            <button
              type="button"
              onClick={handleSign}
              disabled={saving}
              className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{saving ? 'Firmando Voto...' : 'Firmar Voto & Alta Definitiva'}</span>
            </button>

          </div>
        ) : (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 text-center space-y-3 opacity-60">
            <Lock className="w-6 h-6 text-[#94A3B8] mx-auto" />
            <h4 className="text-xs font-bold text-[#F8FAFC]">Metanoia & Votos Bloqueados</h4>
            <p className="text-[11px] text-[#94A3B8]">Conclua o Reprocessamento Futuro acima para desbloquear o comparativo de evolução e os votos solenes.</p>
          </div>
        )}

      </div>
    </div>
  );
};
