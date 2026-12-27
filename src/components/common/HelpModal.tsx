/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Play, ExternalLink } from 'lucide-react';
import { stopNarration } from '../../lib/breathNarration';

interface HelpModalProps {
  video: { title: string; url: string; mode: string; screen?: string; description?: string; text?: string } | null;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ video, onClose }) => {
  if (!video) return null;

  const hasUrl = video.url && video.url.trim().length > 0;

  let embedUrl = video.url;
  if (embedUrl && embedUrl.includes('watch?v=')) {
    embedUrl = embedUrl.replace('watch?v=', 'embed/');
  }

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] light:bg-white border-b border-[#2A2E39] light:border-slate-300 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          AJUDA · {video.screen || 'GUIA'}
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            onClose();
          }}
          className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-6 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold font-['Montserrat'] text-[#CDAE83]">
            {video.title || 'Guia de Orientação da Tela'}
          </h3>
          <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed">
            {video.description || video.text || 'Instruções oficiais de governança comportamental, alinhamento em 3P e diretrizes para esta seção do método Glório.'}
          </p>
        </div>

        {hasUrl ? (
          <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-6 shadow-xl space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Vídeo Explicativo</h4>
            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 relative flex items-center justify-center">
              {embedUrl.includes('youtube.com/embed') || embedUrl.includes('youtu.be') ? (
                <iframe
                  src={embedUrl}
                  title={video.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
                  <Play className="w-10 h-10 text-[#CDAE83]" />
                  <p className="text-xs text-[#94A3B8]">Vídeo externo disponível para visualização.</p>
                  <a
                    href={video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#CDAE83] text-[#0D0E12] rounded-xl font-bold text-xs flex items-center gap-1.5"
                  >
                    <span>Abrir Vídeo</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-3xl p-8 text-center text-[#94A3B8] text-xs">
            Nenhum vídeo adicional cadastrado para esta tela no momento.
          </div>
        )}
      </div>
    </div>
  );
};
