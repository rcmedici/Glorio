/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../../types/glorio';

interface ProfileTrainingScheduleProps {
  formData: UserProfile;
  onChange: (field: keyof UserProfile, value: any) => void;
  handleWorkoutChange: (day: string, field: 'type' | 'time' | 'description', val: any) => void;
}

export const ProfileTrainingSchedule: React.FC<ProfileTrainingScheduleProps> = ({ formData, onChange, handleWorkoutChange }) => {
  const [selectedDay, setSelectedDay] = useState<string>('seg');

  const daysOfWeek = [
    { key: 'seg', label: 'Seg' },
    { key: 'ter', label: 'Ter' },
    { key: 'qua', label: 'Qua' },
    { key: 'qui', label: 'Qui' },
    { key: 'sex', label: 'Sex' },
    { key: 'sab', label: 'Sáb' },
    { key: 'dom', label: 'Dom' },
  ];

  return (
    <div className={`border rounded-3xl p-5 shadow-xl space-y-4 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
      <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
        4. Agenda Semanal (Treinos, Família e Descanso)
      </h3>
      <div className="grid grid-cols-7 gap-1.5">
        {daysOfWeek.map(day => {
          const isSelected = selectedDay === day.key;
          const dayData = (formData as any).training_schedule_details?.[day.key] || { type: 'treino', time: '06:30', description: '' };
          const typeLabel = dayData.type === 'treino' ? 'Treino' : dayData.type === 'familia' ? 'Família' : 'Descanso';
          const typeColor = dayData.type === 'treino' ? 'bg-[#CDAE83] text-[#0D0E12]' : dayData.type === 'familia' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDay(day.key)}
              className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#CDAE83] bg-[#CDAE83]/10'
                  : 'bg-[#1C1F26] border-[#232731]'
              }`}
            >
              <span className="text-xs font-bold text-[#F8FAFC]">{day.label}</span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${typeColor}`}>
                {typeLabel}
              </span>
            </button>
          );
        })}
      </div>

      <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 space-y-3">
        <span className="text-xs font-bold text-[#CDAE83] block uppercase tracking-wider">
          Configurar {selectedDay.toUpperCase()}
        </span>

        <div>
          <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1.5">Tipo de Atividade</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: 'treino', label: 'Treino' },
              { key: 'familia', label: 'Atividade Família' },
              { key: 'descanso', label: 'Descanso' }
            ].map(opt => {
              const currentType = (formData as any).training_schedule_details?.[selectedDay]?.type || 'treino';
              const isCurrent = currentType === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleWorkoutChange(selectedDay, 'type', opt.key)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12]'
                      : 'bg-[#14161C] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {((formData as any).training_schedule_details?.[selectedDay]?.type || 'treino') === 'treino' ? (
          <div className="grid grid-cols-3 gap-2 pt-2">
            <div>
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Horário</label>
              <input
                type="time"
                value={(formData as any).training_schedule_details?.[selectedDay]?.time || '06:30'}
                onChange={e => handleWorkoutChange(selectedDay, 'time', e.target.value)}
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-[10px] uppercase font-bold text-[#94A3B8] mb-1">Modalidade / Descrição do Treino</label>
              <input
                type="text"
                value={(formData as any).training_schedule_details?.[selectedDay]?.description || ''}
                onChange={e => handleWorkoutChange(selectedDay, 'description', e.target.value)}
                placeholder="Ex: Musculação / HIIT"
                className="w-full bg-[#14161C] border border-[#232731] rounded-xl px-3 py-2 text-xs text-[#F8FAFC]"
              />
            </div>
          </div>
        ) : (
          <div className="pt-2 text-xs text-[#94A3B8] italic">
            {((formData as any).training_schedule_details?.[selectedDay]?.type) === 'familia'
              ? 'Atividade em família programada para este dia (sem horário ou descrição de treino necessária).'
              : 'Dia de descanso programado (sem horário ou descrição de treino necessária).'}
          </div>
        )}
      </div>
    </div>
  );
};
