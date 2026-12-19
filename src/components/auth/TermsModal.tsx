/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShieldCheck, Eye, Scale, Lock, Check } from 'lucide-react';
import { saveDocument } from '../../lib/repository';
import { auth } from '../../lib/firebase';
import { UserProfile } from '../../types/glorio';

interface TermsModalProps {
  user: UserProfile;
  onAccepted: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ user, onAccepted }) => {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAccept = async () => {
    if (!accepted) return;
    setLoading(true);
    setErrorMsg('');

    const now = new Date().toISOString();
    const updatedData: Partial<UserProfile> = {
      termsAccepted: true,
      termsVersion: '4.0',
      termsAcceptedAt: now,
      profile_completed: user.profile_completed || false,
    };

    const path = `users/${user.id}`;
    console.log('[TermsModal Debug]', {
      currentUserUid: auth.currentUser?.uid,
      path,
      payload: updatedData
    });

    const res = await saveDocument('users', user.id, updatedData);
    setLoading(false);

    if (res.error) {
      setErrorMsg(`Erro ao salvar aceite: ${res.error}`);
      return;
    }

    onAccepted();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-[#14161C] border border-[#232731] rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl flex flex-col max-h-[90vh] overflow-y-auto">
        {/* Handle bar */}
        <div className="w-12 h-1.5 bg-[#C59B27] rounded-full mx-auto mb-6 shrink-0" />

        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#C59B27] block mb-1">
            Contrato de Engenharia Comportamental
          </span>
          <h2 className="text-2xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-2">
            Termos de Uso e Alinhamento
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Leia os 4 pilares do Método Glório antes de acessar a plataforma:
          </p>
        </div>

        {/* 4 Bullet Cards */}
        <div className="space-y-3 mb-6 flex-1">
          {/* Card 1 */}
          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2 bg-[#C59B27]/10 rounded-xl text-[#C59B27] shrink-0 mt-0.5">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F8FAFC] font-['Montserrat'] mb-1">
                01. Escopo Comportamental
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Esta é uma plataforma de autogoverno e engenharia comportamental. Não substitui tratamentos médicos ou psicológicos.
              </p>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2 bg-[#C59B27]/10 rounded-xl text-[#C59B27] shrink-0 mt-0.5">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F8FAFC] font-['Montserrat'] mb-1">
                02. Autoaplicação Estritamente em 3P
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                No uso autônomo, o reprocessamento opera apenas em 3ª Posição Perceptiva (observador neutro). A 1ª Posição é restrita à mentoria 1:1 conduzida por um Mentor.
              </p>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2 bg-[#C59B27]/10 rounded-xl text-[#C59B27] shrink-0 mt-0.5">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F8FAFC] font-['Montserrat'] mb-1">
                03. Responsabilidade Individual
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Você é o único autor e responsável pela execução diária do seu hardware biológico, rotinas e cadernos de campo.
              </p>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-start gap-3">
            <div className="p-2 bg-[#C59B27]/10 rounded-xl text-[#C59B27] shrink-0 mt-0.5">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F8FAFC] font-['Montserrat'] mb-1">
                04. Privacidade e Blindagem de Dados
              </h3>
              <p className="text-xs text-[#94A3B8] leading-relaxed">
                Seus registros íntimos, EID e anotações são criptografados e confidenciais. Nenhum dado é compartilhado com terceiros.
              </p>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Checkbox */}
        <label className="flex items-center gap-3 p-3 bg-[#1C1F26] border border-[#232731] rounded-2xl cursor-pointer mb-6 hover:border-[#C59B27]/50 transition-all min-h-[44px]">
          <div className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${accepted ? 'bg-[#C59B27] border-[#C59B27] text-[#0D0E12]' : 'border-[#2A2E39] bg-[#14161C]'}`}>
            {accepted && <Check className="w-4 h-4 stroke-[3]" />}
          </div>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="sr-only"
          />
          <span className="text-xs font-medium text-[#F8FAFC] select-none">
            Li, compreendo e aceito os termos do Método Glório v4.0
          </span>
        </label>

        {/* Submit button */}
        <button
          onClick={handleAccept}
          disabled={!accepted || loading}
          className={`w-full py-4 rounded-2xl font-['Montserrat'] font-bold text-sm tracking-wider uppercase transition-all min-h-[48px] flex items-center justify-center ${
            accepted && !loading
              ? 'bg-[#C59B27] text-[#0D0E12] hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 cursor-pointer'
              : 'bg-[#C59B27]/40 text-[#0D0E12]/50 cursor-not-allowed'
          }`}
        >
          {loading ? 'Salvando...' : 'Aceitar e Continuar'}
        </button>

        <p className="text-[11px] text-center text-[#94A3B8] mt-4">
          Acesso bloqueado até a confirmação dos termos.
        </p>
      </div>
    </div>
  );
};
