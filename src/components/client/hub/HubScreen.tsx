/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Calendar, Share2, Clock, CheckCircle2, Play, Sparkles, Lock, Video
} from 'lucide-react';
import { UserProfile, GroupSessionEventModel } from '../../../types/glorio';
import { getGlobalSettings, GlobalSettings } from '../../../lib/globalSettings';
import { queryDocuments } from '../../../lib/repository';
import { formatSessionDateTime, isMeetWindowActive } from '../../../lib/groupSessionsEngine';
import { YouTubeEmbedModal } from './YouTubeEmbedModal';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface HubScreenProps {
  user: UserProfile;
  onOpenSessions: () => void;
  onOpenMensagens: () => void;
  onOpenLoja: () => void;
  onBack?: () => void;
}

export const HubScreen: React.FC<HubScreenProps> = ({ user, onOpenSessions, onOpenMensagens, onOpenLoja, onBack }) => {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [shared, setShared] = useState(false);
  const [groupEvents, setGroupEvents] = useState<GroupSessionEventModel[]>([]);
  const [selectedRecordingUrl, setSelectedRecordingUrl] = useState<string | null>(null);
  const [selectedRecordingTitle, setSelectedRecordingTitle] = useState<string | null>(null);

  useEffect(() => {
    getGlobalSettings().then(setSettings);

    async function loadSessions() {
      try {
        const res = await queryDocuments<GroupSessionEventModel>('group_sessions');
        if (res.data && res.data.length > 0) {
          setGroupEvents(res.data);
        } else {
          // Fallback default events if none in Firestore
          setGroupEvents([
            {
              id: 'ev_1',
              title: 'Sessão de Grupo · Governança Matinal',
              description: 'Encontro semanal de alinhamento e diretrizes.',
              start_at_iso: new Date(Date.now() + 86400000).toISOString(),
              end_at_iso: new Date(Date.now() + 90000000).toISOString(),
              timezone: 'America/Sao_Paulo',
              meet_url: 'https://meet.google.com/glorio-live',
              status: 'scheduled',
              updated_at: new Date().toISOString()
            },
            {
              id: 'ev_2',
              title: 'Revisão Coletiva de Baseline',
              description: 'Análise de progresso e reprocessamento.',
              start_at_iso: new Date(Date.now() - 172800000).toISOString(),
              end_at_iso: new Date(Date.now() - 165600000).toISOString(),
              timezone: 'America/Sao_Paulo',
              youtube_url: 'https://youtube.com/watch?v=glorio-rec-1',
              status: 'finished',
              updated_at: new Date().toISOString()
            }
          ]);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadSessions();
  }, []);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'GLORIO',
        text: 'Conheça o ecossistema de engenharia comportamental e autogoverno Glório.',
        url: window.location.origin,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.origin);
      setShared(true);
      setTimeout(() => setShared(false), 2500);
    }
  };

  const roles = user.roles || [];
  const isAdmin = roles.includes('admin');
  const hasLifetimeAccess = isAdmin || roles.includes('mentor' as any);
  const now = new Date();

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          GRUPO
        </span>
        {onBack ? (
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
        ) : <div />}
      </div>

      <div className="max-w-md mx-auto w-full px-5 py-6 space-y-7">

        {/* Upgrade Banner for process_type === 'grupo' */}
        {!hasLifetimeAccess && user.process_type === 'grupo' && (
          <div className="bg-gradient-to-r from-[#CDAE83]/20 to-[#14161C] border border-[#CDAE83]/50 rounded-3xl p-5 space-y-3 shadow-md">
            <div className="flex items-center gap-2 text-[#CDAE83]">
              <Sparkles className="w-5 h-5" />
              <h3 className="text-xs font-bold font-['Montserrat'] uppercase tracking-wider">Faça Upgrade para o App Anual Completo</h3>
            </div>
            <p className="text-[11px] text-[#94A3B8] light:text-slate-600">
              Desbloqueie a esteira completa (Etapas 1 a 5), linha do tempo interativa e Mentor IA 24h.
            </p>
            <button
              type="button"
              onClick={() => {
                const targetUrl = settings?.app_subscription_url || 'https://pay.glorio.pro/app';
                window.open(targetUrl, '_blank');
              }}
              className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow"
            >
              Conhecer Vantagens do Plano Anual →
            </button>
          </div>
        )}

        {/* Card "Indique para um Amigo" */}
        <div className="bg-[#111318] light:bg-white border border-[rgba(205,174,131,0.25)] light:border-[#E2E8F0] rounded-3xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#CDAE83] text-[#0D0E12] rounded-2xl font-bold">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold font-['Montserrat'] text-[#F4F4F0] light:text-[#0D1117]">Indique para um Amigo</h3>
              <p className="text-[11px] text-[#CDAE83] light:text-[#4B5563]">Compartilhe o Método Glório de Autogoverno</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleShare}
            className="px-4 py-2.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow-sm"
          >
            {shared ? 'Copiado!' : 'Indicar'}
          </button>
        </div>

        {/* Agenda de Sessões em Grupo */}
        <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="w-5 h-5 text-[#CDAE83]" />
            <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
              Agenda de Sessões em Grupo
            </h3>
          </div>
          <p className="text-xs text-[#94A3B8] light:text-slate-600">Próximos encontros coletivos e gravações anteriores.</p>

          <div className="space-y-3 pt-1">
            {groupEvents.map((ev) => {
              const isActiveWindow = isMeetWindowActive(ev, now);
              const isFinished = ev.status === 'finished' || new Date(ev.end_at_iso).getTime() < now.getTime();

              return (
                <div key={ev.id || ev.title} className="flex flex-col gap-2 p-3.5 bg-[#1C1F26] light:bg-[#FAF9F6] border border-[#232731] light:border-slate-200 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${isFinished ? 'bg-[#CDAE83]/15 text-[#CDAE83]' : 'bg-[#CDAE83]/20 text-[#CDAE83]'}`}>
                        {isFinished ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#F8FAFC] light:text-[#0B132B]">{ev.title}</h4>
                        <span className="text-[10px] text-[#94A3B8] light:text-slate-500">{formatSessionDateTime(ev)}</span>
                      </div>
                    </div>

                    {isFinished ? (
                      ev.youtube_url ? (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRecordingUrl(ev.youtube_url || null);
                            setSelectedRecordingTitle(ev.title);
                          }}
                          className="text-[10px] font-bold text-[#CDAE83] hover:underline flex items-center gap-1 cursor-pointer bg-[#CDAE83]/10 px-2.5 py-1 rounded-xl"
                        >
                          <span>Assistir gravação</span>
                          <Play className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-[10px] text-[#94A3B8] px-2.5 py-1 rounded-xl bg-slate-800 text-slate-400">Finalizado</span>
                      )
                    ) : (
                      isActiveWindow && ev.meet_url ? (
                        <a
                          href={ev.meet_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-bold text-[#0D0E12] bg-[#CDAE83] hover:bg-[#D8BC94] px-3 py-1.5 rounded-xl flex items-center gap-1 shadow transition-all"
                        >
                          <span>Entrar no Meet</span>
                          <Video className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-[10px] px-2.5 py-1 rounded-xl font-semibold bg-[#CDAE83]/10 text-[#CDAE83] border border-[#CDAE83]/30 flex items-center gap-1">
                          <Lock className="w-3 h-3" /> {isActiveWindow ? 'Aguardando' : 'Agendado / Expirado'}
                        </span>
                      )
                    )}
                  </div>
                  {ev.description && (
                    <p className="text-[11px] text-[#94A3B8] pl-11">{ev.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* YouTube Embed Modal */}
      {selectedRecordingUrl && (
        <YouTubeEmbedModal
          youtubeUrl={selectedRecordingUrl}
          sessionTitle={selectedRecordingTitle || undefined}
          onClose={() => {
            setSelectedRecordingUrl(null);
            setSelectedRecordingTitle(null);
          }}
        />
      )}
    </div>
  );
};
