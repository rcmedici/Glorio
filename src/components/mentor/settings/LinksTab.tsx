/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LinksTabProps {
  storeIosUrl: string;
  setStoreIosUrl: (val: string) => void;
  storeAndroidUrl: string;
  setStoreAndroidUrl: (val: string) => void;
  amazonBookUrl: string;
  setAmazonBookUrl: (val: string) => void;
  appSubscriptionUrl: string;
  setAppSubscriptionUrl: (val: string) => void;
  mentorship11Url: string;
  setMentorship11Url: (val: string) => void;
  handleSave: () => void;
  loading: boolean;
  savedStatus: string;
}

export const LinksTab: React.FC<LinksTabProps> = ({
  storeIosUrl,
  setStoreIosUrl,
  storeAndroidUrl,
  setStoreAndroidUrl,
  amazonBookUrl,
  setAmazonBookUrl,
  appSubscriptionUrl,
  setAppSubscriptionUrl,
  mentorship11Url,
  setMentorship11Url,
  handleSave,
  loading,
  savedStatus
}) => {
  return (
    <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-5">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">
          Links de Lojas, Livro e Pacotes
        </h3>
        <p className="text-[11px] text-[#94A3B8]">
          URLs oficiais de redirecionamento do ecossistema Glório.
        </p>
      </div>

      <div className="space-y-4 text-xs">
        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
            Link App Store (iOS) <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="url"
            required
            value={storeIosUrl}
            onChange={e => setStoreIosUrl(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
            Link Google Play (Android) <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="url"
            required
            value={storeAndroidUrl}
            onChange={e => setStoreAndroidUrl(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
            Link Livro Amazon <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="url"
            required
            value={amazonBookUrl}
            onChange={e => setAmazonBookUrl(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
            Link Assinatura App (Checkout) <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="url"
            required
            value={appSubscriptionUrl}
            onChange={e => setAppSubscriptionUrl(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
            Link Pacote Mentoria 1:1 <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="url"
            required
            value={mentorship11Url}
            onChange={e => setMentorship11Url(e.target.value)}
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer mt-4 flex items-center justify-center"
        >
          {loading ? 'Salvando...' : 'Salvar Links e Lojas'}
        </button>

        <p className="text-[11px] text-center text-[#94A3B8]">{savedStatus}</p>
      </div>
    </div>
  );
};
