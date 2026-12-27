/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Plus, Droplets, Bath } from 'lucide-react';
import { DailyLogModel } from '../../../types/glorio';

interface TodayFloatingActionsProps {
  setShowMomentModal: (val: boolean) => void;
  dailyLog: DailyLogModel;
  updateLogField: (field: any, value: any) => void;
  readOnly?: boolean;
  isLight?: boolean;
}

export const TodayFloatingActions: React.FC<TodayFloatingActionsProps> = ({
  setShowMomentModal,
  dailyLog,
  updateLogField,
  readOnly = false,
  isLight = false
}) => {
  const currentWater = dailyLog.agua_litros || 0;
  const currentBath = dailyLog.idas_banheiro || 0;

  const handleAddWater = () => {
    if (readOnly) return;
    const nextWater = Number((currentWater + 0.5).toFixed(1));
    updateLogField('agua_litros', nextWater);
    updateLogField('agua_500ml_jejum', true);
  };

  const handleAddBath = () => {
    if (readOnly) return;
    const nextBath = currentBath + 1;
    updateLogField('idas_banheiro', nextBath);
    updateLogField('banheiro_manha', true);
  };

  return (
    <div className={`fixed bottom-16 inset-x-0 z-30 ${isLight ? 'bg-white border-t border-slate-300' : 'bg-[#0D0E12] border-t border-[#232731]'} backdrop-blur-md px-4 py-2 shadow-2xl`}>
      <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
        {!readOnly && (
          <button
            type="button"
            onClick={() => setShowMomentModal(true)}
            className="flex-1 py-2 px-2 bg-[#CDAE83] text-[#0D0E12] rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-['Montserrat'] font-bold hover:bg-[#D8BC94] shadow-md transition-all cursor-pointer"
            title="Momento"
          >
            <Plus className="w-4 h-4 stroke-[3] shrink-0" />
            <span className="hidden sm:inline">Momento</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleAddWater}
          disabled={readOnly}
          className="flex-1 py-2 px-2 bg-[#CDAE83]/20 border border-[#CDAE83] rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-['Montserrat'] font-bold text-[#CDAE83] transition-all cursor-pointer"
          title="Água Acumulada"
        >
          <Droplets className="w-4 h-4 shrink-0" />
          <span>{currentWater}L Água</span>
        </button>

        <button
          type="button"
          onClick={handleAddBath}
          disabled={readOnly}
          className={`flex-1 py-2 px-2 ${isLight ? 'bg-slate-100 border-slate-300 text-slate-900' : 'bg-[#14161C] border-[#232731] text-slate-100'} border rounded-xl flex items-center justify-center gap-1.5 text-[11px] font-['Montserrat'] font-bold transition-all cursor-pointer`}
          title="Banheiro Acumulado"
        >
          <Bath className="w-4 h-4 shrink-0 text-[#CDAE83]" />
          <span>{currentBath}x Banheiro</span>
        </button>
      </div>
    </div>
  );
};
