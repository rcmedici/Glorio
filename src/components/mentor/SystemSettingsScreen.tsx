/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, HelpCircle, Save, Shield } from 'lucide-react';
import { UserProfile } from '../../types/glorio';

interface SystemSettingsScreenProps {
  user: UserProfile;
}

export const SystemSettingsScreen: React.FC<SystemSettingsScreenProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'links' | 'comunicados' | 'videos' | 'ia' | 'trilha'>('geral');
  const [platformName, setPlatformName] = useState('GLORIO v4.0');
  const [minEnergy, setMinEnergy] = useState('50%');
  const [waterGoal, setWaterGoal] = useState('3.0');
  const [publicSignup, setPublicSignup] = useState(true);
  const [whatsappSupport, setWhatsappSupport] = useState('+55 (11) 99999-0000');
  const [termsVersion, setTermsVersion] = useState('4.0');
  const [savedStatus, setSavedStatus] = useState('· Salvo há 2 min por contato@glorio.pro');

  const handleSave = () => {
    setSavedStatus('· Salvando...');
    setTimeout(() => {
      setSavedStatus(`· Salvo agora por ${user.email}`);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-bold font-['Montserrat'] tracking-wider">Configurações Globais</h1>
          <span className="text-[10px] bg-amber-950/40 border border-[#C59B27] text-[#C59B27] px-2 py-0.5 rounded-md font-semibold">· Admin</span>
        </div>
        <button 
          type="button" 
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        <p className="text-xs text-[#94A3B8]">
          Painel de controle do sistema e diretrizes do método
        </p>

        {/* Horizontal Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'geral', label: 'Geral' },
            { id: 'links', label: 'Links Externos' },
            { id: 'comunicados', label: 'Comunicados' },
            { id: 'videos', label: 'Vídeos Guia' },
            { id: 'ia', label: 'Base IA' },
            { id: 'trilha', label: 'Trilha Bíblica' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-4 rounded-xl border text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#1C1F26] border-[#C59B27] text-[#C59B27]'
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'geral' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 shadow-xl space-y-5">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-1">
                Configurações Gerais da Plataforma
              </h3>
              <p className="text-[11px] text-[#94A3B8]">
                Gerenciamento de parâmetros padrão e regras de negócio do ecossistema.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Nome da Plataforma
                </label>
                <input
                  type="text"
                  value={platformName}
                  onChange={e => setPlatformName(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Energia Mínima para Reprocessamento
                </label>
                <input
                  type="text"
                  value={minEnergy}
                  onChange={e => setMinEnergy(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
                />
                <p className="text-[10px] text-[#94A3B8] mt-1">
                  Bloqueio preventivo no Gabarito 2 caso a energia do dia seja menor que 50%.
                </p>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Meta Hídrica Padrão (Litros)
                </label>
                <input
                  type="text"
                  value={waterGoal}
                  onChange={e => setWaterGoal(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="font-bold text-[#F8FAFC] block">Autocadastro Gratuito Público</span>
                  <span className="text-[10px] text-[#94A3B8]">Permitir cadastro autônomo vindo do Google Sites</span>
                </div>
                <div 
                  onClick={() => setPublicSignup(!publicSignup)}
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center cursor-pointer transition-all ${publicSignup ? 'bg-[#C59B27] justify-end' : 'bg-[#232731] justify-start'}`}
                >
                  <div className="w-5 h-5 bg-[#0D0E12] rounded-full shadow" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  WhatsApp de Suporte Oficial
                </label>
                <input
                  type="text"
                  value={whatsappSupport}
                  onChange={e => setWhatsappSupport(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Versão Atual dos Termos
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={termsVersion}
                    onChange={e => setTermsVersion(e.target.value)}
                    className="w-28 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#C59B27]"
                  />
                  <button
                    type="button"
                    onClick={() => alert('Novo aceite exigido para todos os usuários no próximo login.')}
                    className="py-3 px-4 bg-[#1C1F26] border border-[#C59B27]/40 text-[#C59B27] font-bold rounded-2xl text-[11px] hover:bg-[#C59B27]/10 transition-all cursor-pointer"
                  >
                    Exigir novo aceite dos usuários
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer mt-4"
              >
                Salvar Configurações Gerais
              </button>

              <p className="text-[11px] text-center text-[#94A3B8]">{savedStatus}</p>
            </div>
          </div>
        )}

        {activeTab !== 'geral' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 text-center space-y-4">
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#C59B27] capitalize">Módulo {activeTab}</h3>
            <p className="text-xs text-[#94A3B8]">
              Configurações e parâmetros avançados para {activeTab} prontos para customização.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
