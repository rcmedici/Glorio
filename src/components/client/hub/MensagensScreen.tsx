/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, Check, ChevronLeft, ChevronRight
} from 'lucide-react';
import { UserProfile, AnnouncementReadModel, SupportTicketModel, AnnouncementModel } from '../../../types/glorio';
import { queryDocuments, saveDocument } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { logAuditEvent } from '../../../lib/logger';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface PushNotificationModel {
  id?: string;
  user_id: string;
  title: string;
  body: string;
  read?: boolean;
  created_at: string;
}

interface MensagensScreenProps {
  user: UserProfile;
  onBack?: () => void;
}

export const MensagensScreen: React.FC<MensagensScreenProps> = ({ user, onBack }) => {
  const [announcements, setAnnouncements] = useState<AnnouncementModel[]>([]);
  const [reads, setReads] = useState<Record<string, boolean>>({});
  const [pushNotifications, setPushNotifications] = useState<PushNotificationModel[]>([]);
  const [tickets, setTickets] = useState<SupportTicketModel[]>([]);
  
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [feedback, setFeedback] = useState<string>('');
  const itemsPerPage = 20;

  useEffect(() => {
    async function loadData() {
      try {
        const annRes = await queryDocuments<AnnouncementModel>('announcements', []);
        if (annRes.data) {
          setAnnouncements(annRes.data);
        }
        const readsRes = await queryDocuments<AnnouncementReadModel>('announcement_reads', [
          where('user_id', '==', user.id)
        ]);
        if (readsRes.data) {
          const map: Record<string, boolean> = {};
          readsRes.data.forEach(r => {
            map[r.announcement_id] = true;
          });
          setReads(map);
        }

        const pushRes = await queryDocuments<PushNotificationModel>('push_notifications', [
          where('user_id', '==', user.id)
        ]);
        if (pushRes.data) {
          setPushNotifications(pushRes.data);
        }

        const ticketsRes = await queryDocuments<SupportTicketModel>('support_tickets', [
          where('user_id', '==', user.id)
        ]);
        if (ticketsRes.data) {
          setTickets(ticketsRes.data);
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadData();
  }, [user.id]);

  const handleMarkAsRead = async (announcementId: string) => {
    if (reads[announcementId]) return;
    try {
      const readId = `${user.id}_${announcementId}`;
      const payload: AnnouncementReadModel = {
        id: readId,
        user_id: user.id,
        announcement_id: announcementId,
        read_at: new Date().toISOString()
      };
      const res = await saveDocument('announcement_reads', readId, payload);
      if (res.success) {
        setReads(prev => ({ ...prev, [announcementId]: true }));
        logAuditEvent({
          actorUid: user.id,
          module: 'announcements',
          action: 'mark_as_read',
          details: `Announcement ${announcementId} marked as read.`,
          result: 'success'
        });
      } else {
        setFeedback('Não foi possível marcar o comunicado como lido.');
        window.setTimeout(() => setFeedback(''), 3000);
      }
    } catch {
      setFeedback('Erro ao atualizar status de leitura.');
      window.setTimeout(() => setFeedback(''), 3000);
    }
  };

  // Build unified chronological list
  interface UnifiedItem {
    id: string;
    kind: 'Push / Comunicado' | 'Resposta do Suporte';
    title: string;
    content: string;
    date: string;
    isRead: boolean;
    announcementId?: string;
  }

  const unifiedList: UnifiedItem[] = [
    ...announcements.map(ann => ({
      id: `ann_${ann.id}`,
      kind: 'Push / Comunicado' as const,
      title: ann.title,
      content: ann.content,
      date: ann.created_at,
      isRead: !!reads[ann.id!],
      announcementId: ann.id
    })),
    ...pushNotifications.map(p => ({
      id: `push_${p.id || Math.random()}`,
      kind: 'Push / Comunicado' as const,
      title: p.title,
      content: p.body,
      date: p.created_at,
      isRead: !!p.read
    })),
    ...tickets.flatMap(t =>
      (t.messages || [])
        .filter(m => m.sender_id !== user.id)
        .map((m, idx) => ({
          id: `ticket_${t.id}_reply_${m.id || idx}`,
          kind: 'Resposta do Suporte' as const,
          title: t.subject,
          content: m.message,
          date: m.created_at || t.updated_at || t.created_at,
          isRead: true
        }))
    )
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalPages = Math.ceil(unifiedList.length / itemsPerPage) || 1;
  const paginatedList = unifiedList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] light:bg-white border-b border-[#2A2E39] light:border-slate-300 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          MENSAGENS
        </span>
        {onBack ? (
          <button
            type="button"
            onClick={() => {
              stopNarration();
              screenReaderTts.stopScreenReader();
              onBack();
            }}
            className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
          >
            <span>Fechar</span>
            <span className="text-[#CDAE83] font-bold text-sm">×</span>
          </button>
        ) : <div />}
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">

        {feedback && (
          <div className="p-3 bg-red-950/40 light:bg-red-50 border border-red-700/50 rounded-xl text-xs text-red-300 light:text-red-800 text-center font-semibold">
            {feedback}
          </div>
        )}

        {/* Unified Chronological Stream */}
        <div className="space-y-4">
          {unifiedList.length === 0 ? (
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-3xl p-8 text-center space-y-3">
              <MessageCircle className="w-10 h-10 text-[#CDAE83] mx-auto opacity-50" />
              <p className="text-xs text-[#94A3B8]">Nenhuma mensagem ou chamado encontrado.</p>
            </div>
          ) : (
            paginatedList.map(item => {
              return (
                <div 
                  key={item.id}
                  className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-4 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#CDAE83]/20 text-[#CDAE83] border border-[#CDAE83]/40">
                        {item.kind}
                      </span>
                      <span className="text-[10px] text-[#94A3B8]">
                        {new Date(item.date).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                      </span>
                    </div>

                    {item.announcementId && (
                      <button
                        type="button"
                        onClick={() => handleMarkAsRead(item.announcementId!)}
                        disabled={item.isRead}
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase transition-all flex items-center gap-1 ${item.isRead ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900' : 'bg-[#CDAE83] text-[#0D0E12]'}`}
                      >
                        {item.isRead ? <><Check className="w-3 h-3" /> Lido</> : 'Marcar Lido'}
                      </button>
                    )}
                  </div>

                  <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">{item.title}</h3>
                  <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed">{item.content}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Controls */}
        {unifiedList.length > itemsPerPage && (
          <div className="flex items-center justify-between pt-4 border-t border-[#232731] light:border-slate-300">
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#F8FAFC] light:text-[#0B132B] disabled:opacity-40 cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Anterior
            </button>
            <span className="text-xs font-semibold text-[#CDAE83]">
              Página {currentPage} de {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-xs font-bold text-[#F8FAFC] light:text-[#0B132B] disabled:opacity-40 cursor-pointer flex items-center gap-1"
            >
              Próxima <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
