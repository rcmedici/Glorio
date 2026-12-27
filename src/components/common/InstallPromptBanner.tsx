/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';

export const InstallPromptBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState<boolean>(false);
  const [isIOS, setIsIOS] = useState<boolean>(false);

  useEffect(() => {
    // Check if already installed
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone === true;
    if (isStandalone) {
      return;
    }

    // Check localStorage dismissal
    const dismissed = localStorage.getItem('glorio_pwa_dismissed');
    if (dismissed) {
      const dismissedTime = Number(dismissed);
      if (Date.now() - dismissedTime < 3 * 24 * 60 * 60 * 1000) {
        return; // dismissed within last 3 days
      }
    }

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    if (isIosDevice) {
      setShowBanner(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowBanner(false);
      }
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('glorio_pwa_dismissed', Date.now().toString());
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-40 max-w-md mx-auto bg-[#14161C] border border-[#CDAE83]/40 rounded-2xl p-4 shadow-2xl flex items-center justify-between gap-3 text-xs text-[#F8FAFC]">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#CDAE83]/15 border border-[#CDAE83]/40 flex items-center justify-center text-[#CDAE83] shrink-0">
          <Smartphone className="w-5 h-5" />
        </div>
        <div>
          <span className="font-bold font-['Montserrat'] text-[#CDAE83] block mb-0.5">
            Instalar GLÓRIO
          </span>
          <p className="text-[11px] text-[#94A3B8] leading-tight">
            {isIOS ? (
              <>Toque em <Share className="w-3 h-3 inline mx-0.5 text-[#CDAE83]" /> e selecione <strong className="text-[#F8FAFC]">Adicionar à Tela de Início</strong>.</>
            ) : (
              'Tenha acesso rápido e experiência nativa em tela cheia.'
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {!isIOS && deferredPrompt && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="px-3 py-2 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[10px] uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Instalar</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          className="p-1.5 text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          title="Fechar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
