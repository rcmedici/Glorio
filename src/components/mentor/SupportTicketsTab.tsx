/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  MessageCircle, Send, CheckCircle2, XCircle, Filter, Shield, AlertCircle
} from 'lucide-react';
import { UserProfile, SupportTicketModel, SupportMessageModel } from '../../types/glorio';
import { queryDocuments, saveDocument } from '../../lib/repository';
import { logAuditEvent, logErrorEvent } from '../../lib/logger';

interface SupportTicketsTabProps {
  user: UserProfile;
}

export const SupportTicketsTab: React.FC<SupportTicketsTabProps> = ({ user }) => {
  const [tickets, setTickets] = useState<SupportTicketModel[]>([]);
  const [statusFilter, setStatusFilter] = useState<'open' | 'closed' | 'all'>('open');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [activeTicket, setActiveTicket] = useState<SupportTicketModel | null>(null);
  const [replyText, setReplyText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>('');

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const res = await queryDocuments<SupportTicketModel>('support_tickets');
      if (res.data) {
        setTickets(res.data);
      }
    } catch (e: any) {
      logErrorEvent({
        severity: 'medium',
        source: 'frontend',
        module: 'support_tickets_tab',
        userUid: user.id,
        message: 'Failed to load support tickets',
        stack: e?.stack
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (ticket: SupportTicketModel) => {
    if (!replyText.trim() || ticket.status === 'closed') return;
    try {
      const newMsg: SupportMessageModel = {
        id: `msg_${Date.now()}`,
        sender_id: user.id,
        sender_name: user.full_name || user.nickname || 'Restaurador/Admin',
        message: replyText.trim(),
        created_at: new Date().toISOString()
      };
      const updatedMessages = [...ticket.messages, newMsg];
      const updatedTicket: SupportTicketModel = {
        ...ticket,
        messages: updatedMessages,
        updated_at: new Date().toISOString()
      };
      const res = await saveDocument('support_tickets', ticket.id!, updatedTicket);
      if (res.success) {
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        setActiveTicket(updatedTicket);
        setReplyText('');
        setStatusMessage('Resposta enviada com sucesso.');
        setTimeout(() => setStatusMessage(''), 3000);

        await logAuditEvent({
          actorUid: user.id,
          actorRole: user.roles.join(','),
          targetUid: ticket.user_id,
          module: 'support',
          action: 'admin_reply',
          details: `Admin replied to support ticket ${ticket.id}`,
          result: 'success'
        });
      }
    } catch (e: any) {
      logErrorEvent({
        severity: 'high',
        source: 'frontend',
        module: 'support_tickets_tab',
        userUid: user.id,
        message: `Failed to reply to ticket ${ticket.id}`,
        stack: e?.stack
      });
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles.join(','),
        targetUid: ticket.user_id,
        module: 'support',
        action: 'admin_reply',
        details: `Failed to reply to ticket ${ticket.id}`,
        result: 'failure'
      });
      alert('Erro ao enviar resposta.');
    }
  };

  const handleToggleStatus = async (ticket: SupportTicketModel) => {
    const nextStatus = ticket.status === 'open' ? 'closed' : 'open';
    try {
      const updatedTicket: SupportTicketModel = {
        ...ticket,
        status: nextStatus,
        updated_at: new Date().toISOString()
      };
      const res = await saveDocument('support_tickets', ticket.id!, updatedTicket);
      if (res.success) {
        setTickets(prev => prev.map(t => t.id === ticket.id ? updatedTicket : t));
        setActiveTicket(updatedTicket);
        setStatusMessage(`Chamado ${nextStatus === 'closed' ? 'encerrado' : 'reaberto'}.`);
        setTimeout(() => setStatusMessage(''), 3000);

        await logAuditEvent({
          actorUid: user.id,
          actorRole: user.roles.join(','),
          targetUid: ticket.user_id,
          module: 'support',
          action: nextStatus === 'closed' ? 'close_ticket' : 'reopen_ticket',
          details: `Ticket ${ticket.id} status changed to ${nextStatus}`,
          result: 'success'
        });
      }
    } catch (e: any) {
      logErrorEvent({
        severity: 'high',
        source: 'frontend',
        module: 'support_tickets_tab',
        userUid: user.id,
        message: `Failed to change status of ticket ${ticket.id}`,
        stack: e?.stack
      });
      await logAuditEvent({
        actorUid: user.id,
        actorRole: user.roles.join(','),
        targetUid: ticket.user_id,
        module: 'support',
        action: nextStatus === 'closed' ? 'close_ticket' : 'reopen_ticket',
        details: `Failed to change status of ticket ${ticket.id}`,
        result: 'failure'
      });
      alert('Erro ao alterar status do chamado.');
    }
  };

  const filteredTickets = tickets.filter(t => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false;
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-6 h-6 text-[#CDAE83]" />
          <div>
            <h2 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">Gestão de Chamados de Suporte</h2>
            <p className="text-[11px] text-[#94A3B8]">Atendimento a solicitações técnicas, financeiras, administrativas e comerciais</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] light:text-[#0B132B]"
          >
            <option value="open">Abertos</option>
            <option value="closed">Encerrados</option>
            <option value="all">Todos os Status</option>
          </select>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC] light:text-[#0B132B]"
          >
            <option value="all">Todas as Categorias</option>
            <option value="tecnico">Técnico</option>
            <option value="financeiro">Financeiro</option>
            <option value="administrativo">Administrativo</option>
            <option value="comercial">Comercial</option>
          </select>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-[#CDAE83]/20 border border-[#CDAE83] rounded-xl text-xs text-[#CDAE83] text-center font-semibold">
          {statusMessage}
        </div>
      )}

      {/* Main Content: Split List & Active Ticket */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Tickets List */}
        <div className="lg:col-span-1 space-y-3">
          {loading ? (
            <div className="p-6 text-center text-xs text-[#94A3B8]">Carregando chamados...</div>
          ) : filteredTickets.length === 0 ? (
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-2xl p-6 text-center text-xs text-[#94A3B8]">
              Nenhum chamado encontrado.
            </div>
          ) : (
            filteredTickets.map(t => (
              <div
                key={t.id}
                onClick={() => setActiveTicket(t)}
                className={`bg-[#14161C] light:bg-white border rounded-2xl p-4 cursor-pointer transition-all space-y-2 ${activeTicket?.id === t.id ? 'border-[#CDAE83] shadow-lg shadow-[#CDAE83]/10' : 'border-[#232731] light:border-slate-300 hover:border-[#CDAE83]'}`}
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold uppercase text-[#CDAE83]">{t.category}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold uppercase ${t.status === 'open' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-slate-800 text-slate-400'}`}>
                    {t.status === 'open' ? 'Aberto' : 'Encerrado'}
                  </span>
                </div>
                <h3 className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">{t.subject}</h3>
                <div className="flex justify-between items-center text-[10px] text-[#94A3B8]">
                  <span>ID: {t.user_id.substring(0, 8)}...</span>
                  <span>{new Date(t.updated_at).toLocaleDateString('pt-BR')}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Ticket Detail & History */}
        <div className="lg:col-span-2">
          {activeTicket ? (
            <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#232731] pb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#CDAE83]">Categoria: {activeTicket.category} | Aluno ID: {activeTicket.user_id}</span>
                  <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0B132B]">{activeTicket.subject}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${activeTicket.status === 'open' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-slate-800 text-slate-400'}`}>
                    {activeTicket.status === 'open' ? 'Aberto' : 'Encerrado'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(activeTicket)}
                    className="px-3 py-1.5 bg-[#1C1F26] text-[#CDAE83] border border-[#232731] rounded-xl text-[10px] font-bold uppercase hover:border-[#CDAE83] cursor-pointer"
                  >
                    {activeTicket.status === 'open' ? 'Fechar chamado' : 'Reabrir chamado'}
                  </button>
                </div>
              </div>

              {/* Messages History */}
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {activeTicket.messages.map((m, idx) => (
                  <div key={idx} className={`p-3.5 rounded-2xl text-xs space-y-1 ${m.sender_id === user.id ? 'bg-[#CDAE83]/10 border border-[#CDAE83]/30 ml-4' : 'bg-[#1C1F26] light:bg-slate-100 mr-4'}`}>
                    <div className="flex justify-between items-center text-[10px] text-[#94A3B8]">
                      <span className="font-bold text-[#CDAE83]">{m.sender_name}</span>
                      <span>{new Date(m.created_at).toLocaleString('pt-BR')}</span>
                    </div>
                    <p className="text-[#F8FAFC] light:text-[#0B132B] leading-relaxed">{m.message}</p>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              {activeTicket.status === 'open' && (
                <div className="space-y-2 pt-2 border-t border-[#232731]">
                  <textarea
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    placeholder="Digite sua resposta oficial ao aluno..."
                    rows={3}
                    className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC] light:text-[#0B132B] focus:border-[#CDAE83] outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleSendReply(activeTicket)}
                      className="px-5 py-2.5 bg-[#CDAE83] text-[#0D0E12] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer shadow flex items-center gap-2"
                    >
                      <Send className="w-3.5 h-3.5" /> Enviar Resposta
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#14161C] light:bg-white border border-[#232731] rounded-2xl p-12 text-center text-xs text-[#94A3B8]">
              Selecione um chamado à esquerda para ver o histórico e interagir.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
