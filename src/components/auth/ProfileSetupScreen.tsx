/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LogOut, ChevronRight } from 'lucide-react';
import { UserProfile } from '../../types/glorio';
import { saveDocument } from '../../lib/repository';
import { auth } from '../../lib/firebase';
import { ProfileTrainingSchedule } from './ProfileTrainingSchedule';
import { ProfileAlertsCard } from './ProfileAlertsCard';
import { ProfilePersonalCard } from './ProfilePersonalCard';

interface ProfileSetupScreenProps {
  user: UserProfile;
  onUpdate: (updated: UserProfile) => void;
  onDiscard?: () => void;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({ user, onUpdate, onDiscard }) => {
  const [formData, setFormData] = useState<UserProfile>({
    ...user,
    full_name: user.full_name || '',
    birth_date: user.birth_date || '',
    marital_status: user.marital_status || '',
    marital_status_other: (user as any).marital_status_other || '',
    has_children: user.has_children ?? false,
    children_details: user.children_details || '',
    profession: user.profession || '',
    avatar_url: user.avatar_url || '',
    notification_settings: {
      theme_preference: user.notification_settings?.theme_preference || 'dark',
      morning_alert: (user.notification_settings as any)?.morning_alert || '05:00',
      nsdr_alert: (user.notification_settings as any)?.nsdr_alert || '13:00',
      night_alert: (user.notification_settings as any)?.night_alert || '21:30',
    },
    training_schedule_details: (user as any).training_schedule_details || {
      seg: { type: 'treino', time: '06:30', description: 'Musculação / HIIT' },
      ter: { type: 'treino', time: '06:30', description: 'Musculação' },
      qua: { type: 'treino', time: '06:30', description: 'Funcional' },
      qui: { type: 'treino', time: '06:30', description: 'Musculação' },
      sex: { type: 'treino', time: '06:30', description: 'Corrida' },
      sab: { type: 'familia', time: '', description: 'Atividade Família' },
      dom: { type: 'descanso', time: '', description: 'Descanso' },
    },
    weightProfile: {
      startWeight: user.weightProfile?.startWeight ?? 0,
      currentWeight: user.weightProfile?.currentWeight ?? 0,
      targetWeight: user.weightProfile?.targetWeight ?? 0,
      heightCm: user.weightProfile?.heightCm ?? 0,
    }
  });

  const [, setIsDirty] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('· Preencha os campos obrigatórios (*)');

  useEffect(() => {
    if (user) {
      setFormData({
        ...user,
        full_name: user.full_name || '',
        birth_date: user.birth_date || '',
        marital_status: user.marital_status || '',
        marital_status_other: (user as any).marital_status_other || '',
        has_children: user.has_children ?? false,
        children_details: user.children_details || '',
        profession: user.profession || '',
        avatar_url: user.avatar_url || '',
        notification_settings: {
          theme_preference: user.notification_settings?.theme_preference || 'dark',
          morning_alert: (user.notification_settings as any)?.morning_alert || '05:00',
          nsdr_alert: (user.notification_settings as any)?.nsdr_alert || '13:00',
          night_alert: (user.notification_settings as any)?.night_alert || '21:30',
        },
        training_schedule_details: (user as any).training_schedule_details || {
          seg: { type: 'treino', time: '06:30', description: 'Musculação / HIIT' },
          ter: { type: 'treino', time: '06:30', description: 'Musculação' },
          qua: { type: 'treino', time: '06:30', description: 'Funcional' },
          qui: { type: 'treino', time: '06:30', description: 'Musculação' },
          sex: { type: 'treino', time: '06:30', description: 'Corrida' },
          sab: { type: 'familia', time: '', description: 'Atividade Família' },
          dom: { type: 'descanso', time: '', description: 'Descanso' },
        },
        weightProfile: {
          startWeight: user.weightProfile?.startWeight ?? 0,
          currentWeight: user.weightProfile?.currentWeight ?? 0,
          targetWeight: user.weightProfile?.targetWeight ?? 0,
          heightCm: user.weightProfile?.heightCm ?? 0,
        }
      });
    }
  }, [user]);

  const handleChange = (field: keyof UserProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setIsDirty(true);
    setFeedback('· Alterações não salvas');
  };

  const handleWeightChange = (key: 'startWeight' | 'currentWeight' | 'targetWeight' | 'heightCm', val: number) => {
    setFormData(prev => ({
      ...prev,
      weightProfile: {
        startWeight: prev.weightProfile?.startWeight ?? 0,
        currentWeight: prev.weightProfile?.currentWeight ?? 0,
        targetWeight: prev.weightProfile?.targetWeight ?? 0,
        heightCm: prev.weightProfile?.heightCm ?? 0,
        [key]: isNaN(val) ? 0 : val
      }
    }));
    setIsDirty(true);
    setFeedback('· Alterações não salvas');
  };

  const handleNestedChange = (section: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [field]: value
      }
    }));
    setIsDirty(true);
    setFeedback('· Alterações não salvas');
  };

  const handleWorkoutChange = (day: string, field: 'type' | 'time' | 'description', val: any) => {
    setFormData(prev => {
      const details = (prev as any).training_schedule_details || {};
      const currentDay = details[day] || { type: 'treino', time: '06:30', description: '' };
      return {
        ...prev,
        training_schedule_details: {
          ...details,
          [day]: {
            ...currentDay,
            [field]: val
          }
        }
      };
    });
    setIsDirty(true);
    setFeedback('· Alterações não salvas');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        handleChange('avatar_url', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateAge = (birthDateStr: string) => {
    if (!birthDateStr) return '';
    const parts = birthDateStr.split('/');
    if (parts.length === 3) {
      const year = parseInt(parts[2], 10);
      const currentYear = new Date().getFullYear();
      const age = currentYear - year;
      return isNaN(age) ? '' : `${age} anos`;
    }
    return '';
  };

  const handleSave = async () => {
    if (!formData.full_name || !formData.birth_date || !formData.marital_status || !formData.profession) {
      setFeedback('· Preencha todos os campos obrigatórios (*)');
      return;
    }
    setSaving(true);
    const updated = {
      ...formData,
      profile_completed: true,
    };
    const res = await saveDocument('users', formData.id, updated);
    setSaving(false);
    if (!res.error) {
      setIsDirty(false);
      setFormData(updated);
      setFeedback('· Perfil salvo e concluído com sucesso');
      onUpdate(updated);
    } else {
      setFeedback('· Erro ao salvar');
    }
  };

  const handleDiscard = () => {
    setIsDirty(false);
    setFormData({
      ...user,
      full_name: user.full_name || '',
      birth_date: user.birth_date || '',
      marital_status: user.marital_status || '',
      profession: user.profession || '',
    });
    if (onDiscard) {
      onDiscard();
    }
  };

  return (
    <div className={`min-h-screen pb-32 pt-4 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#FFFFFF] text-[#0B132B]' : 'bg-[#0D0E12] text-[#F8FAFC]'}`}>
      <div className="max-w-xl mx-auto px-4 space-y-6">
        
        {!user.profile_completed && (
          <div className="bg-[#CDAE83]/15 border border-[#CDAE83] rounded-2xl p-4 text-center">
            <h3 className="text-xs font-bold text-[#CDAE83] uppercase tracking-wider mb-1">Preenchimento Obrigatório</h3>
            <p className="text-xs text-[#F8FAFC]">Preencha todos os campos obrigatórios marcados com (*) para liberar as demais funções do sistema.</p>
          </div>
        )}

        <ProfilePersonalCard
          formData={formData}
          handleChange={handleChange}
          handleNestedChange={handleNestedChange}
          handleWeightChange={handleWeightChange}
          handleImageUpload={handleImageUpload}
          calculateAge={calculateAge}
        />

        <ProfileTrainingSchedule
          formData={formData}
          onChange={handleChange}
          handleWorkoutChange={handleWorkoutChange}
        />

        <ProfileAlertsCard
          formData={formData}
          handleNestedChange={handleNestedChange}
        />

        {/* Save / Cancel Action Block (moved above Section 6) */}
        <div className="bg-[#14161C] border border-[#232731] rounded-3xl p-5 shadow-xl space-y-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDiscard}
              className="flex-1 py-3.5 bg-[#1C1F26] border border-[#232731] text-[#94A3B8] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#2A2E39] hover:text-[#F8FAFC] transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3.5 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#D8BC94] shadow-lg shadow-[#CDAE83]/20 transition-all cursor-pointer flex items-center justify-center"
            >
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
          <p className="text-[11px] text-center text-[#94A3B8]">{feedback}</p>
        </div>

        {/* 6. SEGURANÇA & CONTA */}
        <div className={`border rounded-3xl p-5 shadow-xl space-y-3 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            6. Segurança & Conta
          </h3>

          <button
            type="button"
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-center justify-between text-xs font-semibold text-[#F8FAFC] hover:border-[#CDAE83]/50 transition-all cursor-pointer"
          >
            <span>Alterar Senha</span>
            <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
          </button>

          <button
            type="button"
            onClick={() => auth.signOut()}
            className="w-full bg-red-950/20 border border-red-900/40 rounded-2xl p-4 flex items-center justify-between text-xs font-semibold text-red-400 hover:bg-red-950/40 transition-all cursor-pointer"
          >
            <span>Sair da Conta</span>
            <LogOut className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
