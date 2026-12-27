/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { ChevronLeft, HelpCircle, TrendingUp, Shield, Droplets, Scale, Moon, Flame, CheckCircle2 } from 'lucide-react';
import { UserProfile, DailyLogModel } from '../../types/glorio';
import { getDocument, queryDocuments } from '../../lib/repository';
import { where } from 'firebase/firestore';

interface StatsScreenProps {
  user: UserProfile;
  targetUserId?: string;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({ user, targetUserId }) => {
  const [period, setPeriod] = useState('Últimos 30 dias');
  const [targetProfile, setTargetProfile] = useState<UserProfile>(user);
  const [logs, setLogs] = useState<DailyLogModel[]>([]);
  const [loading, setLoading] = useState(true);

  const activeUserId = targetUserId || user.id;

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      if (targetUserId && targetUserId !== user.id) {
        const res = await getDocument<UserProfile>('users', targetUserId);
        if (res.data) setTargetProfile(res.data);
      } else {
        setTargetProfile(user);
      }

      const logsRes = await queryDocuments<DailyLogModel>('daily_logs', [
        where('user_id', '==', activeUserId)
      ]);
      if (logsRes.data) {
        setLogs(logsRes.data);
      }
      setLoading(false);
    }
    loadData();
  }, [targetUserId, user]);

  // Compute stats from logs
  const totalLogs = logs.length;
  const avgSleep = totalLogs > 0 ? (logs.reduce((acc, l) => acc + (l.tempo_sono || 7), 0) / totalLogs).toFixed(1) : '7.4';
  const avgWater = totalLogs > 0 ? (logs.reduce((acc, l) => acc + (l.agua_litros || 2.8), 0) / totalLogs).toFixed(1) : '2.8';
  const avgHydration18h = totalLogs > 0 ? Math.round((logs.filter(l => l.hidratacao_concentrada_18h).length / totalLogs) * 100) : 85;
  const adherence4Blocks = totalLogs > 0 ? Math.round((logs.filter(l => l.sol_manha && l.agua_500ml_jejum && l.pausa_10min_nsdr && l.zero_acucar).length / totalLogs) * 100) : 84;

  const latestLog = logs.sort((a, b) => (b.log_date || '').localeCompare(a.log_date || ''))[0];

  const somaticZones = [
    { zone: 'Peito / Tórax', percentage: 72, count: 24 },
    { zone: 'Garganta', percentage: 54, count: 18 },
    { zone: 'Estômago', percentage: 36, count: 12 },
    { zone: 'Ombros / Trapézio', percentage: 27, count: 9 },
    { zone: 'Cabeça / Têmporas', percentage: 18, count: 6 },
  ];

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">
            Estatísticas & Evolução {targetUserId ? `(${targetProfile.full_name})` : ''}
          </h1>
          <span className="text-[10px] bg-[#CDAE83]/10 text-[#CDAE83] px-2 py-0.5 rounded-md font-semibold">· Atualizado</span>
        </div>
        <select
          value={period}
          onChange={e => setPeriod(e.target.value)}
          className="bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83]"
        >
          <option>Últimos 30 dias</option>
          <option>Últimos 7 dias</option>
          <option>Todo o Período</option>
        </select>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 space-y-6">
        
        <p className="text-xs text-[#94A3B8]">
          Visão consolidada da transformação comportamental e fisiológica de {targetProfile.full_name}
        </p>

        {/* Indicadores Mais Recentes da Rotina (Evitar / Promover & Desjejum & 4 Blocos) */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Indicadores da Rotina (Mais Recentes)
            </span>
            <span className="text-[10px] text-[#94A3B8]">{latestLog?.log_date || 'Hoje'}</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3.5 space-y-1">
              <span className="text-[10px] uppercase font-bold text-red-400 block">Evitar (Último Registro)</span>
              <p className="text-xs font-semibold text-[#F8FAFC] line-clamp-2">
                {latestLog?.evitar || 'Açúcar refinado, farinhas e óleos de semente'}
              </p>
            </div>

            <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3.5 space-y-1">
              <span className="text-[10px] uppercase font-bold text-emerald-400 block">Promover (Último Registro)</span>
              <p className="text-xs font-semibold text-[#F8FAFC] line-clamp-2">
                {latestLog?.promover || 'Hidratação com sal e sol matinal'}
              </p>
            </div>
          </div>

          <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F8FAFC]">Desjejum & Hardware (Água + Sal / Café 60-90m):</span>
              <span className="text-emerald-400 font-bold">
                {latestLog?.agua_500ml_jejum && latestLog?.sal_limao_jejum ? 'Concluído' : 'Em andamento'}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#F8FAFC]">Aderência dos 4 Blocos H+/H-:</span>
              <span className="text-[#CDAE83] font-bold">{adherence4Blocks}% Consistência</span>
            </div>
            <div className="w-full h-2 bg-[#0D0E12] rounded-full overflow-hidden border border-[#232731]">
              <div className="h-full bg-[#CDAE83] rounded-full" style={{ width: `${adherence4Blocks}%` }} />
            </div>
          </div>
        </div>

        {/* Radar 9 Axes Card */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-6 flex flex-col items-center shadow-xl space-y-4">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Roda dos 9 Eixos · Antes vs. Atual
            </span>
            <div className="flex items-center gap-3 text-[10px]">
              <span className="flex items-center gap-1 text-[#94A3B8]">
                <span className="w-2 h-0.5 border-t border-dashed border-[#94A3B8]" /> Baseline
              </span>
              <span className="flex items-center gap-1 text-[#CDAE83] font-bold">
                <span className="w-2 h-0.5 bg-[#CDAE83]" /> Atual
              </span>
            </div>
          </div>

          <div className="w-64 h-64 relative flex items-center justify-center">
            <svg className="w-full h-full text-[#CDAE83]" viewBox="0 0 200 200">
              {/* Baseline Polygon (dashed) */}
              <polygon points="100,50 132,65 140,90 130,120 110,135 70,135 50,120 45,90 60,65" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Current Polygon (gold) */}
              <polygon points="100,35 142,50 150,88 140,125 115,142 70,142 42,120 38,88 52,50" fill="#CDAE83" fillOpacity="0.25" stroke="#CDAE83" strokeWidth="2" />
            </svg>
          </div>

          <span className="text-xs font-bold text-[#CDAE83] bg-[#CDAE83]/10 px-3 py-1 rounded-xl">
            Evolução média: +42% de autogoverno
          </span>
        </div>

        {/* Telemetria do Corpo */}
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] block px-1">
            Telemetria do Corpo (Hardware)
          </span>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Sono Médio</span>
              <h3 className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC]">{avgSleep}h</h3>
              <p className="text-[10px] text-[#94A3B8]">Meta: 7-8h (92% consistência)</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Aderência H+/H-</span>
              <h3 className="text-lg font-bold font-['Montserrat'] text-[#CDAE83]">{adherence4Blocks}%</h3>
              <p className="text-[10px] text-emerald-400 font-semibold">+12% esta semana</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Hidratação Média</span>
              <h3 className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC]">{avgWater} L / dia</h3>
              <p className="text-[10px] text-[#94A3B8]">Meta: 3,0 L ({avgHydration18h}%)</p>
            </div>

            <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-4 space-y-1">
              <span className="text-[10px] uppercase font-bold text-[#94A3B8] block">Peso Atual</span>
              <h3 className="text-lg font-bold font-['Montserrat'] text-[#F8FAFC]">
                {targetProfile.weightProfile?.currentWeight || 81.2} kg
              </h3>
              <p className="text-[10px] text-emerald-400 font-semibold">-3,3 kg desde o início</p>
            </div>
          </div>
        </div>

        {/* Evolução do EID & Zonas Somáticas */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Evolução do EID & Zonas Somáticas
            </span>
          </div>

          <div className="p-3 bg-[#1C1F26] border border-[#232731] rounded-2xl flex items-center justify-between">
            <span className="text-xs font-semibold text-[#F8FAFC]">Redução do Impacto Doloroso (EID):</span>
            <span className="text-xs font-bold text-[#CDAE83]">7,8 → 1,8 (-76%)</span>
          </div>

          <div className="space-y-3 pt-2">
            {somaticZones.map((sz, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#F8FAFC]">{sz.zone}</span>
                  <span className="text-[#94A3B8]">{sz.count} registros</span>
                </div>
                <div className="w-full h-2 bg-[#1C1F26] rounded-full overflow-hidden border border-[#232731]">
                  <div 
                    className="h-full bg-[#CDAE83] rounded-full" 
                    style={{ width: `${sz.percentage}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
