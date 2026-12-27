/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { X, Play, AlertTriangle } from 'lucide-react';
import { extractYouTubeVideoId } from '../../../lib/groupSessionsEngine';
import { logErrorEvent } from '../../../lib/logger';

interface YouTubeEmbedModalProps {
  youtubeUrl?: string;
  sessionTitle?: string;
  onClose: () => void;
}

export const YouTubeEmbedModal: React.FC<YouTubeEmbedModalProps> = ({ youtubeUrl, sessionTitle, onClose }) => {
  const videoId = extractYouTubeVideoId(youtubeUrl);

  useEffect(() => {
    if (!videoId && youtubeUrl) {
      logErrorEvent({
        severity: 'low',
        source: 'frontend',
        module: 'youtube_embed_modal',
        message: `Invalid or unparseable YouTube URL provided: ${youtubeUrl}`
      });
    }

    // Cleanup on unmount (zero audio residual)
    return () => {
      // Force unmount cleanup
    };
  }, [videoId, youtubeUrl]);

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 max-w-xl w-full space-y-4 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#232731] light:border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Play className="w-4 h-4 text-[#CDAE83]" />
            <h3 className="text-xs font-bold font-['Montserrat'] uppercase text-[#CDAE83]">
              {sessionTitle || 'Gravação da Sessão em Grupo'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 bg-[#1C1F26] light:bg-slate-100 rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Frame or Fallback */}
        {videoId ? (
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-[#232731]">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`}
              title={sessionTitle || 'YouTube Video'}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="p-8 bg-[#1C1F26] light:bg-slate-50 border border-amber-500/30 rounded-2xl text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <p className="text-xs text-[#94A3B8] light:text-slate-600">
              Link de vídeo inválido ou gravação ainda não publicada para esta sessão.
            </p>
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow"
          >
            Fechar Janela
          </button>
        </div>

      </div>
    </div>
  );
};
