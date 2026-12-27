/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShieldCheck, Eye, Scale, Lock, Check } from 'lucide-react';
import { saveDocument } from '../../lib/repository';
import { auth } from '../../lib/firebase';
import { UserProfile } from '../../types/glorio';
import { getGlobalSettings } from '../../lib/globalSettings';

interface TermsModalProps {
  user: UserProfile;
  onAccepted: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ user, onAccepted }) => {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [termsText, setTermsText] = useState('');
  const [termsVersion, setTermsVersion] = useState('4.0');

  useEffect(() => {
    getGlobalSettings().then(settings => {
      setTermsText(settings.terms_modal_text || settings.termsText || '');
      const ver = settings.terms_version || settings.termsVersion;
      if (ver) {
        setTermsVersion(String(ver));
      }
    });
  }, []);

  const handleAccept = async () => {
    if (!accepted) return;
    setLoading(true);
    setErrorMsg('');

    const now = new Date().toISOString();
    const updatedData: Partial<UserProfile> = {
      termsAccepted: true,
      termsVersion: termsVersion,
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
        <div className="w-12 h-1.5 bg-[#CDAE83] rounded-full mx-auto mb-6 shrink-0" />

        {/* Header */}
        <div className="text-center mb-6">
          <span className="text-xs font-semibold uppercase tracking-widest text-[#CDAE83] block mb-1">
            Contrato de Engenharia Comportamental
          </span>
          <h2 className="text-2xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-2">
            Termos de Uso e Alinhamento
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Diretrizes e termos definidos nas Configurações Globais da plataforma:
          </p>
        </div>

        {/* Dynamic Terms Text from Global Settings */}
        <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-5 mb-6 space-y-3">
          <p className="text-xs text-[#F8FAFC] leading-relaxed whitespace-pre-line">
            {termsText || 'Carregando termos...'}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-950/40 border border-red-800 text-red-200 text-xs rounded-xl">
            {errorMsg}
          </div>
        )}

        {/* Checkbox */}
        <label className="flex items-center gap-3 p-3 bg-[#1C1F26] border border-[#232731] rounded-2xl cursor-pointer mb-6 hover:border-[#CDAE83]/50 transition-all min-h-[44px]">
          <div className={`w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${accepted ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12]' : 'border-[#2A2E39] bg-[#14161C]'}`}>
            {accepted && <Check className="w-4 h-4 stroke-[3]" />}
          </div>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
            className="sr-only"
          />
          <span className="text-xs font-medium text-[#F8FAFC] select-none">
            Li, compreendo e aceito os termos da plataforma <span className="text-[#CDAE83]">*</span>
          </span>
        </label>

        {/* Submit button */}
        <button
          onClick={handleAccept}
          disabled={!accepted || loading}
          className={`w-full py-4 rounded-2xl font-['Montserrat'] font-bold text-sm tracking-wider uppercase transition-all min-h-[48px] flex items-center justify-center ${
            accepted && !loading
              ? 'bg-[#CDAE83] text-[#0D0E12] hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 cursor-pointer'
              : 'bg-[#CDAE83]/40 text-[#0D0E12]/50 cursor-not-allowed'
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
