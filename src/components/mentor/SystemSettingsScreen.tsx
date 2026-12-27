/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { UserProfile } from '../../types/glorio';
import { getGlobalSettings, saveGlobalSettings, getGuideVideos, getBiblicalTrail, getAIConfig, getAIGeneralDirectives } from '../../lib/globalSettings';
import { LinksTab } from './settings/LinksTab';
import { AIBaseTab } from './settings/AIBaseTab';
import { BiblicalTrailTab } from './settings/BiblicalTrailTab';
import { VideosTab } from './settings/VideosTab';

interface SystemSettingsScreenProps {
  user: UserProfile;
}

export const SystemSettingsScreen: React.FC<SystemSettingsScreenProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'geral' | 'links' | 'videos' | 'ia' | 'trilha'>('geral');
  const [platformName, setPlatformName] = useState('GLORIO');
  const [minEnergy, setMinEnergy] = useState('50%');
  const [waterGoal, setWaterGoal] = useState('3.0');
  const [publicSignup, setPublicSignup] = useState(true);
  const [whatsappSupport, setWhatsappSupport] = useState('+55 (11) 99999-0000');
  const [termsVersion, setTermsVersion] = useState('4.0');
  const [authTermsNotice, setAuthTermsNotice] = useState('Ao prosseguir, você concorda com os termos e diretrizes de conduta definidos na plataforma.');
  const [termsText, setTermsText] = useState('Termos de Uso e Alinhamento do Método Glório...');
  
  const [storeIosUrl, setStoreIosUrl] = useState('https://apps.apple.com/app/glorio');
  const [storeAndroidUrl, setStoreAndroidUrl] = useState('https://play.google.com/store/apps/details?id=com.glorio.pro');
  const [amazonBookUrl, setAmazonBookUrl] = useState('https://amazon.com.br/dp/glorio');
  const [appSubscriptionUrl, setAppSubscriptionUrl] = useState('https://pay.glorio.pro/app');
  const [mentorship11Url, setMentorship11Url] = useState('https://pay.glorio.pro/mentoria');

  const [guideVideos, setGuideVideos] = useState<any[]>([]);
  const [biblicalEntries, setBiblicalEntries] = useState<any[]>([]);
  const [aiConfigs, setAiConfigs] = useState<Record<string, any>>({});
  const [aiGeneralDirectives, setAiGeneralDirectives] = useState<string>('');

  const [savedStatus, setSavedStatus] = useState('· Carregando...');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadAll() {
      try {
        const settings = await getGlobalSettings();
        setPlatformName(settings.platform_name || settings.platformName || 'GLORIO');
        setMinEnergy(settings.min_energy || settings.minEnergy || '50%');
        setWaterGoal(settings.water_goal || settings.waterGoal || '3.0');
        setPublicSignup(settings.public_signup ?? settings.publicSignup ?? true);
        setWhatsappSupport(settings.whatsapp_support || settings.whatsappSupport || '+55 (11) 99999-0000');
        setTermsVersion(settings.terms_version || settings.termsVersion || '4.0');
        setAuthTermsNotice(settings.login_terms_notice || settings.authTermsNotice || 'Ao prosseguir, você concorda com os termos e diretrizes de conduta definidos na plataforma.');
        setTermsText(settings.terms_modal_text || settings.termsText || 'Termos de Uso e Alinhamento...');
        setStoreIosUrl(settings.store_ios_url || 'https://apps.apple.com/app/glorio');
        setStoreAndroidUrl(settings.store_android_url || 'https://play.google.com/store/apps/details?id=com.glorio.pro');
        setAmazonBookUrl(settings.amazon_book_url || 'https://amazon.com.br/dp/glorio');
        setAppSubscriptionUrl(settings.app_subscription_url || 'https://pay.glorio.pro/app');
        setMentorship11Url(settings.mentorship_1_1_url || 'https://pay.glorio.pro/mentoria');

        const videos = await getGuideVideos();
        setGuideVideos(videos);

        const trail = await getBiblicalTrail();
        setBiblicalEntries(trail);

        const generalDir = await getAIGeneralDirectives();
        setAiGeneralDirectives(generalDir);

        const keys = ['mentor_chat', 'crisis_analysis', 'timeline_final_review', 'timeline_pub_card', 'journey_share_card', 'mentor_executive_report'];
        const configs: Record<string, any> = {};
        for (const k of keys) {
          configs[k] = await getAIConfig(k);
        }
        setAiConfigs(configs);

        setSavedStatus('· Salvo');
      } catch (e) {
        console.error('Error loading settings:', e);
        setSavedStatus('· Erro ao carregar configurações');
      }
    }
    loadAll();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setSavedStatus('· Salvando...');
    const success = await saveGlobalSettings({
      platform_name: platformName,
      platformName,
      min_energy: minEnergy,
      minEnergy,
      water_goal: waterGoal,
      waterGoal,
      public_signup: publicSignup,
      publicSignup,
      whatsapp_support: whatsappSupport,
      whatsappSupport,
      terms_version: termsVersion,
      termsVersion,
      login_terms_notice: authTermsNotice,
      authTermsNotice,
      terms_modal_text: termsText,
      termsText,
      store_ios_url: storeIosUrl,
      store_android_url: storeAndroidUrl,
      amazon_book_url: amazonBookUrl,
      app_subscription_url: appSubscriptionUrl,
      mentorship_1_1_url: mentorship11Url,
    });
    setLoading(false);
    if (success) {
      document.title = platformName;
      setSavedStatus(`· Salvo com sucesso por ${user.email}`);
    } else {
      setSavedStatus('· Erro ao salvar configurações gerais');
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28 pt-4">
      <div className="max-w-xl mx-auto px-4 space-y-6">
        
        <p className="text-xs text-[#94A3B8]">
          Painel de controle do sistema e diretrizes do método
        </p>

        {/* Horizontal Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'geral', label: 'Geral' },
            { id: 'links', label: 'Links & Lojas' },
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
                  ? 'bg-[#1C1F26] border-[#CDAE83] text-[#CDAE83]'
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
                  Nome da Plataforma (Título da Janela) <span className="text-[#CDAE83]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={platformName}
                  onChange={e => setPlatformName(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Energia Mínima para Reprocessamento <span className="text-[#CDAE83]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={minEnergy}
                  onChange={e => setMinEnergy(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Meta Hídrica Padrão (Litros) <span className="text-[#CDAE83]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={waterGoal}
                  onChange={e => setWaterGoal(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="font-bold text-[#F8FAFC] block">Autocadastro Gratuito Público</span>
                  <span className="text-[10px] text-[#94A3B8]">Permitir cadastro autônomo vindo do Google Sites</span>
                </div>
                <div 
                  onClick={() => setPublicSignup(!publicSignup)}
                  className={`w-11 h-6 rounded-full p-0.5 flex items-center cursor-pointer transition-all ${publicSignup ? 'bg-[#CDAE83] justify-end' : 'bg-[#232731] justify-start'}`}
                >
                  <div className="w-5 h-5 bg-[#0D0E12] rounded-full shadow" />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  WhatsApp de Suporte Oficial <span className="text-[#CDAE83]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={whatsappSupport}
                  onChange={e => setWhatsappSupport(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Texto de Aviso de Termos no Login (`login_terms_notice`) <span className="text-[#CDAE83]">*</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={authTermsNotice}
                  onChange={e => setAuthTermsNotice(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Texto Completo dos Termos - Modal (`terms_modal_text`) <span className="text-[#CDAE83]">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={termsText}
                  onChange={e => setTermsText(e.target.value)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">
                  Versão Atual dos Termos <span className="text-[#CDAE83]">*</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    required
                    value={termsVersion}
                    onChange={e => setTermsVersion(e.target.value)}
                    className="w-28 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                disabled={loading}
                className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer mt-4 flex items-center justify-center"
              >
                {loading ? 'Salvando...' : 'Salvar Configurações Gerais'}
              </button>

              <p className="text-[11px] text-center text-[#94A3B8]">{savedStatus}</p>
            </div>
          </div>
        )}

        {activeTab === 'links' && (
          <LinksTab
            storeIosUrl={storeIosUrl}
            setStoreIosUrl={setStoreIosUrl}
            storeAndroidUrl={storeAndroidUrl}
            setStoreAndroidUrl={setStoreAndroidUrl}
            amazonBookUrl={amazonBookUrl}
            setAmazonBookUrl={setAmazonBookUrl}
            appSubscriptionUrl={appSubscriptionUrl}
            setAppSubscriptionUrl={setAppSubscriptionUrl}
            mentorship11Url={mentorship11Url}
            setMentorship11Url={setMentorship11Url}
            handleSave={handleSave}
            loading={loading}
            savedStatus={savedStatus}
          />
        )}

        {activeTab === 'videos' && (
          <VideosTab guideVideos={guideVideos} setGuideVideos={setGuideVideos} user={user} />
        )}

        {activeTab === 'ia' && (
          <AIBaseTab 
            aiConfigs={aiConfigs} 
            setAiConfigs={setAiConfigs} 
            aiGeneralDirectives={aiGeneralDirectives}
            setAiGeneralDirectives={setAiGeneralDirectives}
            user={user} 
          />
        )}

        {activeTab === 'trilha' && (
          <BiblicalTrailTab biblicalEntries={biblicalEntries} setBiblicalEntries={setBiblicalEntries} user={user} />
        )}

      </div>
    </div>
  );
};
