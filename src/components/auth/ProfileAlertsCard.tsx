/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { UserProfile } from '../../types/glorio';
import { requestAndSavePushToken } from '../../lib/pushNotifications';
import { Bell, CheckCircle2 } from 'lucide-react';

interface ProfileAlertsCardProps {
  formData: UserProfile;
  handleNestedChange: (section: string, field: string, value: any) => void;
}

export const ProfileAlertsCard: React.FC<ProfileAlertsCardProps> = ({ formData, handleNestedChange }) => {
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleActivatePush = async () => {
    setLoading(true);
    setStatusMsg(null);
    const res = await requestAndSavePushToken(formData.id);
    setStatusMsg(res.message);
    setLoading(false);
  };

  const isLight = formData.notification_settings?.theme_preference === 'light';

  return (
    <div className={`border rounded-3xl p-5 shadow-xl space-y-4 ${isLight ? 'bg-[#F8F9FA] border-gray-200' : 'bg-[#14161C] border-[#232731]'}`}>
      <h3 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
        5. Alertas de Autogoverno (Horário Livre)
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
          </div>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-2xl text-[11px] text-[#CDAE83] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={handleActivatePush}
        className="w-full py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
      >
        <Bell className="w-4 h-4" />
        <span>{loading ? 'Ativando...' : 'Ativar Notificações no Celular'}</span>
      </button>
    </div>
  );
};
