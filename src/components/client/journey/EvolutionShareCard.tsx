/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Share2, Sparkles, ChevronLeft, ChevronRight, Crown } from 'lucide-react';
import { toPng } from 'html-to-image';
import { UserProfile, ShareCardSnapshot } from '../../../types/glorio';
import { saveDocument } from '../../../lib/repository';

interface EvolutionShareCardProps {
  user: UserProfile;
  currentStageNumber?: number;
  currentStageName?: string;
  savedCards?: ShareCardSnapshot[];
  onCardGenerated?: (newCard: ShareCardSnapshot) => void;
}

export const EvolutionShareCard: React.FC<EvolutionShareCardProps> = ({
  user,
  currentStageNumber = 3,
  currentStageName = 'Anamnese & Roda dos 9 Eixos',
  savedCards = [],
  onCardGenerated
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [generating, setGenerating] = useState<boolean>(false);
  const [sharing, setSharing] = useState<boolean>(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const isLight = document.documentElement.classList.contains('light-theme');
  const activeCard: ShareCardSnapshot | null = savedCards[selectedIndex] || savedCards[0] || null;

  const handleGenerateNew = async () => {
    setGenerating(true);
    try {
      const payload = {
        userId: user.id,
        stageNumber: currentStageNumber,
        stageName: currentStageName,
        streakDays: 14,
        adherencePct: 92,
        corpo: { baseline: 5, current: 8 },
        mente: { baseline: 6, current: 9 },
        espirito: { baseline: 7, current: 9 },
        userWinsSummary: 'Consistência de sono, águas matinais e reprocessamento em 3P.'
      };

      const res = await fetch('/api/ai/generate-share-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const aiData = await res.json();

      const newSnap: ShareCardSnapshot = {
        id: `${user.id}_stage_${currentStageNumber}_${Date.now()}`,
        user_id: user.id,
        stage_number: currentStageNumber,
        stage_name: currentStageName,
        patente: 'Guardião',
        nivel: 4,
        victory_text: aiData.victory_text || 'Catorze dias de disciplina inegociável alinharam minha rota e blindaram minha mente.',
        next_challenge_text: aiData.next_challenge_text || 'O topo exige sacrifício; encaro o novo platô com alicerces de ferro.',
        verse_text: aiData.verse_text || 'Esforça-te, e tem bom ânimo; não temas, nem te espantes.',
        verse_ref: aiData.verse_ref || 'Josué 1:9',
        corpo: { baseline: 5, current: 8 },
        mente: { baseline: 6, current: 9 },
        espirito: { baseline: 7, current: 9 },
        streak_days: 14,
        adherence_pct: 92,
        created_at: new Date().toISOString()
      };

      await saveDocument('journey_cards', newSnap.id, newSnap);
      if (onCardGenerated) onCardGenerated(newSnap);
    } catch (err) {
      console.error('Error generating share card:', err);
      alert('Erro ao gerar novo card com IA. Tente novamente.');
    } finally {
      setGenerating(false);
    }
  };

  const handleShareStories = async () => {
    if (!cardRef.current) return;
    setSharing(true);
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'glorio-evolution-stories.png', { type: 'image/png' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Ascensão & Evolução · GLORIO',
          text: 'Evolução no Método Glório: Rumo ao Autogoverno.',
          files: [file]
        });
      } else {
        const link = document.createElement('a');
        link.download = 'glorio-evolution-stories.png';
        link.href = dataUrl;
        link.click();
      }
    } catch (err) {
      console.error('Error sharing image:', err);
      alert('Não foi possível gerar a imagem para Stories. Tente novamente.');
    } finally {
      setSharing(false);
    }
  };

  const cCard = activeCard || {
    patente: 'Guardião',
    nivel: 4,
    stage_number: currentStageNumber,
    stage_name: currentStageName,
    victory_text: 'Catorze dias de disciplina inegociável alinharam minha rota e blindaram minha mente.',
    next_challenge_text: 'O topo exige sacrifício; encaro o novo platô com alicerces de ferro.',
    verse_text: 'Esforça-te, e tem bom ânimo; não temas, nem te espantes.',
    verse_ref: 'Josué 1:9',
    corpo: { baseline: 5, current: 8 },
    mente: { baseline: 6, current: 9 },
    espirito: { baseline: 7, current: 9 },
    streak_days: 14,
    adherence_pct: 92
  };

  return (
    <div className="space-y-4">
      {/* Instagram Stories Card Container */}
      <div className="flex justify-center overflow-x-auto py-2">
        <div 
          ref={cardRef}
          className={`w-[360px] h-[640px] shrink-0 pt-24 pb-16 px-8 flex flex-col justify-between relative overflow-hidden font-['Inter'] selection:bg-transparent ${
            isLight 
              ? 'bg-[#FAF9F6] text-[#0D1117] border border-[#8C6A3B]/30' 
              : 'bg-[#0D0E12] text-[#F4F4F0] border border-[#232731]'
          }`}
          style={{ boxSizing: 'border-box' }}
        >
          {/* 1. Main Quotation */}
          <div className="text-center space-y-2">
            <p className={`font-serif text-[16px] leading-relaxed italic px-1 ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
              “{cCard.victory_text}”
            </p>
          </div>

          {/* 2. Rank Badge */}
          <div className="flex justify-center my-1">
            <div className={`whitespace-nowrap inline-flex items-center px-5 py-1.5 rounded-full border text-[9px] font-['Montserrat'] font-bold tracking-widest uppercase ${
              isLight ? 'border-[#8C6A3B] bg-[#FAF9F6] text-[#0D1117]' : 'border-[#CDAE83] bg-[#0D0E12] text-[#CDAE83]'
            }`}>
              {cCard.patente.toUpperCase()} • NÍVEL {cCard.nivel}
            </div>
          </div>

          {/* 3. Card - Evolution of Autogoverno */}
          <div className={`rounded-2xl p-3 space-y-2.5 shadow-lg ${
            isLight ? 'bg-[#FFFFFF] border border-[#8C6A3B] text-[#0D1117]' : 'border border-[#CDAE83]/40 bg-[#0D0E12] text-[#F4F4F0]'
          }`}>
            <div className={`text-[9px] font-['Montserrat'] font-bold uppercase tracking-widest text-center pb-0.5 border-b ${
              isLight ? 'text-[#8C6A3B] border-[#8C6A3B]/20' : 'text-[#CDAE83] border-[#CDAE83]/20'
            }`}>
              EVOLUÇÃO DO AUTOGOVERNO
            </div>

            <div className="space-y-2">
              {[
                { label: 'CORPO', base: cCard.corpo.baseline, curr: cCard.corpo.current },
                { label: 'MENTE', base: cCard.mente.baseline, curr: cCard.mente.current },
                { label: 'ESPÍRITO', base: cCard.espirito.baseline, curr: cCard.espirito.current },
              ].map((m, idx) => {
                const basePct = Math.round((m.base / 10) * 100);
                const currPct = Math.round((m.curr / 10) * 100);
                const evolPct = Math.max(0, currPct - basePct);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 whitespace-nowrap text-[9px] font-['Montserrat'] font-bold mb-1.5">
                      <span className={isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}>{m.label}</span>
                    </div>
                    <div className={`w-full h-1.5 rounded-full overflow-hidden flex ${isLight ? 'bg-[#ECEAE4]' : 'bg-white/10'}`}>
                      <div className={`h-full ${isLight ? 'bg-[#D2C0A4]' : 'bg-[#CDAE83]/40'}`} style={{ width: `${basePct}%` }} />
                      <div className={`h-full ${isLight ? 'bg-[#9E7842]' : 'bg-[#CDAE83]'}`} style={{ width: `${evolPct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Future Challenge & Scripture */}
          <div className="text-center space-y-1 px-1">
            <p className={`text-[12px] leading-relaxed ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
              “{cCard.next_challenge_text}”
            </p>
            <p className={`text-[10px] font-serif italic ${isLight ? 'text-[#8C6A3B]' : 'text-[#CDAE83]'}`}>
              "{cCard.verse_text}" — {cCard.verse_ref}
            </p>
          </div>

          {/* 5. Direct Question Line */}
          <div className="text-center">
            <p className={`text-[10px] italic font-['Montserrat'] ${isLight ? 'text-[#4B5563]' : 'text-[#94A3B8]'}`}>
              "Curioso? Me pergunta no direct."
            </p>
          </div>

          {/* 6. Footer */}
          <div className="flex items-center justify-center gap-1.5 pt-1 text-[9px] font-['Montserrat'] font-bold tracking-widest">
            <img src={isLight ? '/claro-icon-192x192.png' : '/escuro-icon-192x192.png'} alt="GLORIO" className={`w-4 h-4 object-contain ${isLight ? 'grayscale' : ''}`} />
            <span className={isLight ? 'text-[#7D5E33]' : 'text-[#CDAE83]'}>GLÓRIO</span>
          </div>
        </div>
      </div>

      {/* Controls & Actions outside captured area */}
      <div className="space-y-3 pt-2">
        {savedCards.length > 1 && (
          <div className="flex items-center justify-between text-xs bg-[#14161C] border border-[#232731] rounded-2xl px-4 py-2.5">
            <span className="text-[#94A3B8]">Versão Etapa {cCard.stage_number}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIndex(prev => Math.max(0, prev - 1))}
                disabled={selectedIndex === 0}
                className="p-1.5 rounded-xl bg-[#1C1F26] border border-[#232731] text-[#CDAE83] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-[#CDAE83]">{selectedIndex + 1} / {savedCards.length}</span>
              <button
                type="button"
                onClick={() => setSelectedIndex(prev => Math.min(savedCards.length - 1, prev + 1))}
                disabled={selectedIndex === savedCards.length - 1}
                className="p-1.5 rounded-xl bg-[#1C1F26] border border-[#232731] text-[#CDAE83] disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleGenerateNew}
            disabled={generating}
            title="Gerar nova versão (IA)"
            aria-label="Gerar nova versão (IA)"
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer disabled:opacity-50 ${
              isLight 
                ? 'border-[#8C6A3B]/50 text-[#8C6A3B] hover:bg-[#8C6A3B]/15 bg-transparent' 
                : 'border-[#CDAE83]/40 text-[#CDAE83] hover:bg-[#CDAE83]/15 bg-transparent'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleShareStories}
            disabled={sharing}
            title="Compartilhar Stories"
            aria-label="Compartilhar Stories"
            className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer disabled:opacity-50 ${
              isLight 
                ? 'border-[#8C6A3B]/50 text-[#8C6A3B] hover:bg-[#8C6A3B]/15 bg-transparent' 
                : 'border-[#CDAE83]/40 text-[#CDAE83] hover:bg-[#CDAE83]/15 bg-transparent'
            }`}
          >
            <Share2 className={`w-4 h-4 ${sharing ? 'animate-pulse' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
