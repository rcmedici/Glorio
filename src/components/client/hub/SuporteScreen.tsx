/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  MessageCircle, Send, Plus, AlertCircle, ArrowLeft
} from 'lucide-react';
import { UserProfile, SupportTicketModel, SupportMessageModel } from '../../../types/glorio';
import { queryDocuments, saveDocument } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { logAuditEvent } from '../../../lib/logger';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface SuporteScreenProps {
  user: UserProfile;
  onBack: () => void;
}

const CATEGORY_LABELS: Record<SupportTicketModel['category'], string> = {
  tecnico: 'Técnico',
  financeiro: 'Financeiro',
  administrativo: 'Administrativo',
  comercial: 'Comercial',
};

export const SuporteScreen: React.FC<SuporteScreenProps> = ({ user, onBack }) => {
  const [tickets, setTickets] = useState<SupportTicketModel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTicket, setActiveTicket] = useState<SupportTicketModel | null>(null);

  // New ticket state
  const [showNewForm, setShowNewForm] = useState<boolean>(false);
  const [newCategory, setNewCategory] = useState<SupportTicketModel['category']>('tecnico');
  const [newSubject, setNewSubject] = useState<string>('');
  const [newMessage, setNewMessage] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Reply state
  const [replyText, setReplyText] = useState<string>('');
  const [sendingReply, setSendingReply] = useState<boolean>(false);

  // Inline confirmation & feedback (no alert/confirm)
  const [confirmToggleId, setConfirmToggleId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showFeedback = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    window.setTimeout(() => {
      setFeedback(prev => (prev?.text === text ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let cancelled = false;
    async function loadTickets() {
      setLoading(true);
      try {
        const res = await queryDocuments<SupportTicketModel>('support_tickets', [
          where('user_id', '==', user.id)
        ]);
        if (!cancelled && res.data) {
          const sorted = [...res.data].sort(
            (a, b) => new Date(b.updated_at || b.created_at).getTime() - new Date(a.updated_at || a.created_at).getTime()
          );
          setTickets(sorted);
        }
      } catch {
        if (!cancelled) {
          showFeedback('error', 'Não foi possível carregar seus chamados.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadTickets();
    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const handleCloseScreen = () => {
    stopNarration();
    screenReaderTts.stopScreenReader();
    onBack();
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) {
      showFeedback('error', 'Preencha o assunto e a mensagem inicial.');
      return;
    }

    setSubmitting(true);
    try {
      const now = new Date().toISOString();
      const ticketId = `ticket_${user.id}_${Date.now()}`;
      const initialMsg: SupportMessageModel = {
        id: `msg_${Date.now()}`,
        sender_id: user.id,
        sender_name: user.full_name || user.nickname || 'Aluno',
        message: newMessage.trim(),
        created_at: now,
      };
      const newTicket: SupportTicketModel = {
        id: ticketId,
        user_id: user.id,
        category: newCategory,
        subject: newSubject.trim(),
        status: 'open',
        messages: [initialMsg],
        created_at: now,
        updated_at: now,
      };

      const res = await saveDocument('support_tickets', ticketId, newTicket);
      if (res.success) {
        setTickets(prev => [newTicket, ...prev]);
        setNewSubject('');
        setNewMessage('');
        setNewCategory('tecnico');
        setShowNewForm(false);
        setActiveTicket(newTicket);
        showFeedback('success', 'Chamado aberto com sucesso.');
        logAuditEvent({
          actorUid: user.id,
          module: 'support_tickets',
          action: 'create_ticket',
          details: `Support ticket ${ticketId} created under category ${newCategory}.`,
          result: 'success',
        });
      } else {
        showFeedback('error', 'Não foi possível abrir o chamado. Tente novamente.');
      }
    } catch {
      showFeedback('error', 'Erro inesperado ao abrir chamado.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (ticket: SupportTicketModel) => {
    if (!ticket.id || ticket.status === 'closed') return;
    if (!replyText.trim()) {
      showFeedback('error', 'Digite uma mensagem antes de enviar.');
      return;
    }

    setSendingReply(true);
    try {
      const now = new Date().toISOString();
      const newMsg: SupportMessageModel = {
        id: `msg_${Date.now()}`,
        sender_id: user.id,
        sender_name: user.full_name || user.nickname || 'Aluno',
        message: replyText.trim(),
        created_at: now,
      };
      const updatedTicket: SupportTicketModel = {
        ...ticket,
        messages: [...(ticket.messages || []), newMsg],
        updated_at: now,
      };

      const res = await saveDocument('support_tickets', ticket.id, updatedTicket);
      if (res.success) {
        setTickets(prev =>
          [updatedTicket, ...prev.filter(t => t.id !== ticket.id)]
        );
        setActiveTicket(updatedTicket);
        setReplyText('');
        showFeedback('success', 'Réplica enviada.');
        logAuditEvent({
          actorUid: user.id,
          module: 'support_tickets',
          action: 'reply_ticket',
          details: `Reply sent on ticket ${ticket.id}.`,
          result: 'success',
        });
      } else {
        showFeedback('error', 'Não foi possível enviar sua réplica.');
      }
    } catch {
      showFeedback('error', 'Erro ao enviar réplica.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleStatus = async (ticket: SupportTicketModel) => {
    if (!ticket.id) return;
    const nextStatus = ticket.status === 'open' ? 'closed' : 'open';
    try {
      const updatedTicket: SupportTicketModel = {
        ...ticket,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      };
      const res = await saveDocument('support_tickets', ticket.id, updatedTicket);
      if (res.success) {
        setTickets(prev => prev.map(t => (t.id === ticket.id ? updatedTicket : t)));
        setActiveTicket(updatedTicket);
        setConfirmToggleId(null);
        showFeedback(
          'success',
          nextStatus === 'closed' ? 'Chamado encerrado.' : 'Chamado reaberto.'
        );
        logAuditEvent({
          actorUid: user.id,
          module: 'support_tickets',
          action: nextStatus === 'closed' ? 'close_ticket' : 'reopen_ticket',
          details: `Ticket ${ticket.id} status changed to ${nextStatus}.`,
          result: 'success',
        });
      } else {
        showFeedback('error', 'Não foi possível atualizar o status do chamado.');
      }
    } catch {
      showFeedback('error', 'Erro ao atualizar status do chamado.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] light:bg-[#F8F9FA] border-b border-[#2A2E39] light:border-slate-300 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          SUPORTE
        </span>
        <button
          type="button"
          onClick={handleCloseScreen}
          className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
        {/* Support Scope Notice */}
        <div className="bg-[#1C1F26] light:bg-amber-50 border border-amber-500/30 rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400 light:text-amber-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="text-[11px] font-bold uppercase tracking-wider">Escopo do Suporte</span>
          </div>
          <p className="text-[11px] text-[#94A3B8] light:text-amber-900 leading-relaxed">
            Canal exclusivo para assuntos técnicos, financeiros, administrativos e comerciais. Dúvidas sobre o método devem ser tratadas na Trilha, Pranchetas ou Mentor IA.
          </p>
        </div>

        {/* Inline Feedback Banner */}
        {feedback && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold text-center border ${
              feedback.type === 'success'
                ? 'bg-emerald-950/40 light:bg-emerald-50 border-emerald-700/50 text-emerald-300 light:text-emerald-800'
                : 'bg-red-950/40 light:bg-red-50 border-red-700/50 text-red-300 light:text-red-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Ticket Thread View */}
        {activeTicket ? (
          <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3 border-b border-[#232731] light:border-slate-200 pb-3">
              <div className="space-y-1 min-w-0">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTicket(null);
                    setConfirmToggleId(null);
                    setReplyText('');
                  }}
                  className="text-[11px] font-bold text-[#CDAE83] hover:opacity-80 flex items-center gap-1 cursor-pointer mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Meus Chamados</span>
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold uppercase text-[#CDAE83]">
                    {CATEGORY_LABELS[activeTicket.category] || activeTicket.category}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      activeTicket.status === 'open'
                        ? 'bg-emerald-950/60 light:bg-emerald-50 text-emerald-400 light:text-emerald-700 border border-emerald-900/60 light:border-emerald-200'
                        : 'bg-[#1C1F26] light:bg-slate-100 text-[#94A3B8] light:text-slate-600 border border-[#232731] light:border-slate-300'
                    }`}
                  >
                    {activeTicket.status === 'open' ? 'Aberto' : 'Encerrado'}
                  </span>
                </div>
                <h2 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B] break-words">
                  {activeTicket.subject}
                </h2>
              </div>

              {confirmToggleId === activeTicket.id ? (
                <div className="shrink-0 flex flex-col items-end gap-1.5">
                  <span className="text-[10px] text-[#94A3B8] light:text-slate-600 font-semibold">
                    {activeTicket.status === 'open' ? 'Encerrar este chamado?' : 'Reabrir este chamado?'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmToggleId(null)}
                      className="px-2.5 py-1 bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-lg text-[10px] font-bold text-[#94A3B8] light:text-slate-600 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(activeTicket)}
                      className="px-2.5 py-1 bg-[#CDAE83] text-[#0D0E12] rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      Confirmar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => activeTicket.id && setConfirmToggleId(activeTicket.id)}
                  className="shrink-0 px-3 py-1.5 bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 text-[#CDAE83] rounded-xl text-[10px] font-bold uppercase hover:border-[#CDAE83] transition-all cursor-pointer"
                >
                  {activeTicket.status === 'open' ? 'Encerrar' : 'Reabrir'}
                </button>
              )}
            </div>

            {/* Messages Thread */}
            <div className="space-y-3 max-h-[50dvh] overflow-y-auto pr-1">
              {(activeTicket.messages || []).map((m, idx) => {
                const isOwn = m.sender_id === user.id;
                return (
                  <div
                    key={m.id || idx}
                    className={`p-3.5 rounded-2xl text-xs space-y-1 ${
                      isOwn
                        ? 'bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-200 ml-4'
                        : 'bg-[#CDAE83]/10 border border-[#CDAE83]/40 mr-4'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[10px] text-[#94A3B8] light:text-slate-500">
                      <span className="font-bold text-[#CDAE83]">
                        {isOwn ? 'Você' : m.sender_name || 'Suporte'}
                      </span>
                      <span>
                        {new Date(m.created_at).toLocaleString('pt-BR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>
                    <p className="text-[#F8FAFC] light:text-[#0B132B] leading-relaxed whitespace-pre-wrap">
                      {m.message}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Reply Input */}
            {activeTicket.status === 'open' ? (
              <div className="flex gap-2 pt-2 border-t border-[#232731] light:border-slate-200">
                <input
                  type="text"
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendReply(activeTicket);
                    }
                  }}
                  placeholder="Escreva sua réplica..."
                  className="flex-1 min-w-0 bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl px-3 py-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B] placeholder-[#94A3B8]/60 focus:border-[#CDAE83] outline-none"
                />
                <button
                  type="button"
                  disabled={sendingReply}
                  onClick={() => handleSendReply(activeTicket)}
                  className="shrink-0 px-4 py-2.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] disabled:opacity-60 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sendingReply ? '...' : 'Enviar'}</span>
                </button>
              </div>
            ) : (
              <p className="text-[11px] text-center text-[#94A3B8] light:text-slate-500 pt-2 border-t border-[#232731] light:border-slate-200">
                Este chamado está encerrado. Clique em &ldquo;Reabrir&rdquo; para continuar a conversa.
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Action Bar */}
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold font-['Montserrat'] uppercase tracking-wider text-[#CDAE83]">
                Meus Chamados ({tickets.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowNewForm(prev => !prev)}
                className="px-3.5 py-2 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer flex items-center gap-1.5 shadow"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showNewForm ? 'Cancelar' : 'Novo Chamado'}</span>
              </button>
            </div>

            {/* Inline New Ticket Form */}
            {showNewForm && (
              <form
                onSubmit={handleCreateTicket}
                className="bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-3xl p-5 space-y-3 shadow-xl"
              >
                <h3 className="text-xs font-bold font-['Montserrat'] uppercase tracking-wider text-[#CDAE83]">
                  Abrir Novo Chamado
                </h3>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] light:text-slate-500 mb-1">
                    Categoria
                  </label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value as SupportTicketModel['category'])}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none"
                  >
                    <option value="tecnico">Técnico (Erro no App / Acesso)</option>
                    <option value="financeiro">Financeiro (Pagamentos / Assinatura)</option>
                    <option value="administrativo">Administrativo (Dados / Perfil)</option>
                    <option value="comercial">Comercial (Planos / Parcerias)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] light:text-slate-500 mb-1">
                    Assunto
                  </label>
                  <input
                    type="text"
                    value={newSubject}
                    onChange={e => setNewSubject(e.target.value)}
                    placeholder="Resumo claro da solicitação..."
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl p-2.5 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] light:text-slate-500 mb-1">
                    Mensagem
                  </label>
                  <textarea
                    rows={4}
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    placeholder="Descreva detalhadamente sua solicitação..."
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl p-3 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none resize-none"
                  />
                </div>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewForm(false);
                      setNewSubject('');
                      setNewMessage('');
                    }}
                    className="flex-1 py-3 bg-[#1C1F26] light:bg-slate-100 text-[#94A3B8] light:text-slate-600 font-bold text-xs uppercase rounded-xl border border-[#232731] light:border-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-3 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] disabled:opacity-60 transition-all cursor-pointer shadow"
                  >
                    {submitting ? 'Enviando...' : 'Abrir Chamado'}
                  </button>
                </div>
              </form>
            )}

            {/* Tickets List */}
            {loading ? (
              <div className="py-10 flex justify-center">
                <div className="w-7 h-7 border-3 border-[#CDAE83] border-t-transparent rounded-full animate-spin" />
              </div>
            ) : tickets.length === 0 ? (
              <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-8 text-center space-y-2">
                <MessageCircle className="w-8 h-8 text-[#CDAE83] mx-auto opacity-50" />
                <p className="text-xs text-[#94A3B8] light:text-slate-600">
                  Você ainda não possui chamados abertos.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {tickets.map(ticket => {
                  const lastMsg = ticket.messages?.[ticket.messages.length - 1];
                  return (
                    <button
                      key={ticket.id}
                      type="button"
                      onClick={() => {
                        setActiveTicket(ticket);
                        setShowNewForm(false);
                        setConfirmToggleId(null);
                      }}
                      className="w-full text-left bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-4 hover:border-[#CDAE83] transition-all cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px]">
                        <span className="font-bold uppercase text-[#CDAE83]">
                          {CATEGORY_LABELS[ticket.category] || ticket.category}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#94A3B8] light:text-slate-500">
                            {new Date(ticket.updated_at || ticket.created_at).toLocaleDateString('pt-BR')}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold uppercase ${
                              ticket.status === 'open'
                                ? 'bg-emerald-950/60 light:bg-emerald-50 text-emerald-400 light:text-emerald-700 border border-emerald-900/60 light:border-emerald-200'
                                : 'bg-[#1C1F26] light:bg-slate-100 text-[#94A3B8] light:text-slate-600 border border-[#232731] light:border-slate-300'
                            }`}
                          >
                            {ticket.status === 'open' ? 'Aberto' : 'Encerrado'}
                          </span>
                        </div>
                      </div>
                      <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">
                        {ticket.subject}
                      </h3>
                      {lastMsg?.message && (
                        <p className="text-[11px] text-[#94A3B8] light:text-slate-600 line-clamp-2">
                          {lastMsg.message}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
