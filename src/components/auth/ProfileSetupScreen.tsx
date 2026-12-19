/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Camera, HelpCircle, Play, Shield, Lock, LogOut, Check, ChevronRight, Bell, Upload, User as UserIcon 
} from 'lucide-react';
import { UserProfile } from '../../types/glorio';
import { saveDocument } from '../../lib/repository';
import { auth } from '../../lib/firebase';

interface ProfileSetupScreenProps {
  user: UserProfile;
  onUpdate: (updated: UserProfile) => void;
}

export const ProfileSetupScreen: React.FC<ProfileSetupScreenProps> = ({ user, onUpdate }) => {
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

  const [selectedDay, setSelectedDay] = useState<string>('seg');
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('· Todas as alterações estão salvas');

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
    setSaving(true);
    const res = await saveDocument('users', formData.id, formData);
    setSaving(false);
    if (!res.error) {
      setIsDirty(false);
      setFeedback('· Salvo');
      onUpdate(formData);
    } else {
      setFeedback('· Erro ao salvar');
    }
  };

  const daysOfWeek = [
    { key: 'seg', label: 'Seg' },
    { key: 'ter', label: 'Ter' },
    { key: 'qua', label: 'Qua' },
    { key: 'qui', label: 'Qui' },
    { key: 'sex', label: 'Sex' },
    { key: 'sab', label: 'Sáb' },
    { key: 'dom', label: 'Dom' },
  ];

  const maritalOptions = ['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)', 'União Estável', 'Outro'];

  return (
    <div className={`min-h-screen pb-28 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#FFFFFF] text-[#0B132B]' : 'bg-[#0D0E12] text-[#F8FAFC]'}`}>
      {/* Top Navbar */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b px-6 py-4 flex items-center justify-between ${formData.notification_settings?.theme_preference === 'light' ? 'bg-white/90 border-gray-200' : 'bg-[#14161C]/90 border-[#232731]'}`}>
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold font-['Montserrat']">Meu Perfil</h1>
          <span className="text-xs font-semibold text-[#C59B27]">{feedback}</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
            title="Ajuda"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#C59B27]/10 border border-[#C59B27]/30 rounded-xl text-xs font-semibold text-[#C59B27] cursor-pointer hover:bg-[#C59B27]/20 transition-all">
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Vídeo 1 min</span>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-xl mx-auto px-4 pt-6 space-y-6">
        
        {/* Avatar & Name */}
        <div className="flex flex-col items-center">
          <div className="relative mb-3">
            <div className="w-24 h-24 rounded-full p-0.5 bg-gradient-to-b from-[#C59B27] to-[#14161C] shadow-xl flex items-center justify-center overflow-hidden bg-[#1C1F26]">
              {formData.avatar_url ? (
                <img
                  src={formData.avatar_url}
                  alt="Avatar"
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-10 h-10 text-[#94A3B8]" />
              )}
            </div>
            <label
              className="absolute bottom-0 right-0 p-2 bg-[#C59B27] text-[#0D0E12] rounded-full shadow-lg hover:bg-[#b08822] transition-all cursor-pointer"
              title="Tirar foto ou anexar"
            >
              <Camera className="w-3.5 h-3.5 stroke-[2.5]" />
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageUpload}
                className="sr-only"
              />
            </label>
          </div>
          <h2 className="text-base font-bold font-['Montserrat']">
            {formData.full_name || 'Novo Aluno'} {calculateAge(formData.birth_date) ? `· ${calculateAge(formData.birth_date)}` : ''}
          </h2>
        </div>

        {/* 1. APARÊNCIA */}
        <div className={`border rounded-3xl p-5 shadow-xl ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-3">
            1. Aparência
          </h3>
          <div className="grid grid-cols-2 p-1 bg-[#1C1F26] border border-[#232731] rounded-2xl">
            {[
              { label: 'Padrão Claro', val: 'light' },
              { label: 'Padrão Escuro (Default)', val: 'dark' }
            ].map(opt => {
              const isSelected = (formData.notification_settings?.theme_preference || 'dark') === opt.val;
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    handleNestedChange('notification_settings', 'theme_preference', opt.val);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#14161C] text-[#C59B27] shadow'
                      : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. DADOS PESSOAIS */}
        <div className={`border rounded-3xl p-5 shadow-xl space-y-4 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            2. Dados Pessoais
          </h3>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Nome Completo
            </label>
            <input
              type="text"
              value={formData.full_name || ''}
              onChange={e => handleChange('full_name', e.target.value)}
              className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Data de Nascimento
            </label>
            <input
              type="text"
              value={formData.birth_date || ''}
              onChange={e => handleChange('birth_date', e.target.value)}
              placeholder="DD/MM/AAAA (ex: 14/05/1984)"
              className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Estado Civil
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {maritalOptions.map(status => (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleChange('marital_status', status)}
                  className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    formData.marital_status === status
                      ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                      : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
            {formData.marital_status === 'Outro' && (
              <input
                type="text"
                value={(formData as any).marital_status_other || ''}
                onChange={e => handleChange('marital_status_other', e.target.value)}
                placeholder="Especifique o estado civil"
                className="w-full mt-2 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all"
              />
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Tem Filhos?
            </label>
            <div className="flex gap-2 mb-3">
              {[
                { label: 'Sim', val: true },
                { label: 'Não', val: false }
              ].map(opt => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => handleChange('has_children', opt.val)}
                  className={`flex-1 py-2.5 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                    formData.has_children === opt.val
                      ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]'
                      : 'bg-[#1C1F26] border-[#232731] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {formData.has_children && (
              <input
                type="text"
                value={formData.children_details || ''}
                onChange={e => handleChange('children_details', e.target.value)}
                placeholder="Ex: 2 filhos (12 e 14 anos)"
                className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all"
              />
            )}
          </div>

          {/* Profissão (After Children) */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
              Profissão
            </label>
            <input
              type="text"
              value={formData.profession || ''}
              onChange={e => handleChange('profession', e.target.value)}
              placeholder="Sua profissão ou cargo atual"
              className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#C59B27] transition-all"
            />
          </div>
        </div>

        {/* 3. PERFIL BIOMÉTRICO */}
        <div className={`border rounded-3xl p-5 shadow-xl ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83] mb-3">
            3. Perfil Biométrico
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1">
                Peso Atual
              </span>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  step="0.1"
                  value={formData.weightProfile?.currentWeight ?? 0}
                  onChange={e => handleWeightChange('currentWeight', parseFloat(e.target.value))}
                  className="w-full bg-transparent text-lg font-bold text-[#F8FAFC] focus:outline-none"
                />
                <span className="text-xs text-[#94A3B8]">kg</span>
              </div>
            </div>

            <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1">
                Peso Meta
              </span>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  step="0.1"
                  value={formData.weightProfile?.targetWeight ?? 0}
                  onChange={e => handleWeightChange('targetWeight', parseFloat(e.target.value))}
                  className="w-full bg-transparent text-lg font-bold text-[#F8FAFC] focus:outline-none"
                />
                <span className="text-xs text-[#94A3B8]">kg</span>
              </div>
            </div>

            <div className="bg-[#1C1F26] border border-[#232731] rounded-2xl p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1">
                Altura
              </span>
              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  value={formData.weightProfile?.heightCm ?? 0}
                  onChange={e => handleWeightChange('heightCm', parseInt(e.target.value, 10))}
                  className="w-full bg-transparent text-lg font-bold text-[#F8FAFC] focus:outline-none"
                />
                <span className="text-xs text-[#94A3B8]">cm</span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. AGENDA DE TREINOS & ATIVIDADES */}
        <div className={`border rounded-3xl p-5 shadow-xl space-y-4 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            4. Agenda Semanal (Treinos, Família e Descanso)
          </h3>
          <div className="grid grid-cols-7 gap-1.5">
            {daysOfWeek.map(day => {
              const isSelected = selectedDay === day.key;
              const dayData = (formData as any).training_schedule_details?.[day.key] || { type: 'treino', time: '06:30', description: '' };
              const typeLabel = dayData.type === 'treino' ? 'Treino' : dayData.type === 'familia' ? 'Família' : 'Descanso';
              const typeColor = dayData.type === 'treino' ? 'bg-[#C59B27] text-[#0D0E12]' : dayData.type === 'familia' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-gray-500/20 text-gray-400 border border-gray-500/30';
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => setSelectedDay(day.key)}
                  className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[#C59B27] bg-[#C59B27]/10'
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
                          ? 'bg-[#C59B27] border-[#C59B27] text-[#0D0E12]'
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

        {/* 5. ALERTAS DE AUTOGOVERNO */}
        <div className={`border rounded-3xl p-5 shadow-xl space-y-4 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            5. Alertas de Autogoverno
          </h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-[#232731]">
              <span className="font-medium text-[#F8FAFC]">Rotina da Manhã (H+)</span>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={formData.notification_settings?.morning_alert || '05:00'}
                  onChange={e => handleNestedChange('notification_settings', 'morning_alert', e.target.value)}
                  className="bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC]"
                />
                <div className="w-11 h-6 bg-[#C59B27] rounded-full p-0.5 flex items-center justify-end cursor-pointer">
                  <div className="w-5 h-5 bg-[#0D0E12] rounded-full shadow" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-[#232731]">
              <span className="font-medium text-[#F8FAFC]">Pausa 10 min / NSDR</span>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={formData.notification_settings?.nsdr_alert || '13:00'}
                  onChange={e => handleNestedChange('notification_settings', 'nsdr_alert', e.target.value)}
                  className="bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC]"
                />
                <div className="w-11 h-6 bg-[#C59B27] rounded-full p-0.5 flex items-center justify-end cursor-pointer">
                  <div className="w-5 h-5 bg-[#0D0E12] rounded-full shadow" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-2">
              <span className="font-medium text-[#F8FAFC]">Rotina da Noite (H-)</span>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  value={formData.notification_settings?.night_alert || '21:30'}
                  onChange={e => handleNestedChange('notification_settings', 'night_alert', e.target.value)}
                  className="bg-[#1C1F26] border border-[#232731] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC]"
                />
                <div className="w-11 h-6 bg-[#C59B27] rounded-full p-0.5 flex items-center justify-end cursor-pointer">
                  <div className="w-5 h-5 bg-[#0D0E12] rounded-full shadow" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6. SEGURANÇA & CONTA */}
        <div className={`border rounded-3xl p-5 shadow-xl space-y-3 ${formData.notification_settings?.theme_preference === 'light' ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            6. Segurança & Conta
          </h3>

          <button
            type="button"
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl p-4 flex items-center justify-between text-xs font-semibold text-[#F8FAFC] hover:border-[#C59B27]/50 transition-all cursor-pointer"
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

      {/* Sticky Save Bar */}
      <div className={`fixed bottom-0 inset-x-0 z-50 bg-[#14161C]/95 backdrop-blur-md border-t border-[#232731] p-4 transition-transform duration-300 ${isDirty ? 'translate-y-0' : 'translate-y-full'}`}>
        <div className="max-w-xl mx-auto flex flex-col gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3.5 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-xs tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer flex items-center justify-center"
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
          <p className="text-[11px] text-center text-[#94A3B8]">{feedback}</p>
        </div>
      </div>
    </div>
  );
};
