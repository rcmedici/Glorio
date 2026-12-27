/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserProfile } from '../../types/glorio';
import { Camera, User as UserIcon } from 'lucide-react';

interface ProfilePersonalCardProps {
  formData: UserProfile;
  handleChange: (field: keyof UserProfile, value: any) => void;
  handleNestedChange: (section: string, field: string, value: any) => void;
  handleWeightChange: (key: 'startWeight' | 'currentWeight' | 'targetWeight' | 'heightCm', val: number) => void;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  calculateAge: (birthDateStr: string) => string;
}

export const ProfilePersonalCard: React.FC<ProfilePersonalCardProps> = ({
  formData,
  handleChange,
  handleNestedChange,
  handleWeightChange,
  handleImageUpload,
  calculateAge
}) => {
  const maritalOptions = ['Solteiro(a)', 'Casado(a)', 'Divorciado(a)', 'Viúvo(a)', 'União Estável', 'Outro'];

  return (
    <>
      <div className="flex flex-col items-center">
        <div className="relative mb-3">
          <div className="w-24 h-24 rounded-full p-0.5 bg-gradient-to-b from-[#CDAE83] to-[#14161C] shadow-xl flex items-center justify-center overflow-hidden bg-[#1C1F26]">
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
            className="absolute bottom-0 right-0 p-2 bg-[#CDAE83] text-[#0D0E12] rounded-full shadow-lg hover:bg-[#D8BC94] transition-all cursor-pointer"
            title="Tirar foto ou anexar"
          >
            <Camera className="w-3.5 h-3.5 stroke-[2.5]" />
            <input
              type="file"
              accept="image/*"
              capture="user"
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
                  if (opt.val === 'light') {
                    document.documentElement.classList.add('light-theme');
                  } else {
                    document.documentElement.classList.remove('light-theme');
                  }
                }}
                className={`py-2.5 rounded-xl text-xs font-['Montserrat'] font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#14161C] text-[#CDAE83] shadow'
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
            Nome Completo <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.full_name || ''}
            onChange={e => handleChange('full_name', e.target.value)}
            placeholder="Seu nome completo"
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83] transition-all"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
            Data de Nascimento <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.birth_date || ''}
            onChange={e => handleChange('birth_date', e.target.value)}
            placeholder="DD/MM/AAAA (ex: 14/05/1984)"
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83] transition-all"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
            Estado Civil <span className="text-[#CDAE83]">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {maritalOptions.map(status => (
              <button
                key={status}
                type="button"
                onClick={() => handleChange('marital_status', status)}
                className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                  formData.marital_status === status
                    ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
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
              required
              value={(formData as any).marital_status_other || ''}
              onChange={e => handleChange('marital_status_other', e.target.value)}
              placeholder="Especifique o estado civil"
              className="w-full mt-2 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83] transition-all"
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
                    ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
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
              className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83] transition-all"
            />
          )}
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] mb-1.5">
            Profissão <span className="text-[#CDAE83]">*</span>
          </label>
          <input
            type="text"
            required
            value={formData.profession || ''}
            onChange={e => handleChange('profession', e.target.value)}
            placeholder="Sua profissão ou cargo atual"
            className="w-full bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#CDAE83] transition-all"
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
    </>
  );
};
