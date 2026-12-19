/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Wind } from 'lucide-react';

interface EmergencyBreathModalProps {
  onClose: () => void;
}

export const EmergencyBreathModal: React.FC<EmergencyBreathModalProps> = ({ onClose }) => {
  const [cycle, setCycle] = useState<number>(1);
  const [step, setStep] = useState<number>(1); // 1: 1ª inalação, 2: 2ª inalação, 3: soltar devagar
  const [timer, setTimer] = useState<number>(4);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          if (step < 3) {
            setStep(s => s + 1);
            return 4;
          } else {
            if (cycle < 3) {
              setCycle(c => c + 1);
              setStep(1);
              return 4;
            } else {
              // Finished 3 cycles
              return 4;
            }
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step, cycle]);

  return (
    <div className="fixed inset-0 z-50 bg-[#0D0E12]/95 backdrop-blur-xl flex flex-col justify-between p-6 text-[#F8FAFC]">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wind className="w-5 h-5 text-[#C59B27]" />
          <span className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
            Duplo Suspiro Fisiológico · 30s
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 bg-[#14161C] border border-[#232731] rounded-full text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Center Animated Circle */}
      <div className="flex flex-col items-center justify-center my-auto relative py-12">
        <div className="absolute w-72 h-72 rounded-full border border-[#C59B27]/20 animate-ping opacity-20 pointer-events-none" />
        <div className="absolute w-60 h-60 rounded-full border border-[#C59B27]/30 animate-pulse pointer-events-none" />
        
        <div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#C59B27]/20 to-[#14161C] border-2 border-[#C59B27] flex flex-col items-center justify-center text-center p-6 shadow-2xl shadow-[#C59B27]/20 relative z-10">
          <h2 className="text-xl font-bold font-['Montserrat'] text-[#F8FAFC] mb-1">
            {step === 1 && 'Inspire fundo...'}
            {step === 2 && '+ um pouco...'}
            {step === 3 && 'Solte devagar...'}
          </h2>
          <p className="text-[11px] text-[#94A3B8]">
            {step === 1 && 'Pelo nariz (1ª inalação)'}
            {step === 2 && 'Pelo nariz (2ª inalação)'}
            {step === 3 && 'Pela boca (esvaziando)'}
          </p>
        </div>

        {/* Step Indicator Pills */}
        <div className="flex items-center gap-3 mt-8">
          {[1, 2, 3].map(s => (
            <div 
              key={s} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
                step === s 
                  ? 'bg-[#C59B27]/20 border-[#C59B27] text-[#C59B27]' 
                  : 'bg-[#14161C] border-[#232731] text-[#94A3B8]'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${step === s ? 'bg-[#C59B27]' : 'bg-[#232731]'}`} />
              <span>
                {s === 1 && 'Inspire fundo...'}
                {s === 2 && '+ um pouco'}
                {s === 3 && 'Solte devagar...'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Info & Button */}
      <div className="flex flex-col items-center max-w-sm mx-auto w-full space-y-4 pb-4">
        <div className="text-center">
          <span className="text-xs font-bold font-['Montserrat'] text-[#CDAE83] block mb-1">
            Ciclo {cycle} de 3
          </span>
          <p className="text-xs text-[#94A3B8]">
            Relaxe os olhos e veja as paredes laterais (visão panorâmica)
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-4 bg-[#C59B27] text-[#0D0E12] font-['Montserrat'] font-bold text-sm tracking-wider uppercase rounded-2xl hover:bg-[#b08822] shadow-lg shadow-[#C59B27]/20 transition-all cursor-pointer"
        >
          Estou Regulado
        </button>
      </div>
    </div>
  );
};
