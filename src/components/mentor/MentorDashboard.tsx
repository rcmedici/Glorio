/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, Clock, Layers, Copy, Check, FileText
} from 'lucide-react';
import { UserProfile, GroupModel, MentorSlotModel, InviteModel, FixedScheduleRuleModel } from '../../types/glorio';
import { MentorUsersTable } from './MentorUsersTable';
import { MentorGroupsManager } from './MentorGroupsManager';
import { ProfileSetupScreen } from '../auth/ProfileSetupScreen';
import { queryDocuments, saveDocument, deleteDocumentRecord } from '../../lib/repository';
import { where } from 'firebase/firestore';
import { validateFixedScheduleModification } from '../../lib/agenda1on1Engine';

interface MentorDashboardProps {
  user: UserProfile;
}

const ClientTodayAnalysis: React.FC<{ userId: string }> = ({ userId }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      try {
        const res = await queryDocuments<any>('daily_logs', [where('user_id', '==', userId)]);
        if (res.data) {
          setLogs(res.data.sort((a, b) => new Date(b.log_date || b.created_at).getTime() - new Date(a.log_date || a.created_at).getTime()));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, [userId]);

  if (loading) {
    return <div className="text-center py-8 text-xs text-[#94A3B8]">Carregando estatísticas de rotina...</div>;
  }

  const totalDays = logs.length;
  const avgSleep = totalDays ? (logs.reduce((acc, l) => acc + (l.tempo_sono || 0), 0) / totalDays).toFixed(1) : '0';
  const avgEnergy = totalDays ? Math.round(logs.reduce((acc, l) => acc + (l.nivel_energia || l.bateria_manha || 0), 0) / totalDays) : 0;
  const avgWater = totalDays ? (logs.reduce((acc, l) => acc + (l.agua_litros || 0), 0) / totalDays).toFixed(1) : '0';
  const adhesionCount = logs.filter(l => l.agua_500ml_jejum || l.leitura_biblica || l.treino_ativacao).length;
  const adhesionPct = totalDays ? Math.round((adhesionCount / totalDays) * 100) : 0;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-[#94A3B8] uppercase font-bold">Dias Preenchidos</span>
          <p className="text-lg font-bold font-['Montserrat'] text-[#CDAE83]">{totalDays}</p>
        </div>
        <div className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-[#94A3B8] uppercase font-bold">Aderência Geral</span>
          <p className="text-lg font-bold font-['Montserrat'] text-emerald-400">{adhesionPct}%</p>
        </div>
        <div className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-[#94A3B8] uppercase font-bold">Média Sono (h)</span>
          <p className="text-base font-bold text-[#F8FAFC] light:text-[#0B132B]">{avgSleep}h</p>
        </div>
        <div className="bg-[#1C1F26] light:bg-slate-100 border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-1">
          <span className="text-[10px] text-[#94A3B8] uppercase font-bold">Média Água (L)</span>
          <p className="text-base font-bold text-[#F8FAFC] light:text-[#0B132B]">{avgWater}L</p>
        </div>
      </div>

      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#CDAE83]">Histórico Recente de Registros</h4>
        {logs.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">Nenhum registro diário encontrado para este usuário.</p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {logs.slice(0, 15).map((l, i) => (
              <div key={i} className="bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-200 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#CDAE83]">{l.log_date || 'Data não informada'}</span>
                  <p className="text-[11px] text-[#94A3B8]">Energia: {l.nivel_energia || l.bateria_manha || '-'} · Sono: {l.tempo_sono || '-'}h</p>
                </div>
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${l.oracao_acordar || l.leitura_biblica ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' : 'bg-slate-800 text-slate-400'}`}>
                  {l.oracao_acordar || l.leitura_biblica ? 'Concluído' : 'Parcial'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ClientJourneyAnalysis: React.FC<{ userId: string }> = ({ userId }) => {
  const [assessment, setAssessment] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadJourney() {
      try {
        const assRes = await queryDocuments<any>('assessments', [where('user_id', '==', userId)]);
        if (assRes.data && assRes.data.length > 0) {
          setAssessment(assRes.data[0]);
        }
        const sessRes = await queryDocuments<any>('session_1on1_bookings', [where('client_id', '==', userId)]);
        if (sessRes.data) {
          setSessions(sessRes.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadJourney();
  }, [userId]);

  if (loading) {
    return <div className="text-center py-8 text-xs text-[#94A3B8]">Carregando análise da jornada...</div>;
  }

  const executedSessions = sessions.filter(s => s.status === 'completed');
  const scheduledSessions = sessions.filter(s => s.status === 'scheduled');

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#CDAE83]">Anamnese & Etapa Atual</h4>
        {assessment ? (
          <div className="space-y-2 text-[#94A3B8]">
            <p><strong className="text-[#F8FAFC] light:text-[#0B132B]">Bronca Principal:</strong> {assessment.bronca_principal || 'Não informada'}</p>
            <p><strong className="text-[#F8FAFC] light:text-[#0B132B]">Objetivos Iniciais:</strong> {assessment.objetivos_iniciais || 'Não informados'}</p>
            <p><strong className="text-[#F8FAFC] light:text-[#0B132B]">Reação Dominante:</strong> {assessment.reacao_dominante || 'Não informada'}</p>
          </div>
        ) : (
          <p className="text-xs text-[#94A3B8]">Anamnese inicial ainda não preenchida pelo aluno.</p>
        )}
      </div>

      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#CDAE83]">Sessões Executadas ({executedSessions.length})</h4>
        {executedSessions.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">Nenhuma sessão 1:1 concluída registrada.</p>
        ) : (
          <div className="space-y-2">
            {executedSessions.map((s, i) => (
              <div key={i} className="bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-3 flex justify-between items-center">
                <span>{new Date(s.scheduled_start_iso || s.created_at).toLocaleDateString('pt-BR')}</span>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Concluída ({s.reprocessing_phase || '3P'})</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#CDAE83]">Próximas Sessões Agendadas ({scheduledSessions.length})</h4>
        {scheduledSessions.length === 0 ? (
          <p className="text-xs text-[#94A3B8]">Nenhuma sessão futura agendada.</p>
        ) : (
          <div className="space-y-2">
            {scheduledSessions.map((s, i) => (
              <div key={i} className="bg-[#1C1F26] light:bg-slate-50 border border-[#232731] rounded-xl p-3 flex justify-between items-center">
                <span>{new Date(s.scheduled_start_iso).toLocaleString('pt-BR')}</span>
                <span className="text-[10px] text-[#CDAE83] font-bold uppercase">Agendada ({s.reprocessing_phase || '3P'})</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const MentorDashboard: React.FC<MentorDashboardProps> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'clients' | 'groups' | 'slots' | 'invite'>('clients');
  const [search, setSearch] = useState('');
  const [selectedClients, setSelectedClients] = useState<string[]>([]);
  const [inspectClient, setInspectClient] = useState<UserProfile | null>(null);
  const [inspectView, setInspectView] = useState<'today' | 'journey' | 'profile'>('today');

  const [clients, setClients] = useState<UserProfile[]>([]);
  const [groups, setGroups] = useState<GroupModel[]>([]);
  const [mentorSlots, setMentorSlots] = useState<MentorSlotModel[]>([]);
  const [fixedSchedules, setFixedSchedules] = useState<FixedScheduleRuleModel[]>([]);
  const [invites, setInvites] = useState<InviteModel[]>([]);

  // Form for new slot / fixed schedule
  const [newDay, setNewDay] = useState('segunda');
  const [newTime, setNewTime] = useState('20:00');
  const [effectiveDate, setEffectiveDate] = useState('');

  // Form for transcript ingestion & session conduct (3P + 1P)
  const [ingestClientId, setIngestClientId] = useState('');
  const [ingestTranscript, setIngestTranscript] = useState('');
  const [sessionPhase, setSessionPhase] = useState<'3P' | '1P'>('3P');
  const [ingestionResult, setIngestionResult] = useState<string | null>(null);

  // Form for invite
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteModality, setInviteModality] = useState<'individual' | 'grupo' | 'app'>('individual');
  const [inviteGroupId, setInviteGroupId] = useState('');
  const [generatedInviteUrl, setGeneratedInviteUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadFirestoreData();
  }, []);

  const loadFirestoreData = async () => {
    const usersRes = await queryDocuments<UserProfile>('users');
    if (usersRes.data) setClients(usersRes.data);

    const groupsRes = await queryDocuments<GroupModel>('groups');
    if (groupsRes.data) setGroups(groupsRes.data);

    const slotsRes = await queryDocuments<MentorSlotModel>('mentor_slots');
    if (slotsRes.data) setMentorSlots(slotsRes.data);

    const fixedRes = await queryDocuments<FixedScheduleRuleModel>('fixed_schedules');
    if (fixedRes.data) setFixedSchedules(fixedRes.data);

    const invitesRes = await queryDocuments<InviteModel>('invites');
    if (invitesRes.data) setInvites(invitesRes.data);
  };

  const handleSelectAll = () => {
    if (selectedClients.length === clients.length) {
      setSelectedClients([]);
    } else {
      setSelectedClients(clients.map(c => c.id));
    }
  };

  const handleToggleActiveBatch = async (setActive: boolean) => {
    if (selectedClients.length === 0) {
      alert('Selecione pelo menos um cliente.');
      return;
    }
    const updated = clients.map(c => {
      if (selectedClients.includes(c.id)) {
        return { ...c, active: setActive };
      }
      return c;
    });
    setClients(updated);

    for (const id of selectedClients) {
      const clientObj = clients.find(c => c.id === id);
      if (clientObj) {
        await saveDocument('users', id, { ...clientObj, active: setActive });
      }
    }
    alert(`Acesso ${setActive ? 'ativado' : 'desativado'} para ${selectedClients.length} cliente(s) no Firestore.`);
  };

  const handleCreateSlot = async () => {
    if (effectiveDate) {
      const val = validateFixedScheduleModification(effectiveDate, fixedSchedules, {
        day_of_week: newDay,
        time: newTime,
        mentor_id: user.id
      });
      if (!val.valid) {
        alert(val.error);
        return;
      }
    }

    try {
      const res = await fetch('/api/sessions/fixed-schedule-manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          mentorId: user.id,
          dayOfWeek: newDay,
          time: newTime,
          effectiveDateIso: effectiveDate || new Date().toISOString()
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const slotId = `slot_${Date.now()}`;
        const newSlot: MentorSlotModel = {
          id: slotId,
          mentor_id: user.id,
          day_label: newDay,
          time: newTime,
          status: 'available',
          created_at: new Date().toISOString()
        };
        await saveDocument('mentor_slots', slotId, newSlot);
        setMentorSlots(prev => [...prev, newSlot]);
        alert('Grade fixa e horário lançados com sucesso (regra de 1 semana respeitada)!');
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (e: any) {
      alert(`Erro na requisição: ${e.message}`);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (confirm('Deseja remover este horário?')) {
      await deleteDocumentRecord('mentor_slots', slotId);
      setMentorSlots(prev => prev.filter(s => s.id !== slotId));
    }
  };

  const handleIngestTranscript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ingestClientId || !ingestTranscript) {
      alert('Selecione o aluno e insira a transcrição da sessão.');
      return;
    }

    try {
      const response = await fetch('/api/sessions/transcript-ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mentorId: user.id,
          clientId: ingestClientId,
          sessionId: `sess_${Date.now()}`,
          transcriptText: `[Fase: ${sessionPhase}] ${ingestTranscript}`,
          organizerId: user.id
        })
      });
      const data = await response.json();
      if (response.ok && data.success) {
        setIngestionResult(data.summary);
        setIngestTranscript('');
        alert('Transcrição ingerida e resumo estruturado (3P+1P) gerado com segurança!');
      } else {
        alert(`Erro ao ingerir transcrição: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Erro na requisição: ${err.message}`);
    }
  };

  const handleCreateInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName || !inviteEmail || !inviteGroupId) {
      alert('Preencha o Nome, o E-mail e selecione o Grupo obrigatório.');
      return;
    }
    const inviteId = `inv_${Date.now()}`;
    const newInvite: InviteModel = {
      id: inviteId,
      full_name: inviteName,
      email: inviteEmail,
      modality: inviteModality,
      group_id: inviteGroupId,
      status: 'pending',
      created_at: new Date().toISOString()
    };
    const res = await saveDocument('invites', inviteId, newInvite);
    if (!res.error) {
      const url = `${window.location.origin}/?invite=${inviteId}&mode=signup`;
      setGeneratedInviteUrl(url);
      setInvites(prev => [...prev, newInvite]);
      alert('Convite gerado e salvo no Firestore com sucesso!');
    } else {
      alert(`Erro ao gerar convite: ${res.error}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28 pt-4">
      <div className="max-w-xl mx-auto px-4 space-y-6">

        {/* Segmented Tabs */}
        <div className="grid grid-cols-4 p-1.5 bg-[#14161C] border border-[#232731] rounded-2xl gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('clients')}
            className={`py-2 px-2 rounded-xl text-[11px] font-['Montserrat'] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'clients' ? 'bg-[#1C1F26] text-[#CDAE83] shadow' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Clientes"
          >
            <Users className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Clientes</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('groups')}
            className={`py-2 px-2 rounded-xl text-[11px] font-['Montserrat'] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'groups' ? 'bg-[#1C1F26] text-[#CDAE83] shadow' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Grupos"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Grupos</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('slots')}
            className={`py-2 px-2 rounded-xl text-[11px] font-['Montserrat'] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'slots' ? 'bg-[#1C1F26] text-[#CDAE83] shadow' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Grade & 1:1"
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Grade & 1:1</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('invite')}
            className={`py-2 px-2 rounded-xl text-[11px] font-['Montserrat'] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'invite' ? 'bg-[#1C1F26] text-[#CDAE83] shadow' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Novo Convite"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Convite</span>
          </button>
        </div>

        {activeTab === 'clients' && (
          <MentorUsersTable
            search={search}
            setSearch={setSearch}
            clients={clients}
            selectedClients={selectedClients}
            setSelectedClients={setSelectedClients}
            handleSelectAll={handleSelectAll}
            handleToggleActiveBatch={handleToggleActiveBatch}
            setInspectClient={setInspectClient}
            setInspectView={setInspectView}
          />
        )}

        {activeTab === 'groups' && (
          <MentorGroupsManager user={user} groups={groups} setGroups={setGroups} clients={clients} />
        )}

        {activeTab === 'slots' && (
          <div className="space-y-6">
            {/* Grade Fixa & Slots Management */}
            <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 space-y-5 shadow-xl text-xs">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Grade Fixa & Horários de Sessões 1:1</h3>
                <p className="text-[11px] text-[#94A3B8]">Modificações de grade exigem antecedência mínima de 1 semana (7 dias) e horários livres.</p>
              </div>

              <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 space-y-3">
                <h4 className="font-bold text-[#F8FAFC] uppercase text-[11px]">Novo Horário / Grade Fixa</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Dia da Semana</label>
                    <select
                      value={newDay}
                      onChange={e => setNewDay(e.target.value)}
                      className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC]"
                    >
                      <option value="segunda">Segunda-feira</option>
                      <option value="terca">Terça-feira</option>
                      <option value="quarta">Quarta-feira</option>
                      <option value="quinta">Quinta-feira</option>
                      <option value="sexta">Sexta-feira</option>
                      <option value="sabado">Sábado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Horário</label>
                    <input
                      type="text"
                      value={newTime}
                      onChange={e => setNewTime(e.target.value)}
                      placeholder="20:00"
                      className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Data de Vigência (Validação de 1 Semana)</label>
                  <input
                    type="date"
                    value={effectiveDate}
                    onChange={e => setEffectiveDate(e.target.value)}
                    className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-xs text-[#F8FAFC]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCreateSlot}
                  className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl cursor-pointer shadow"
                >
                  + Publicar Horário / Grade Fixa
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="font-bold text-[#F8FAFC] uppercase text-[11px]">Horários Cadastrados ({mentorSlots.length})</h4>
                {mentorSlots.length === 0 ? (
                  <div className="p-4 text-center bg-[#1C1F26] border border-[#232731] rounded-2xl text-[11px] text-[#94A3B8]">
                    Nenhum horário cadastrado.
                  </div>
                ) : (
                  mentorSlots.map(s => (
                    <div key={s.id} className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-[#F8FAFC]">{s.day_label} · {s.time}</div>
                        <div className="text-[10px] text-[#94A3B8]">
                          {s.status === 'reserved' ? `Reservado por: ${s.client_name || 'Cliente'}` : 'Disponível para agendamento'}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-xl font-semibold text-[10px] ${
                          s.status === 'reserved' 
                            ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]' 
                            : 'bg-[#CDAE83]/10 border border-[#CDAE83]/30 text-[#CDAE83]'
                        }`}>
                          {s.status === 'reserved' ? 'Reservado' : 'Disponível'}
                        </span>
                        <button
                          type="button"
                          onClick={() => s.id && handleDeleteSlot(s.id)}
                          className="p-1.5 bg-transparent border border-[#232731] text-[#94A3B8] hover:text-red-400 rounded-lg text-[10px]"
                          title="Remover"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Transcript Ingestion & Session Conduct (3P + 1P) */}
            <div className="bg-[#14161C] border border-[#CDAE83]/40 rounded-3xl p-6 space-y-5 shadow-xl text-xs">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Ingestão de Transcrição & Condução 1:1 (3P + 1P)</h3>
                <p className="text-[11px] text-[#94A3B8]">Insira a transcrição bruta da reunião para gerar resumo estruturado no método. Texto bruto restrito ao restaurador e admin.</p>
              </div>

              <form onSubmit={handleIngestTranscript} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Selecionar Aluno</label>
                  <select
                    value={ingestClientId}
                    onChange={e => setIngestClientId(e.target.value)}
                    className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                  >
                    <option value="">Selecione o aluno...</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name || c.nickname} ({c.email})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Fase de Reprocessamento da Sessão</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSessionPhase('3P')}
                      className={`py-2 rounded-xl font-bold uppercase text-xs ${sessionPhase === '3P' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8] border border-[#232731]'}`}
                    >
                      3P (Passado / Presente / Padrões)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessionPhase('1P')}
                      className={`py-2 rounded-xl font-bold uppercase text-xs ${sessionPhase === '1P' ? 'bg-[#CDAE83] text-[#0D0E12]' : 'bg-[#1C1F26] text-[#94A3B8] border border-[#232731]'}`}
                    >
                      1P (Presença / Futuro / Voto)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Texto Bruto da Transcrição (Meet / Gravação)</label>
                  <textarea
                    rows={5}
                    value={ingestTranscript}
                    onChange={e => setIngestTranscript(e.target.value)}
                    placeholder="Cole aqui a transcrição da reunião para análise e geração do resumo estruturado..."
                    className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-3 text-xs text-[#F8FAFC]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4" />
                  <span>Processar e Ingerir Transcrição com IA</span>
                </button>
              </form>

              {ingestionResult && (
                <div className="bg-[#1C1F26] border border-[#CDAE83]/50 rounded-2xl p-4 space-y-2 mt-4">
                  <div className="flex items-center gap-2 text-[#CDAE83] font-bold uppercase text-[10px]">
                    <Check className="w-4 h-4" />
                    <span>Resumo Estruturado Gerado (Restrito ao Restaurador)</span>
                  </div>
                  <p className="text-xs text-[#F8FAFC] whitespace-pre-wrap">{ingestionResult}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'invite' && (
          <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 space-y-4 shadow-xl text-xs">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">Gerar Convite</h3>
            <form onSubmit={handleCreateInvite} className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={inviteName}
                  onChange={e => setInviteName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">E-mail</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  placeholder="joao@glorio.pro"
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Modalidade</label>
                <select
                  value={inviteModality}
                  onChange={e => setInviteModality(e.target.value as any)}
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                >
                  <option value="individual">Mentoria Individual 1:1</option>
                  <option value="grupo">Consultoria em Grupo</option>
                  <option value="app">Plano App</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-[#CDAE83] mb-1">Grupo (Obrigatório)</label>
                <select
                  value={inviteGroupId}
                  onChange={e => setInviteGroupId(e.target.value)}
                  required
                  className="w-full bg-[#1C1F26] border border-[#232731] rounded-xl p-3 text-xs text-[#F8FAFC]"
                >
                  <option value="">Selecione o grupo obrigatório...</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer"
              >
                Gerar Convite
              </button>
            </form>

            {generatedInviteUrl && (
              <div className="bg-[#1C1F26] border border-[#CDAE83]/40 rounded-2xl p-4 space-y-2 mt-4">
                <p className="font-bold text-[#CDAE83] uppercase text-[10px]">URL de Convite Gerada:</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={generatedInviteUrl}
                    className="w-full bg-[#14161C] border border-[#232731] rounded-xl p-2.5 text-[11px] text-[#F8FAFC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(generatedInviteUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2500);
                    }}
                    className="p-3 bg-[#CDAE83] text-[#0D0E12] rounded-xl font-bold cursor-pointer"
                    title="Copiar URL"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Inspect User Maximized Screen */}
        {inspectClient && (
          <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0B132B] flex flex-col overflow-y-auto pb-24">
            <div className="sticky top-0 bg-[#14161C] light:bg-[#F8F9FA] border-b border-[#232731] light:border-slate-300 px-4 py-3 flex items-center justify-between z-50">
              <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-wider text-[#CDAE83]">
                INSPECIONAR USUÁRIO · {inspectClient.full_name || inspectClient.email}
              </span>
              <button
                type="button"
                onClick={() => setInspectClient(null)}
                className="p-2 bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 rounded-xl text-[#F8FAFC] light:text-[#0B132B] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
              >
                <span>Fechar</span>
                <span className="text-[#CDAE83] font-bold text-sm">×</span>
              </button>
            </div>

            <div className="max-w-xl mx-auto px-4 py-6 space-y-6 flex-1 w-full">
              {/* 3 Exact Tabs */}
              <div className="flex gap-2 bg-[#14161C] light:bg-white p-1 rounded-2xl border border-[#232731] light:border-slate-300">
                {(['today', 'journey', 'profile'] as const).map(v => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setInspectView(v as any)}
                    className={`flex-1 py-2.5 rounded-xl font-bold uppercase text-xs tracking-wider transition-all cursor-pointer ${
                      inspectView === v ? 'bg-[#CDAE83] text-[#0D0E12]' : 'text-[#94A3B8]'
                    }`}
                  >
                    {v === 'today' ? 'Hoje' : v === 'journey' ? 'Jornada' : 'Perfil'}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="space-y-4">
                {inspectView === 'today' && (
                  <ClientTodayAnalysis userId={inspectClient.id} />
                )}
                {inspectView === 'journey' && (
                  <ClientJourneyAnalysis userId={inspectClient.id} />
                )}
                {inspectView === 'profile' && (
                  <ProfileSetupScreen
                    user={inspectClient}
                    onUpdate={(updated) => {
                      setInspectClient(updated);
                      setClients(prev => prev.map(c => c.id === updated.id ? updated : c));
                    }}
                  />
                )}
              </div>

              {/* Footer Actions: Resetar Jornada only (no duplicate fechar) */}
              <div className="pt-6 border-t border-[#232731] light:border-slate-300">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Deseja resetar a jornada de ${inspectClient.full_name}?`)) {
                      const updatedFields = {
                        ...inspectClient,
                        currentJourneyStep: 1,
                        anamneseCompleted: false,
                        anamneseCompletedAt: '',
                        stage5_unlocked_manual: false
                      };
                      await saveDocument('users', inspectClient.id, updatedFields);

                      try {
                        await deleteDocumentRecord('assessments', inspectClient.id);
                      } catch (e) {}

                      const colls = ['timeline_blocks', 'worksheets', 'stage4_final', 'journey_cards', 'master_plans', 'glorio_panels', 'cycle_kpis'];
                      for (const col of colls) {
                        try {
                          const res = await queryDocuments<{ id?: string; user_id: string }>(col, [where('user_id', '==', inspectClient.id)]);
                          if (res.data) {
                            for (const doc of res.data) {
                              if (doc.id) {
                                await deleteDocumentRecord(col, doc.id);
                              }
                            }
                          }
                        } catch (e) {}
                      }

                      setClients(prev => prev.map(c => c.id === inspectClient.id ? updatedFields : c));
                      alert('Jornada resetada com sucesso.');
                    }
                  }}
                  className="w-full py-3.5 bg-red-950/40 border border-red-900 text-red-400 font-bold uppercase rounded-xl cursor-pointer shadow"
                >
                  Resetar Jornada
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
