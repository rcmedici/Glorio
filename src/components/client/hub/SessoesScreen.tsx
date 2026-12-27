/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, ArrowRight, Clock, Plus, XCircle } from 'lucide-react';
import { UserProfile, MentorSlotModel, Session1on1BookingModel } from '../../../types/glorio';
import { getGlobalSettings, GlobalSettings } from '../../../lib/globalSettings';
import { queryDocuments, saveDocument } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { formatFixedScheduleToDate, validateBooking, validateCancellation } from '../../../lib/agenda1on1Engine';
import { stopNarration } from '../../../lib/breathNarration';
import { screenReaderTts } from '../../../lib/screenReaderTts';

interface SessoesScreenProps {
  user: UserProfile;
  onBack?: () => void;
}

export const SessoesScreen: React.FC<SessoesScreenProps> = ({ user, onBack }) => {
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [availableSlots, setAvailableSlots] = useState<MentorSlotModel[]>([]);
  const [myBookings, setMyBookings] = useState<Session1on1BookingModel[]>([]);

  useEffect(() => {
    getGlobalSettings().then(setSettings);
    loadSlots();
  }, [user.id]);

  const loadSlots = async () => {
    const res = await queryDocuments<MentorSlotModel>('mentor_slots', [where('status', '==', 'available')]);
    if (res.data) setAvailableSlots(res.data);

    const bookingsRes = await queryDocuments<Session1on1BookingModel>('session_1on1_bookings', [where('client_id', '==', user.id)]);
    if (bookingsRes.data) setMyBookings(bookingsRes.data.filter(b => b.status === 'scheduled'));
  };

  const handleReserveSlot = async (slot: MentorSlotModel) => {
    if (!slot.id) return;
    const formatted = formatFixedScheduleToDate(slot.day_label, slot.time);
    const validation = validateBooking(formatted.isoString);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    try {
      const response = await fetch('/api/sessions/1on1-manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          mentorId: slot.mentor_id || 'mentor_principal',
          clientId: user.id,
          scheduledStartIso: formatted.isoString,
          timezone: 'America/Sao_Paulo',
          reprocessingPhase: '3P'
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        await saveDocument('mentor_slots', slot.id, {
          ...slot,
          status: 'reserved',
          client_id: user.id,
          client_name: user.full_name
        });
        alert(`Sessão 1:1 agendada com sucesso!\nData: ${formatted.dateFormatted}\nMeet: ${data.meet_url}`);
        loadSlots();
      } else {
        alert(`Erro ao reservar: ${data.error || 'Erro desconhecido'}`);
      }
    } catch (err: any) {
      alert(`Erro na requisição: ${err.message}`);
    }
  };

  const handleCancelBooking = async (booking: Session1on1BookingModel) => {
    if (!booking.id || !booking.scheduled_start_iso) return;
    const validation = validateCancellation(booking.scheduled_start_iso);
    if (!validation.valid) {
      alert(validation.error);
      return;
    }

    if (!confirm('Deseja cancelar esta sessão 1:1 respeitando a janela de antecedência de 24h?')) return;

    try {
      const response = await fetch('/api/sessions/1on1-manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'cancel',
          mentorId: booking.mentor_id,
          clientId: booking.client_id,
          scheduledStartIso: booking.scheduled_start_iso,
          calendarEventId: booking.id
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        alert('Sessão cancelada com sucesso.');
        loadSlots();
      } else {
        alert(`Erro ao cancelar: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Erro na requisição: ${err.message}`);
    }
  };

  const handleScheduleNew = () => {
    const url = settings?.mentorship_1_1_url || 'https://wa.me/5511999990000?text=Olá,%20gostaria%20de%20agendar%20uma%20sessão%20individual%201:1.';
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] overflow-y-auto pb-32">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          AGENDA & MENTORIA 1:1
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

        {/* My Reserved Sessions */}
        <div className="p-5 bg-[#14161C] light:bg-white border border-[#CDAE83]/40 rounded-3xl space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83]">Minhas Sessões Agendadas</span>
            <span className="text-[10px] px-2.5 py-0.5 bg-[#CDAE83]/20 text-[#CDAE83] rounded-full font-semibold">{myBookings.length} agendada(s)</span>
          </div>
          {myBookings.length === 0 ? (
            <p className="text-xs text-[#94A3B8] light:text-slate-500">Nenhuma sessão 1:1 agendada no momento.</p>
          ) : (
            myBookings.map((b) => {
              const dt = new Date(b.scheduled_start_iso);
              const dayNames = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
              const dateFormatted = `${dayNames[dt.getDay()]}, ${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} às ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
              
              return (
                <div key={b.id} className="p-4 bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 rounded-2xl space-y-2">
                  <div className="font-bold text-xs text-[#F8FAFC] light:text-[#0B132B]">Sessão 1:1 · {dateFormatted}</div>
                  {b.meet_url && (
                    <a href={b.meet_url} target="_blank" rel="noopener noreferrer" className="inline-block text-[10px] font-bold text-[#CDAE83] underline">
                      Entrar no Google Meet ↗
                    </a>
                  )}
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-[#94A3B8]">Transcrição ativa (Privada do Restaurador)</span>
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b)}
                      className="px-2.5 py-1 bg-red-950/30 border border-red-900/50 text-red-400 font-semibold text-[10px] rounded-xl hover:bg-red-900/30 transition-all cursor-pointer flex items-center gap-1"
                    >
                      <XCircle className="w-3 h-3" />
                      <span>Cancelar (Janela 24h)</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Available Mentor Slots in Firestore */}
        <div className="space-y-4 pt-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            Horários Disponíveis para Reserva (Mínimo 24h)
          </h3>

          <div className="space-y-3">
            {availableSlots.length === 0 ? (
              <div className="p-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-2xl text-xs text-[#94A3B8] text-center">
                Nenhum horário disponível no momento.
              </div>
            ) : (
              availableSlots.map(slot => {
                const computed = formatFixedScheduleToDate(slot.day_label, slot.time);
                return (
                  <div key={slot.id} className="flex items-center justify-between p-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-200 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-[#CDAE83]" />
                      <div>
                        <h4 className="text-xs font-bold text-[#F8FAFC] light:text-[#0B132B]">{computed.dateFormatted}</h4>
                        <span className="text-[10px] text-[#94A3B8]">Restaurador Glório (Meet Integrado)</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleReserveSlot(slot)}
                      className="px-3 py-2 bg-[#CDAE83] text-[#0D0E12] font-bold text-[10px] uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer"
                    >
                      Reservar
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Footer: Outline button */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleScheduleNew}
            className="w-full py-3.5 border border-[#CDAE83] text-[#CDAE83] hover:bg-[#CDAE83]/10 font-['Montserrat'] font-bold text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Agendar via WhatsApp / Suporte</span>
          </button>
        </div>

      </div>
    </div>
  );
};
