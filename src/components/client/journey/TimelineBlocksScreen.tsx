/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, X, CheckCircle2, ArrowRight, Shield, Sparkles, Clock, Play, RotateCcw, Share2, Download, Volume2, VolumeX } from 'lucide-react';
import { speakPhase, stopNarration, setMuted } from '../../../lib/breathNarration';
import { screenReader } from '../../../lib/screenReaderTts';
import { toPng } from 'html-to-image';
import { UserProfile } from '../../../types/glorio';
import { saveDocument, queryDocuments, getDocument } from '../../../lib/repository';
import { where } from 'firebase/firestore';
import { getGuideVideos } from '../../../lib/globalSettings';
import { logErrorEvent, logAuditEvent } from '../../../lib/logger';

interface TimelineBlocksScreenProps {
  user: UserProfile;
  onBack: () => void;
}

interface RangeReprocData {
  sensacoes_fisicas: string;
  necessidades_basicas: string;
  medos: string;
  culpas: string;
  novas_lembrancas: string;
  memorias_positivas: string;
}

interface ReprocRound {
  round: number;
  sensacoes_fisicas: string;
  necessidades_basicas: string;
  medos: string;
  culpas: string;
  novas_lembrancas: string;
  memorias_positivas: string;
  eid_score: number;
  created_at: string;
}

interface RangeReprocDoc {
  id?: string;
  user_id: string;
  range_index: number;
  range_label: string;
  rounds: ReprocRound[];
  ai_conclusion?: string;
  final_notes?: string;
  status: 'in_progress' | 'completed';
  completed_at?: string;
}

const calculateCurrentAge = (birthDate?: string): number => {
  if (!birthDate) return 35;
  try {
    let birth: Date;
    if (birthDate.includes('/')) {
      const parts = birthDate.split('/');
      if (parts.length === 3) {
        birth = new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
      } else {
        return 35;
      }
    } else {
      birth = new Date(birthDate);
    }
    if (isNaN(birth.getTime())) return 35;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age > 0 ? age : 35;
  } catch (e) {
    return 35;
  }
};

const calculateBirthYear = (birthDate?: string, currentAge: number = 35): number => {
  if (!birthDate) return new Date().getFullYear() - currentAge;
  try {
    if (birthDate.includes('/')) {
      const parts = birthDate.split('/');
      if (parts.length === 3) {
        return Number(parts[2]);
      }
    } else if (birthDate.includes('-')) {
      const parts = birthDate.split('-');
      if (parts.length === 3) {
        return Number(parts[0]);
      }
    }
    const d = new Date(birthDate);
    if (!isNaN(d.getFullYear())) {
      return d.getFullYear();
    }
  } catch (e) {}
  return new Date().getFullYear() - currentAge;
};

const SHOW_TEST_SKIP_LINK = false; // Mude para false para ocultar todos os links de teste

export const TimelineBlocksScreen: React.FC<TimelineBlocksScreenProps> = ({ user, onBack }) => {
  const currentAge = calculateCurrentAge(user.birth_date);
  const birthYear = calculateBirthYear(user.birth_date, currentAge);

  const [completedRanges, setCompletedRanges] = useState<number[]>([]);

  useEffect(() => {
    queryDocuments<{ range_index: number; status: string; user_id: string }>(
      'timeline_blocks',
      [where('user_id', '==', user.id)]
    ).then(res => {
      if (res.data) {
        const completed = res.data.filter(d => d.status === 'completed').map(d => d.range_index);
        setCompletedRanges(completed);
      }
    });
  }, [user.id]);
  
  // Cumulative Session Modal State
  const [sessionRanges, setSessionRanges] = useState<{ label: string; start: number; end: number; index: number }[]>([]);
  const [sessionPointer, setSessionPointer] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isPresentSession, setIsPresentSession] = useState<boolean>(false);
  const [targetRange, setTargetRange] = useState<{ label: string; start: number; end: number; index: number } | null>(null);

  // Guided Conduction Funnel State
  const [reprocStep, setReprocStep] = useState<
    -3 | -2 | -1 | 'cycles' | 'transition_breath' | 0 | 1 | 'needs_protocol' | 3 | 4 | 5 | 6
  >(-3);
  const [pendingNeeds, setPendingNeeds] = useState<Record<string, boolean>>({
    dependencias: false,
    medos: false,
    culpas: false,
    seguranca: false,
    conexao: false,
    validacao: false,
    autonomia: false,
    expressao: false,
    limites: false,
    descanso: false,
  });
  const [loopCount, setLoopCount] = useState<number>(1);
  const [rounds, setRounds] = useState<ReprocRound[]>([]);
  const [loadingRounds, setLoadingRounds] = useState<boolean>(false);
  
  // Breathing 4x4 state (-2)
  const [breathCycle, setBreathCycle] = useState<number>(1);
  const [breathPhaseIndex, setBreathPhaseIndex] = useState<number>(0);
  const [breathTimer, setBreathTimer] = useState<number>(4);
  const [breathCompleted, setBreathCompleted] = useState<boolean>(false);
  const [breathStarted, setBreathStarted] = useState<boolean>(false);

  // Cinema Countdown state (0)
  const [cinemaTimer, setCinemaTimer] = useState<number>(60);
  const [cinemaStarted, setCinemaStarted] = useState<boolean>(false);

  // Registro & Zeramento state (1)
  const [rangeData, setRangeData] = useState<RangeReprocData>({
    sensacoes_fisicas: '',
    necessidades_basicas: '',
    medos: '',
    culpas: '',
    novas_lembrancas: '',
    memorias_positivas: '',
  });
  const [eidScore, setEidScore] = useState<number | null>(null);

  // Final Review state (3)
  const [aiConclusion, setAiConclusion] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [finalNotes, setFinalNotes] = useState<string>('');
  const [declarationChecked, setDeclarationChecked] = useState<boolean>(false);

  // Closing Breathing state (4)
  const [closingCycle, setClosingCycle] = useState<number>(1);
  const [closingPhase, setClosingPhase] = useState<'inhale1' | 'inhale2' | 'exhale'>('inhale1');
  const [closingTimer, setClosingTimer] = useState<number>(4);
  const [closingDone, setClosingDone] = useState<boolean>(false);
  const [closingBreathStarted, setClosingBreathStarted] = useState<boolean>(false);

  // Publication Card state (6)
  const [pubCardText, setPubCardText] = useState<string>('');
  const [pubLoading, setPubLoading] = useState<boolean>(false);
  const [sharing, setSharing] = useState<boolean>(false);
  const pubCardRef = useRef<HTMLDivElement>(null);
  const isLight = document.documentElement.classList.contains('light-theme');

  const [isMutedState, setIsMutedState] = useState<boolean>(false);
  const [isAutoMode, setIsAutoMode] = useState<boolean>(false);

  useEffect(() => {
    if (isModalOpen && isAutoMode) {
      if (reprocStep === -3) {
        screenReader.readText('Etapa de preparação. Ajuste sua postura, alinhe a coluna e prepare-se para o reprocessamento.');
      } else if (reprocStep === -2 && breathCompleted) {
        setReprocStep(-1);
      } else if (reprocStep === 0 && cinemaTimer === 0) {
        setReprocStep(1);
      } else if (reprocStep === 4 && closingDone) {
        setReprocStep(5);
      }
    }
  }, [isModalOpen, isAutoMode, reprocStep, breathCompleted, cinemaTimer, closingDone]);

  useEffect(() => {
    if (isModalOpen && reprocStep === -2 && breathStarted && !breathCompleted && !isMutedState) {
      const texts = ['Inspire fundo', 'Segure o ar', 'Solte devagar', 'Segure vazio'];
      speakPhase(texts[breathPhaseIndex], isMutedState);
    }
  }, [isModalOpen, reprocStep, breathStarted, breathCompleted, breathPhaseIndex, isMutedState]);

  useEffect(() => {
    if (isModalOpen && reprocStep === 'transition_breath' && closingBreathStarted && !closingDone && !isMutedState) {
      const texts = {
        inhale1: 'Primeira inalação',
        inhale2: 'Segunda inalação profunda',
        exhale: 'Solte todo o ar devagar'
      };
      speakPhase(texts[closingPhase], isMutedState);
    }
  }, [isModalOpen, reprocStep, closingBreathStarted, closingDone, closingPhase, isMutedState]);

  useEffect(() => {
    if (!isModalOpen) {
      stopNarration();
    }
    return () => {
      stopNarration();
    };
  }, [isModalOpen, reprocStep]);

  const [cinemaVideo, setCinemaVideo] = useState<{ title: string; url: string; mode: string } | null>(null);

  useEffect(() => {
    if (isModalOpen && reprocStep === 0) {
      getGuideVideos().then(videos => {
        const found = videos.find(v => 
          (v.screen && (v.screen.toLowerCase().includes('cinema') || v.screen.toLowerCase().includes('reprocessamento'))) ||
          (v.title && (v.title.toLowerCase().includes('cinema') || v.title.toLowerCase().includes('reprocessamento')))
        ) || videos.find(v => v.url && v.url.trim().length > 0) || null;

        if (found && found.url && found.url.trim().length > 0) {
          setCinemaVideo(found);
        } else {
          setCinemaVideo(null);
          logErrorEvent({
            severity: 'low',
            source: 'frontend',
            module: 'timeline_cinema',
            message: 'Vídeo da Sala de Cinema vazio ou URL não encontrada'
          });
        }
      }).catch(err => {
        setCinemaVideo(null);
        logErrorEvent({
          severity: 'medium',
          source: 'frontend',
          module: 'timeline_cinema',
          message: err instanceof Error ? err.message : String(err)
        });
      });
    }
  }, [isModalOpen, reprocStep]);

  // Reset cinema timer/state on step 0 or initialize EID on step 1
  useEffect(() => {
    if (isModalOpen && reprocStep === 0) {
      setCinemaTimer(60);
      setCinemaStarted(false);
    }
    if (isModalOpen && reprocStep === 1 && eidScore === null && rounds.length > 0) {
      const lastRound = rounds[rounds.length - 1];
      if (lastRound && typeof lastRound.eid_score === 'number') {
        setEidScore(lastRound.eid_score);
      }
    }
  }, [isModalOpen, reprocStep, rounds]);

  // Breathing 4x4 timer effect when step is -2
  useEffect(() => {
    if (isModalOpen && reprocStep === -2 && breathStarted && !breathCompleted) {
      const interval = setInterval(() => {
        setBreathTimer(prev => {
          if (prev <= 1) {
            if (breathPhaseIndex < 3) {
              setBreathPhaseIndex(idx => idx + 1);
              return 4;
            } else {
              if (breathCycle < 4) {
                setBreathCycle(c => c + 1);
                setBreathPhaseIndex(0);
                return 4;
              } else {
                setBreathCompleted(true);
                return 1;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isModalOpen, reprocStep, breathStarted, breathPhaseIndex, breathCycle, breathCompleted]);

  // Cinema countdown effect when step is 0
  useEffect(() => {
    let interval: any;
    if (isModalOpen && reprocStep === 0 && cinemaStarted && cinemaTimer > 0) {
      interval = setInterval(() => {
        setCinemaTimer(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isModalOpen, reprocStep, cinemaStarted, cinemaTimer]);

  // Closing breathing timer effect when step is 4
  useEffect(() => {
    let interval: any;
    if (isModalOpen && reprocStep === 4 && closingBreathStarted && !closingDone) {
      interval = setInterval(() => {
        setClosingTimer(prev => {
          if (prev <= 1) {
            if (closingPhase === 'inhale1') {
              setClosingPhase('inhale2');
              return 4;
            } else if (closingPhase === 'inhale2') {
              setClosingPhase('exhale');
              return 7;
            } else {
              if (closingCycle < 3) {
                setClosingCycle(c => c + 1);
                setClosingPhase('inhale1');
                return 4;
              } else {
                setClosingDone(true);
                return 0;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isModalOpen, reprocStep, closingBreathStarted, closingPhase, closingCycle, closingDone]);

  // AI Conclusion generator when entering step 3
  useEffect(() => {
    if (isModalOpen && reprocStep === 3 && !aiConclusion && !aiLoading) {
      generateAiConclusion();
    }
  }, [isModalOpen, reprocStep]);

  const generateAiConclusion = async () => {
    setAiLoading(true);
    try {
      let allRoundsText = '';
      for (const r of sessionRanges) {
        const docId = `${user.id}_range_${r.index}`;
        try {
          const res = await getDocument<RangeReprocDoc>('timeline_blocks', docId);
          const rangeRounds = (res.data?.rounds && res.data.rounds.length > 0) ? res.data.rounds : (r.index === currentActiveRange?.index ? rounds : []);
          if (rangeRounds.length > 0) {
            const rText = rangeRounds.map(rd => `Faixa ${r.label} - Rodada ${rd.round}: Sensações: ${rd.sensacoes_fisicas}, Necessidades: ${rd.necessidades_basicas}, Medos: ${rd.medos}, Culpas: ${rd.culpas}, Novas lembranças: ${rd.novas_lembrancas}, Memórias positivas: ${rd.memorias_positivas}, Incômodo (EID): ${rd.eid_score}/10`).join('\n');
            allRoundsText += `\n${rText}`;
          }
        } catch (err) {}
      }
      if (!allRoundsText.trim()) {
        allRoundsText = rounds.map(r => `Faixa ${currentActiveRange?.label} - Rodada ${r.round}: Sensações: ${r.sensacoes_fisicas}, Necessidades: ${r.necessidades_basicas}, Medos: ${r.medos}, Culpas: ${r.culpas}, Novas lembranças: ${r.novas_lembrancas}, Memórias positivas: ${r.memorias_positivas}, Incômodo (EID): ${r.eid_score}/10`).join('\n');
      }

      const systemPrompt = `Você é o Mentor IA do método GLORIO de reprocessamento emocional. O aluno concluiu o reprocessamento da sessão com histórico consolidado de faixas etárias (${sessionRanges.length} faixa(s)):\n${allRoundsText}\nForneça uma análise encorajadora de até 300 palavras em português do Brasil, fazendo o aluno se sentir bem com o avanço, validando a superação e estimulando a continuidade e temperança.`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: systemPrompt, history: [] })
      });
      const data = await res.json();
      setAiConclusion(data.reply || 'Parabéns pela dedicação e conclusão desta sessão. O reprocessamento trouxe clareza e libertação para sua história.');
    } catch (e) {
      setAiConclusion('Parabéns pela dedicação e conclusão desta sessão. Continue firme no caminho do autogoverno e da paz.');
    } finally {
      setAiLoading(false);
    }
  };

  // Publication card generator when entering step 6
  useEffect(() => {
    if (isModalOpen && reprocStep === 6 && !pubCardText && !pubLoading) {
      generatePubCard();
    }
  }, [isModalOpen, reprocStep]);

  const generatePubCard = async () => {
    setPubLoading(true);
    try {
      const lastRound = rounds[rounds.length - 1];
      const systemPrompt = `Gere um texto curto, inspirador e estritamente privado/seguro para compartilhamento (máximo 4 linhas) sobre a superação e vitória na faixa etária ${currentActiveRange?.label}. Destaque a memória positiva recuperada: "${lastRound?.memorias_positivas || 'Paz e refúgio'}". NENHUMA menção a carências, medos, culpas, crises ou detalhes sensíveis deve constar; apenas a vitória, a paz e o autogoverno.`;
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: systemPrompt, history: [] })
      });
      const data = await res.json();
      setPubCardText(data.reply || `Superação e reprocessamento concluído com sucesso na faixa ${currentActiveRange?.label}. Memória positiva consolidada!`);
    } catch (e) {
      setPubCardText(`Vitória e reprocessamento concluído na faixa ${currentActiveRange?.label}.`);
    } finally {
      setPubLoading(false);
    }
  };

  const rawBaseRanges = [
    { label: '0–3 anos', start: 0, end: 3, index: 0 },
    { label: '4–6 anos', start: 4, end: 6, index: 1 },
    { label: '7–10 anos', start: 7, end: 10, index: 2 },
    { label: '11–14 anos', start: 11, end: 14, index: 3 },
    { label: '15–18 anos', start: 15, end: 18, index: 4 },
    { label: '19–25 anos', start: 19, end: 25, index: 5 },
    { label: '26–35 anos', start: 26, end: 35, index: 6 },
    { label: '36–50 anos', start: 36, end: 50, index: 7 },
    { label: '51–65 anos', start: 51, end: 65, index: 8 },
    { label: '65+ anos', start: 66, end: 99, index: 9 },
  ];

  const pastRanges = rawBaseRanges
    .filter(r => r.start < currentAge)
    .map(r => {
      if (r.end >= currentAge) {
        const newEnd = currentAge - 1;
        return {
          ...r,
          end: newEnd,
          label: r.start === newEnd ? `${r.start} anos` : `${r.start}–${newEnd} anos`
        };
      }
      return r;
    });

  const futureRanges = rawBaseRanges
    .filter(r => r.end > currentAge)
    .map(r => {
      if (r.start <= currentAge) {
        const newStart = currentAge + 1;
        if (newStart > r.end) return null;
        return {
          ...r,
          start: newStart,
          label: newStart === r.end ? `${newStart} anos` : `${newStart}–${r.end} anos`
        };
      }
      return r;
    })
    .filter(Boolean) as typeof rawBaseRanges;

  const allPastCompleted = pastRanges.every(r => completedRanges.includes(r.index));
  const presentCompleted = completedRanges.includes(999);

  const firstUncompletedIndex = pastRanges.find(r => !completedRanges.includes(r.index))?.index ?? pastRanges[pastRanges.length - 1]?.index ?? 0;

  const handleStartPastSession = () => {
    const uncompleted = pastRanges.find(r => !completedRanges.includes(r.index));
    if (!uncompleted) return;
    const activeList = pastRanges.filter(r => r.index <= uncompleted.index);
    setTargetRange(uncompleted);
    setSessionRanges(activeList);
    setSessionPointer(0);
    setIsPresentSession(false);
    openModalForRange(activeList[0], false, -3);
  };

  const handleStartPresentSession = () => {
    if (!allPastCompleted) {
      alert('O Momento Presente está bloqueado até que todo o Passado seja concluído.');
      return;
    }
    const presentRange = { label: `${currentAge} anos (Presente)`, start: currentAge, end: currentAge, index: 999 };
    setTargetRange(null);
    setSessionRanges([presentRange]);
    setSessionPointer(0);
    setIsPresentSession(true);
    openModalForRange(presentRange, true, -3);
  };

  const openModalForRange = async (range: { label: string; start: number; end: number; index: number }, isPresent: boolean, initialStep: -3 | 0 | 'cycles' = -3) => {
    setIsPresentSession(isPresent);
    setIsModalOpen(true);
    setReprocStep(initialStep);
    setLoadingRounds(true);
    setBreathCycle(1);
    setBreathPhaseIndex(0);
    setBreathTimer(4);
    setBreathCompleted(false);
    setBreathStarted(false);
    setCinemaTimer(60);
    setCinemaStarted(false);
    setAiConclusion('');
    setFinalNotes('');
    setDeclarationChecked(false);
    setPubCardText('');
    setClosingCycle(1);
    setClosingPhase('inhale1');
    setClosingTimer(4);
    setClosingDone(false);
    setClosingBreathStarted(false);

    const docId = `${user.id}_range_${range.index}`;
    try {
      const res = await getDocument<RangeReprocDoc>('timeline_blocks', docId);
      if (res.data?.rounds && Array.isArray(res.data.rounds) && res.data.rounds.length > 0) {
        const loadedRounds = res.data.rounds.sort((a, b) => a.round - b.round);
        setRounds(loadedRounds);
        setLoopCount(loadedRounds.length + 1);
        const lastRound = loadedRounds[loadedRounds.length - 1];
        if (lastRound && typeof lastRound.eid_score === 'number') {
          setEidScore(lastRound.eid_score);
        } else {
          setEidScore(null);
        }
        if (res.data.final_notes) setFinalNotes(res.data.final_notes);
        if (res.data.ai_conclusion) setAiConclusion(res.data.ai_conclusion);
      } else {
        setRounds([]);
        setLoopCount(1);
        setEidScore(null);
      }
    } catch (err) {
      setRounds([]);
      setLoopCount(1);
      setEidScore(null);
    }
    setLoadingRounds(false);

    setRangeData({
      sensacoes_fisicas: '',
      necessidades_basicas: '',
      medos: '',
      culpas: '',
      novas_lembrancas: '',
      memorias_positivas: '',
    });
  };

  const currentActiveRange = sessionRanges[sessionPointer];
  const isRecheck = Boolean(
    currentActiveRange &&
    targetRange &&
    currentActiveRange.index < targetRange.index &&
    completedRanges.includes(currentActiveRange.index)
  );

  const handleSaveAndAdvance = async () => {
    const currentRange = sessionRanges[sessionPointer];
    if (!currentRange) return;

    const newRound: ReprocRound = {
      round: loopCount,
      ...rangeData,
      eid_score: eidScore !== null ? eidScore : 0,
      created_at: new Date().toISOString()
    };

    const updatedRounds = [...rounds, newRound];
    setRounds(updatedRounds);

    const isZero = (eidScore === 0);
    const docId = `${user.id}_range_${currentRange.index}`;
    
    await saveDocument('timeline_blocks', docId, {
      id: docId,
      user_id: user.id,
      range_index: currentRange.index,
      range_label: currentRange.label,
      rounds: updatedRounds,
      ai_conclusion: aiConclusion,
      final_notes: finalNotes,
      status: isZero ? 'completed' : 'in_progress',
      completed_at: isZero ? new Date().toISOString() : undefined,
      updated_at: new Date().toISOString()
    });

    if (isZero) {
      if (!completedRanges.includes(currentRange.index)) {
        setCompletedRanges(prev => [...prev, currentRange.index]);
      }

      if (sessionPointer < sessionRanges.length - 1) {
        const nextPtr = sessionPointer + 1;
        setSessionPointer(nextPtr);
        const nextRange = sessionRanges[nextPtr];
        const nextDocId = `${user.id}_range_${nextRange.index}`;
        try {
          const res = await getDocument<RangeReprocDoc>('timeline_blocks', nextDocId);
          if (res.data?.rounds && Array.isArray(res.data.rounds) && res.data.rounds.length > 0) {
            const loadedRounds = res.data.rounds.sort((a, b) => a.round - b.round);
            setRounds(loadedRounds);
            setLoopCount(loadedRounds.length + 1);
            const lastRound = loadedRounds[loadedRounds.length - 1];
            setEidScore(lastRound.eid_score ?? null);
          } else {
            setRounds([]);
            setLoopCount(1);
            setEidScore(null);
          }
        } catch (e) {
          setRounds([]);
          setLoopCount(1);
          setEidScore(null);
        }
        setRangeData({
          sensacoes_fisicas: '',
          necessidades_basicas: '',
          medos: '',
          culpas: '',
          novas_lembrancas: '',
          memorias_positivas: '',
        });
        setReprocStep('cycles');
      } else {
        setReprocStep(3); // REVISÃO FINAL
      }
    } else {
      setLoopCount(prev => prev + 1);
      setRangeData({
        sensacoes_fisicas: '',
        necessidades_basicas: '',
        medos: '',
        culpas: '',
        novas_lembrancas: '',
        memorias_positivas: '',
      });
      setReprocStep(0);
    }
  };

  const handleCompleteFinalReview = async () => {
    const currentRange = sessionRanges[sessionPointer];
    if (!currentRange) return;

    const docId = `${user.id}_range_${currentRange.index}`;
    await saveDocument('timeline_blocks', docId, {
      id: docId,
      user_id: user.id,
      range_index: currentRange.index,
      range_label: currentRange.label,
      rounds,
      ai_conclusion: aiConclusion,
      final_notes: finalNotes,
      status: 'completed',
      completed_at: new Date().toISOString()
    });

    if (!completedRanges.includes(currentRange.index)) {
      setCompletedRanges(prev => [...prev, currentRange.index]);
    }

    setClosingCycle(1);
    setClosingPhase('inhale1');
    setClosingTimer(4);
    setClosingDone(false);
    setClosingBreathStarted(false);
    setReprocStep(4);
  };

  return (
    <div className="fixed inset-0 z-50 w-screen h-dvh bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] overflow-y-auto pb-28">
      {/* Unified Fixed Header */}
      <div className="sticky top-0 z-50 bg-[#14161C] border-b border-[#2A2E39] px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-bold font-['Montserrat'] uppercase tracking-widest text-[#CDAE83]">
          ETAPA 4 · LINHA DO TEMPO
        </span>
        <button
          type="button"
          onClick={() => {
            stopNarration();
            screenReader.stopScreenReader();
            onBack();
          }}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#F8FAFC] hover:opacity-80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
        >
          <span>Fechar</span>
          <span className="text-[#CDAE83] font-bold text-sm">×</span>
        </button>
      </div>

      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">

        {/* 1. SEÇÃO: PASSADO */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#CDAE83]" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
                Passado (Histórico até {currentAge - 1} anos)
              </h2>
            </div>
            {!allPastCompleted && (
              <button
                type="button"
                onClick={handleStartPastSession}
                className="py-2 px-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[11px] uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pastRanges.map((r) => {
              const isCompleted = completedRanges.includes(r.index);
              const isCurrentAvailable = r.index === firstUncompletedIndex;

              return (
                <div
                  key={r.index}
                  onClick={() => {
                    setTargetRange(r);
                    setSessionRanges([r]);
                    setSessionPointer(0);
                    openModalForRange(r, false, -3);
                  }}
                  className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-3xl p-4 flex items-center justify-between shadow-lg cursor-pointer hover:border-[#CDAE83]/60 transition-all"
                >
                  <div>
                    <span className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117] block mb-1">
                      {r.label}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold inline-block ${
                      isCompleted 
                        ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]'
                        : isCurrentAvailable
                        ? 'bg-[#CDAE83]/20 border border-[#CDAE83]/40 text-[#CDAE83]'
                        : 'bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                    }`}>
                      {isCompleted ? 'Concluído & Reprocessado' : isCurrentAvailable ? 'Disponível — Faixa Atual' : 'Bloqueado'}
                    </span>
                  </div>
                  {isCompleted ? (
                    <div className="p-2 bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-xl text-[#CDAE83]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : isCurrentAvailable ? (
                    <div className="p-2 bg-[#CDAE83]/20 border border-[#CDAE83]/40 rounded-xl text-[#CDAE83]">
                      <Clock className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="p-2 bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 rounded-xl text-[#94A3B8] light:text-slate-600">
                      <X className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. SEÇÃO: PRESENTE */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 px-1">
            <Shield className="w-4 h-4 text-[#CDAE83]" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
              Presente (Momento Atual)
            </h2>
          </div>
          <div 
            onClick={() => {
              if (!allPastCompleted) {
                alert('O Momento Presente está bloqueado até que todo o Passado seja concluído.');
                return;
              }
              const presentRange = { label: `${currentAge} anos (Presente)`, start: currentAge, end: currentAge, index: 999 };
              setTargetRange(null);
              setSessionRanges([presentRange]);
              setSessionPointer(0);
              openModalForRange(presentRange, true, -3);
            }}
            className={`bg-[#14161C] light:bg-white border rounded-3xl p-5 flex items-center justify-between shadow-xl transition-all cursor-pointer ${
              !allPastCompleted ? 'border-[#232731] light:border-slate-300 opacity-50 pointer-events-none' : 'border-[#CDAE83]/60 hover:border-[#CDAE83]'
            }`}
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#CDAE83] block mb-0.5">Idade Atual Calculada</span>
              <span className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117] block mb-1">
                {currentAge} anos · O Momento Presente
              </span>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold inline-block ${
                presentCompleted
                  ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]'
                  : !allPastCompleted
                  ? 'bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                  : 'bg-[#CDAE83]/20 border border-[#CDAE83]/40 text-[#CDAE83]'
              }`}>
                {presentCompleted ? 'Concluído & Reprocessado' : !allPastCompleted ? 'Bloqueado (Conclua o Passado)' : 'Disponível (1 Ano)'}
              </span>
            </div>
            {!allPastCompleted ? (
              <div className="p-2 bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 rounded-xl text-[#94A3B8] light:text-slate-600">
                <X className="w-4 h-4" />
              </div>
            ) : presentCompleted ? (
              <div className="p-2 bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-xl text-[#CDAE83]">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleStartPresentSession();
                }}
                className="py-2 px-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[11px] uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar</span>
              </button>
            )}
          </div>
        </div>

        {/* 3. SEÇÃO: FUTURO */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#CDAE83]" />
              <h2 className="text-xs font-bold uppercase tracking-widest text-[#CDAE83]">
                Futuro (Projeção & Metas A a M)
              </h2>
            </div>
            {allPastCompleted && presentCompleted && (
              <button
                type="button"
                onClick={() => {
                  const nextFuture = futureRanges.find((r, idx) => !completedRanges.includes(1000 + idx)) || futureRanges[0];
                  if (nextFuture) {
                    const idx = futureRanges.indexOf(nextFuture);
                    const futureIndex = 1000 + idx;
                    setTargetRange(null);
                    setSessionRanges([{ ...nextFuture, index: futureIndex }]);
                    setSessionPointer(0);
                    openModalForRange({ ...nextFuture, index: futureIndex }, false, -3);
                  }
                }}
                className="py-2 px-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[11px] uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Iniciar</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {futureRanges.length === 0 ? (
              <div className="p-4 bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl text-xs text-[#94A3B8] light:text-slate-600 col-span-2">
                As faixas etárias futuras serão desbloqueadas conforme sua jornada avança.
              </div>
            ) : (
              futureRanges.map((r, idx) => {
                const isFutureLocked = !(allPastCompleted && presentCompleted);
                const futureIndex = 1000 + idx;
                const isFutureCompleted = completedRanges.includes(futureIndex);

                return (
                  <div
                    key={r.index}
                    onClick={() => {
                      if (!isFutureLocked) {
                        setTargetRange(null);
                        setSessionRanges([{ ...r, index: futureIndex }]);
                        setSessionPointer(0);
                        openModalForRange({ ...r, index: futureIndex }, false, -3);
                      }
                    }}
                    className={`bg-[#14161C] light:bg-white border rounded-3xl p-4 flex items-center justify-between transition-all ${
                      isFutureLocked
                        ? 'border-[#232731] light:border-slate-300 opacity-50 cursor-not-allowed'
                        : 'border-[#232731] light:border-slate-300 hover:border-[#CDAE83]/60 cursor-pointer shadow-lg'
                    }`}
                  >
                    <div>
                      <span className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117] block mb-1">
                        {r.label}
                      </span>
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold inline-block ${
                        isFutureLocked
                          ? 'bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                          : isFutureCompleted
                          ? 'bg-[#CDAE83]/15 border border-[#CDAE83]/40 text-[#CDAE83]'
                          : 'bg-[#CDAE83]/20 border border-[#CDAE83]/40 text-[#CDAE83]'
                      }`}>
                        {isFutureLocked ? 'Bloqueado (Conclua o Presente)' : isFutureCompleted ? 'Concluído & Reprocessado' : 'Projeção Futura'}
                      </span>
                    </div>
                    {isFutureLocked ? (
                      <div className="p-2 bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 rounded-xl text-[#94A3B8] light:text-slate-600">
                        <X className="w-4 h-4" />
                      </div>
                    ) : isFutureCompleted ? (
                      <div className="p-2 bg-[#CDAE83]/15 border border-[#CDAE83]/40 rounded-xl text-[#CDAE83]">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    ) : (
                      <ArrowRight className="w-4 h-4 text-[#CDAE83]" />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

      {/* Guided Reprocessing Modal */}
      {isModalOpen && currentActiveRange && (
        <>
          {/* Funnel Steps: Preparation (-3, -2, -1), Cycles ('cycles'), Transition Breath ('transition_breath'), Review Intro ('review_intro'), Cinema (0) */}
          {( (typeof reprocStep === 'number' && reprocStep <= 0) || reprocStep === 'cycles' || reprocStep === 'transition_breath' ) && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#232731] light:border-slate-300 max-w-md mx-auto w-full shrink-0 pt-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs uppercase font-bold text-[#CDAE83] tracking-widest">
                    REPROCESSAMENTO
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const nextVal = !isAutoMode;
                      setIsAutoMode(nextVal);
                      if (nextVal) {
                        logAuditEvent({
                          actorUid: user.id,
                          actorRole: user.roles?.[0] || 'client',
                          module: 'timeline_auto_mode',
                          action: 'enable_auto_mode',
                          details: 'Automatic reprocessing mode activated',
                          result: 'success'
                        });
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 ${
                      isAutoMode ? 'bg-[#CDAE83] border-[#CDAE83] text-[#0D0E12]' : 'bg-[#1C1F26] border-[#232731] text-[#CDAE83]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{isAutoMode ? 'Auto' : 'Manual'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Center content */}
              <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center justify-center space-y-6 text-center py-4">
                
                {/* STEP -3: POSTURA */}
                {reprocStep === -3 && (
                  <div className="space-y-6 flex flex-col items-center w-full">
                    <div className="border border-[#CDAE83]/25 bg-[#CDAE83]/5 rounded-full p-8 w-48 h-48 flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#CDAE83"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-24 h-24"
                      >
                        <path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3" />
                        <path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z" />
                        <path d="M5 18v2" />
                        <path d="M19 18v2" />
                      </svg>
                    </div>
                    <div className="space-y-2 max-w-sm">
                      <h3 className="text-sm font-bold font-['Montserrat'] tracking-widest uppercase text-[#CDAE83]">
                        POSTURA INICIAL
                      </h3>
                      <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed">
                        Sente-se confortavelmente, com a coluna ereta, pés apoiados no chão, mãos sobre as coxas e palmas das mãos viradas para cima. Feche os olhos suavemente e desligue-se de qualquer distração externa.
                      </p>
                    </div>
                  </div>
                )}

                {/* STEP -2: RESPIRAÇÃO 4x4 */}
                {reprocStep === -2 && (
                  <div className="space-y-4 py-2 w-full text-center">
                    <div className="flex items-center justify-between px-1">
                      <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">Respiração Quadrada (4x4)</h4>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !isMutedState;
                          setIsMutedState(next);
                          setMuted(next);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 text-[#CDAE83] flex items-center gap-1 text-[10px] font-semibold cursor-pointer"
                      >
                        {isMutedState ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isMutedState ? "Silenciado" : "Narração Ativa"}</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#94A3B8] light:text-slate-600">
                      Acompanhe o ritmo para desacelerar o sistema nervoso (4 ciclos):
                    </p>
                    
                    <div className="flex flex-col items-center justify-center w-full py-4 relative overflow-hidden space-y-5">
                      <div className="absolute w-64 h-64 rounded-full border border-[#CDAE83]/20 animate-ping opacity-25 pointer-events-none" />
                      
                      <div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#CDAE83]/20 to-transparent border-2 border-[#CDAE83] flex flex-col items-center justify-center text-center p-6 relative z-10 text-[#F8FAFC] light:text-[#0D1117] shadow-xl">
                        <span className="text-3xl font-bold font-['Montserrat'] text-[#CDAE83] mb-1 tabular-nums">
                          {breathStarted ? `${breathTimer}s` : '4s'}
                        </span>
                        <h2 className="text-xs font-bold font-['Montserrat'] mb-0.5 tabular-nums">
                          {breathStarted ? (
                            <>
                              {breathPhaseIndex === 0 && 'Inspire (4s)'}
                              {breathPhaseIndex === 1 && 'Segure (4s)'}
                              {breathPhaseIndex === 2 && 'Solte (4s)'}
                              {breathPhaseIndex === 3 && 'Segure (4s)'}
                            </>
                          ) : (
                            'Pronto para iniciar'
                          )}
                        </h2>
                        <p className="text-[10px] text-[#94A3B8] light:text-slate-600 tabular-nums">
                          {breathStarted ? `Ciclo ${breathCycle} de 4` : 'Respire fundo'}
                        </p>
                      </div>

                      {!breathStarted ? (
                        <button
                          type="button"
                          onClick={() => setBreathStarted(true)}
                          className="px-8 py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg hover:bg-[#D8BC94] cursor-pointer transition-all"
                        >
                          Iniciar
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          {['Inspire', 'Segure', 'Solte', 'Segure'].map((name, idx) => {
                            const isActive = breathPhaseIndex === idx;
                            return (
                              <div key={idx} className={`px-3 py-1 rounded-xl text-[10px] font-bold border transition-all ${
                                isActive ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]' : 'bg-[#1C1F26] light:bg-white border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                              }`}>
                                {name}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP -1: ORAÇÃO */}
                {reprocStep === -1 && (
                  <div className="space-y-4 py-2 w-full flex flex-col items-center">
                    <div className="border border-[#CDAE83]/25 bg-[#CDAE83]/5 rounded-full p-6 w-36 h-36 flex items-center justify-center mx-auto mb-2 shadow-inner">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#CDAE83"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-20 h-20"
                      >
                        <path d="M17.5 13H6.5a3.5 3.5 0 0 1-.4-6.98 5 5 0 0 1 9.6-1.02A3.5 3.5 0 0 1 17.5 13Z" />
                        <path d="m9 15-2 5" />
                        <path d="M12 15v6" />
                        <path d="m15 15 2 5" />
                      </svg>
                    </div>
                    <div className="space-y-2 w-full text-center">
                      <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">Oração & Proteção</h4>
                      <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed italic bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 p-5 rounded-2xl shadow text-center">
                        "Senhor Deus Todo-Poderoso, criador do universo, peço Tua proteção sobre este reprocessamento. Que o Teu Espírito Santo ilumine minha mente e que Jesus conduza cada lembrança para o seu caminho, verdade e vida. Livra-me de todo mal e sela este momento com a Tua paz."
                      </p>
                    </div>
                  </div>
                )}

                {/* 'cycles': CICLOS DE PROCESSAMENTO */}
                {reprocStep === 'cycles' && (
                  <div className="space-y-4 py-2 w-full flex flex-col items-center text-left">
                    <div className="text-center space-y-1 w-full">
                      <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">CICLOS DE PROCESSAMENTO</h4>
                      <p className="text-xs text-[#94A3B8] light:text-slate-600">
                        Progresso da sessão até {targetRange?.label || currentActiveRange.label}
                      </p>
                    </div>
                    <div className="space-y-2 w-full my-2">
                      {sessionRanges.map((r, idx) => {
                        const isDone = idx < sessionPointer;
                        const isCurrent = idx === sessionPointer;
                        return (
                          <div key={r.index} className={`p-3 rounded-2xl border flex items-center justify-between ${
                            isCurrent 
                              ? 'bg-[#CDAE83]/15 border-[#CDAE83] text-[#F8FAFC] light:text-[#0D1117]'
                              : isDone
                              ? 'bg-[#14161C] light:bg-white border-[#CDAE83]/40 text-[#CDAE83]'
                              : 'bg-[#1C1F26] light:bg-slate-100 border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600 opacity-50'
                          }`}>
                            <div className="flex items-center gap-2">
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-[#CDAE83]" />
                              ) : isCurrent ? (
                                <div className="w-2 h-2 rounded-full bg-[#CDAE83] animate-pulse" />
                              ) : (
                                <div className="w-2 h-2 rounded-full bg-[#94A3B8]" />
                              )}
                              <span className="text-xs font-bold font-['Montserrat']">{r.label}</span>
                            </div>
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                              isDone ? 'bg-[#CDAE83]/20 text-[#CDAE83]' : isCurrent ? 'bg-[#CDAE83] text-[#0D0E12] font-bold' : 'bg-[#1C1F26] text-[#94A3B8]'
                            }`}>
                              {isDone ? 'Concluído' : isCurrent ? 'Próxima' : 'Pendente'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 'transition_breath': SUSPIRO FISIOLÓGICO 3 CICLOS */}
                {reprocStep === 'transition_breath' && (
                  <div className="space-y-4 py-2 w-full text-center">
                    <div className="flex items-center justify-between px-1">
                      <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">Suspiro Fisiológico (3 Ciclos)</h4>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !isMutedState;
                          setIsMutedState(next);
                          setMuted(next);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 text-[#CDAE83] flex items-center gap-1 text-[10px] font-semibold cursor-pointer"
                      >
                        {isMutedState ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isMutedState ? "Silenciado" : "Narração Ativa"}</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#94A3B8] light:text-slate-600">
                      Respire fundo para consolidar a transição entre faixas:
                    </p>
                    
                    <div className="flex flex-col items-center justify-center w-full py-4 relative overflow-hidden space-y-5">
                      <div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#CDAE83]/20 to-transparent border-2 border-[#CDAE83] flex flex-col items-center justify-center text-center p-6 text-[#F8FAFC] light:text-[#0D1117] shadow-xl">
                        <span className="text-3xl font-bold font-['Montserrat'] text-[#CDAE83] mb-1 tabular-nums">
                          {closingBreathStarted ? `${closingTimer}s` : '4s'}
                        </span>
                        <h2 className="text-xs font-bold font-['Montserrat'] mb-0.5">
                          {closingBreathStarted ? (
                            <>
                              {closingPhase === 'inhale1' && '1ª Inalação (4s)'}
                              {closingPhase === 'inhale2' && '2ª Inalação (4s)'}
                              {closingPhase === 'exhale' && 'Exalação (7s)'}
                            </>
                          ) : (
                            'Pronto para iniciar'
                          )}
                        </h2>
                        <p className="text-[10px] text-[#94A3B8] light:text-slate-600">
                          {closingBreathStarted ? `Ciclo ${closingCycle} de 3` : 'Respire fundo'}
                        </p>
                      </div>

                      {!closingBreathStarted ? (
                        <button
                          type="button"
                          onClick={() => setClosingBreathStarted(true)}
                          className="px-8 py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg hover:bg-[#D8BC94] cursor-pointer transition-all"
                        >
                          Iniciar
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 mt-2">
                          {[
                            { key: 'inhale1', label: '1ª Inalação' },
                            { key: 'inhale2', label: '2ª Inalação' },
                            { key: 'exhale', label: 'Exalação (7s)' },
                          ].map(p => {
                            const isActive = closingPhase === p.key;
                            return (
                              <div
                                key={p.key}
                                className={`px-3 py-1 rounded-full border text-[11px] font-semibold transition-all tabular-nums ${
                                  isActive
                                    ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                                    : 'bg-[#14161C] light:bg-white border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                                }`}
                              >
                                {p.label}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* STEP 0: SALA DE CINEMA */}
                {reprocStep === 0 && (
                  <div className="space-y-4 py-2 w-full flex flex-col items-center">
                    <div className="border border-[#CDAE83]/25 bg-[#CDAE83]/5 rounded-full p-6 w-36 h-36 flex items-center justify-center mx-auto mb-2 shadow-inner">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#CDAE83"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-20 h-20"
                      >
                        <rect x="3" y="3" width="18" height="8" rx="1.5" />
                        <circle cx="12" cy="14" r="1.5" />
                        <path d="M8 21v-3a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3" />
                        <path d="M6 21h12" />
                      </svg>
                    </div>

                    <div className="space-y-3 w-full text-center">
                      <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">
                        {rounds.length > 0 || isRecheck ? `SALA DE CINEMA · REVISÃO RÁPIDA` : `SALA DE CINEMA · ${currentActiveRange.label}`}
                      </h4>

                      {rounds.length > 0 || isRecheck ? (
                        <div className="space-y-3 text-left w-full">
                          <div className="text-[11px] font-bold text-[#CDAE83] uppercase tracking-wider text-center mb-1">
                            FAIXA: {currentActiveRange.label}
                          </div>
                          <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed text-center">
                            Esta faixa já foi reprocessada anteriormente. Revise rapidamente os pontos abaixo para verificar se surgiu alguma nova questão negativa ou memória positiva:
                          </p>
                          <div className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-4 space-y-2.5">
                            {(() => {
                              const categories = [
                                { key: 'sensacoes_fisicas' as keyof ReprocRound, label: 'Sensações físicas' },
                                { key: 'necessidades_basicas' as keyof ReprocRound, label: 'Necessidades básicas' },
                                { key: 'medos' as keyof ReprocRound, label: 'Medos' },
                                { key: 'culpas' as keyof ReprocRound, label: 'Culpas' },
                                { key: 'novas_lembrancas' as keyof ReprocRound, label: 'Novas lembranças' },
                                { key: 'memorias_positivas' as keyof ReprocRound, label: 'Memórias positivas' },
                              ];
                              return categories.map(cat => {
                                const values = rounds
                                  .map(r => r[cat.key])
                                  .filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
                                if (values.length === 0) return null;
                                const combined = values.join('; ');
                                return (
                                  <div key={cat.key} className="text-[11px] text-[#94A3B8] light:text-slate-600 flex items-start gap-1.5">
                                    <span className="text-[#CDAE83] font-bold">•</span>
                                    <span><strong className="text-[#F8FAFC] light:text-[#0D1117]">{cat.label}:</strong> {combined}</span>
                                  </div>
                                );
                              }).filter(Boolean);
                            })()}
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed text-center">
                            Acomode-se na 3ª posição perceptiva (observador neutro) e assista ao filme mental em preto e branco da faixa <strong>{currentActiveRange.label} ({birthYear + currentActiveRange.start} a {birthYear + currentActiveRange.end})</strong>. Observe com calma: onde estava, com quem morava, com quem se relacionava, como se sentia, como era sua saúde, seu temperamento, como se vestia e se comportava, o que mais gostava de fazer e de comer, como se divertia e como expressava suas emoções. Clique em Iniciar, feche os olhos e confie nas respostas do subconsciente.
                          </p>

                          {cinemaVideo && cinemaVideo.url && (
                            <div className="w-full bg-[#14161C] light:bg-slate-100 border border-[#CDAE83]/40 rounded-2xl p-3 flex items-center justify-between my-2">
                              <div className="flex items-center gap-2 text-left">
                                <div className="p-2 bg-[#CDAE83]/20 rounded-xl text-[#CDAE83]">
                                  <Play className="w-4 h-4 fill-current" />
                                </div>
                                <div>
                                  <span className="text-[11px] font-bold text-[#CDAE83] block">{cinemaVideo.title || 'Vídeo Explicativo · Sala de Cinema'}</span>
                                  <span className="text-[10px] text-[#94A3B8]">Orientação para reprocessamento em 3ª posição</span>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (cinemaVideo.mode === 'new_window') {
                                    window.open(cinemaVideo.url, '_blank');
                                  } else {
                                    window.open(cinemaVideo.url, '_blank');
                                  }
                                }}
                                className="py-1.5 px-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-[10px] uppercase rounded-xl hover:bg-[#D8BC94] transition-all cursor-pointer"
                              >
                                Assistir Vídeo
                              </button>
                            </div>
                          )}

                          <div className="pt-2 flex flex-col items-center justify-center space-y-2">
                            {!cinemaStarted ? (
                              <button
                                type="button"
                                onClick={() => setCinemaStarted(true)}
                                className="px-6 py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-xl hover:bg-[#D8BC94] shadow transition-all cursor-pointer flex items-center gap-2"
                              >
                                <Play className="w-4 h-4 fill-current" />
                                <span>Iniciar</span>
                              </button>
                            ) : (
                              <div className="flex flex-col items-center">
                                <span className="text-2xl font-bold font-['Montserrat'] text-[#CDAE83] tabular-nums">
                                  {cinemaTimer}s
                                </span>
                                <span className="text-[10px] text-[#94A3B8] light:text-slate-600">contagem regressiva do filme</span>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

              </div>

              {/* Footer button */}
              <div className="max-w-md mx-auto w-full shrink-0 pb-4">
                {reprocStep === -3 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBreathCycle(1);
                      setBreathPhaseIndex(0);
                      setBreathTimer(4);
                      setBreathCompleted(false);
                      setBreathStarted(false);
                      setReprocStep(-2);
                    }}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Próximo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {reprocStep === -2 && (
                  <div className="w-full">
                    <button
                      type="button"
                      disabled={!breathCompleted}
                      onClick={() => setReprocStep(-1)}
                      className={`w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all ${
                        !breathCompleted ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#D8BC94]'
                      }`}
                    >
                      <span>Próximo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {SHOW_TEST_SKIP_LINK && (
                      <button
                        type="button"
                        data-testid="test-skip-link"
                        onClick={() => setReprocStep(-1)}
                        className="text-[10px] text-[#94A3B8]/50 hover:text-[#CDAE83] underline underline-offset-2 text-center w-full mt-2 cursor-pointer transition-colors block bg-transparent border-none"
                      >
                        Pular para próxima tela →
                      </button>
                    )}
                  </div>
                )}
                {reprocStep === -1 && (
                  <button
                    type="button"
                    onClick={() => setReprocStep('cycles')}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>Próximo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {reprocStep === 'cycles' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (sessionPointer === 0) {
                        setReprocStep(0);
                      } else {
                        setClosingCycle(1);
                        setClosingPhase('inhale1');
                        setClosingTimer(4);
                        setClosingDone(false);
                        setClosingBreathStarted(false);
                        setReprocStep('transition_breath');
                      }
                    }}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                  >
                    <span>Próximo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                {reprocStep === 'transition_breath' && (
                  <div className="w-full">
                    <button
                      type="button"
                      disabled={!closingDone}
                      onClick={() => setReprocStep(0)}
                      className={`w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all ${
                        !closingDone ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#D8BC94]'
                      }`}
                    >
                      <span>Próximo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    {SHOW_TEST_SKIP_LINK && (
                      <button
                        type="button"
                        data-testid="test-skip-link"
                        onClick={() => setReprocStep(0)}
                        className="text-[10px] text-[#94A3B8]/50 hover:text-[#CDAE83] underline underline-offset-2 text-center w-full mt-2 cursor-pointer transition-colors block bg-transparent border-none"
                      >
                        Pular para próxima tela →
                      </button>
                    )}
                  </div>
                )}
                {reprocStep === 0 && (
                  <div className="w-full">
                    <button
                      type="button"
                      disabled={!isRecheck && rounds.length === 0 && cinemaTimer > 0}
                      onClick={() => setReprocStep(1)}
                      className={`w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all ${
                        !isRecheck && rounds.length === 0 && cinemaTimer > 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#D8BC94]'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>Próximo</span>
                    </button>
                    {SHOW_TEST_SKIP_LINK && (
                      <button
                        type="button"
                        data-testid="test-skip-link"
                        onClick={() => setReprocStep(1)}
                        className="text-[10px] text-[#94A3B8]/50 hover:text-[#CDAE83] underline underline-offset-2 text-center w-full mt-2 cursor-pointer transition-colors block bg-transparent border-none"
                      >
                        Pular para próxima tela →
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Step 1 -> REGISTRO DE REPROCESSAMENTO + ZERAMENTO INTEGRADO */}
          {reprocStep === 1 && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              
              {/* Top Bar: Title & Close */}
              <div className="flex items-center justify-between pb-3 border-b border-[#232731] light:border-slate-300 max-w-2xl mx-auto w-full shrink-0 pt-2">
                <span className="text-xs uppercase font-bold text-[#CDAE83] tracking-widest">
                  REPROCESSAMENTO
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Center Content */}
              <div className="max-w-2xl mx-auto w-full my-auto flex flex-col space-y-4 py-4 text-xs">
                
                <div className="space-y-1">
                  <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">REGISTRO DE REPROCESSAMENTO · {currentActiveRange.label}</h4>
                  <p className="text-[11px] text-[#94A3B8] light:text-slate-600 leading-relaxed">
                    Revise o filme assistido e preencha os 6 registros abaixo considerando as respostas anteriores:
                  </p>
                </div>

                {/* 6 fields with cumulative history per field */}
                <div className="space-y-3">
                  {[
                    { key: 'sensacoes_fisicas' as keyof RangeReprocData, label: '1. Sensações físicas ou Dores', placeholder: 'Ex: Aperto no peito, nó na garganta...' },
                    { key: 'necessidades_basicas' as keyof RangeReprocData, label: '2. Necessidades Básicas & Cuidadores não supridas', placeholder: 'Ex: Falta de acolhimento, abandono emocional...' },
                    { key: 'medos' as keyof RangeReprocData, label: '3. Medos', placeholder: 'Ex: Medo de rejeição, medo de errar...' },
                    { key: 'culpas' as keyof RangeReprocData, label: '4. Culpas', placeholder: 'Ex: Culpabilidade indevida por conflitos...' },
                    { key: 'novas_lembrancas' as keyof RangeReprocData, label: '5. Novas Lembranças Negativas', placeholder: 'Ex: Fatos adicionais que emergiram...' },
                    { key: 'memorias_positivas' as keyof RangeReprocData, label: '6. Memórias Positivas Recuperadas', placeholder: 'Ex: Momentos de graça e refúgio...' },
                  ].map(field => (
                    <div key={field.key} className="bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-3 space-y-2">
                      <label className="block text-[11px] font-bold text-[#CDAE83]">
                        {field.label}
                      </label>

                      {/* Cumulative previous rounds history */}
                      {(() => {
                        const filledRounds = rounds.filter(r => r[field.key] && r[field.key].trim().length > 0);
                        if (filledRounds.length === 0) return null;
                        return (
                          <div className="space-y-1 my-1">
                            {filledRounds.map(r => (
                              <div key={r.round} className="text-[11px] text-[#94A3B8] light:text-slate-600 flex items-start gap-1.5">
                                <span className="text-[#CDAE83] font-bold">•</span>
                                <span>{r[field.key]}</span>
                              </div>
                            ))}
                          </div>
                        );
                      })()}

                      <input
                        type="text"
                        value={rangeData[field.key]}
                        onChange={e => setRangeData(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full bg-[#1C1F26] light:bg-slate-50 border border-[#232731] light:border-slate-300 rounded-xl py-2 px-3 text-xs text-[#F8FAFC] light:text-[#0D1117]"
                      />
                    </div>
                  ))}
                </div>

                {/* Integrated Zeramento Verification */}
                <div className="bg-[#1C1F26] light:bg-white border border-[#CDAE83]/40 rounded-3xl p-5 space-y-3 shadow-xl mt-4">
                  <p className="text-xs font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                    Considerando como se sentiu durante o reprocessamento, e as suas respostas acima, que nota você atribui para o INCÔMODO atual para as memórias da faixa etária?
                  </p>
                  <div className="space-y-2 py-1">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-[#94A3B8] light:text-slate-600">EID (Escala de Intensidade da Dor):</span>
                      <span className="text-base font-bold font-['Montserrat'] text-[#CDAE83]">
                        {eidScore !== null ? `${eidScore} / 10` : 'Não definida'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={1}
                      value={eidScore !== null ? eidScore : 0}
                      onChange={e => setEidScore(Number(e.target.value))}
                      className="w-full accent-[#CDAE83] cursor-pointer"
                    />
                  </div>
                  {eidScore === 0 && (
                    <div className="pt-3 border-t border-[#232731] light:border-slate-300 space-y-2">
                      <span className="text-[11px] font-bold text-[#CDAE83] block uppercase tracking-wider">
                        Checagem Objetiva de Pendências / Carências Remanescentes:
                      </span>
                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        {[
                          { key: 'dependencias', label: 'Dependências emocionais' },
                          { key: 'medos', label: 'Medos remanescentes' },
                          { key: 'culpas', label: 'Culpas' },
                          { key: 'seguranca', label: 'Carência: Segurança' },
                          { key: 'conexao', label: 'Carência: Conexão' },
                          { key: 'validacao', label: 'Carência: Validação' },
                          { key: 'autonomia', label: 'Carência: Autonomia' },
                          { key: 'expressao', label: 'Carência: Expressão' },
                          { key: 'limites', label: 'Carência: Limites' },
                          { key: 'descanso', label: 'Carência: Descanso' },
                        ].map(item => (
                          <label key={item.key} className="flex items-center gap-2 cursor-pointer bg-[#14161C] light:bg-slate-50 p-2 rounded-xl border border-[#232731] light:border-slate-300">
                            <input
                              type="checkbox"
                              checked={pendingNeeds[item.key] || false}
                              onChange={e => setPendingNeeds(prev => ({ ...prev, [item.key]: e.target.checked }))}
                              className="rounded accent-[#CDAE83]"
                            />
                            <span className="text-[#F8FAFC] light:text-[#0D1117] text-[10px]">{item.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <p className="text-[11px] text-[#94A3B8] light:text-slate-600">
                    Rodada atual: <strong className="text-[#CDAE83]">{loopCount}</strong>
                  </p>
                </div>

              </div>

              {/* Footer buttons */}
              <div className="max-w-2xl mx-auto w-full shrink-0 pt-4 pb-2 space-y-3">
                {eidScore === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const hasPending = Object.values(pendingNeeds).some(Boolean);
                      if (hasPending) {
                        setReprocStep('needs_protocol');
                      } else {
                        handleSaveAndAdvance();
                      }
                    }}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{sessionPointer < sessionRanges.length - 1 ? `Confirmar Zero & Avançar para ${sessionRanges[sessionPointer + 1]?.label || 'Próxima'}` : 'Próximo'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={eidScore === null}
                    onClick={handleSaveAndAdvance}
                    className={`w-full py-4 font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all ${
                      eidScore === null
                        ? 'bg-[#1C1F26] light:bg-slate-200 border border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600 opacity-40 cursor-not-allowed'
                        : 'bg-[#CDAE83] text-[#0D0E12] hover:bg-[#D8BC94]'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reprocessar</span>
                  </button>
                )}
              </div>

            </div>
          )}

          {/* Step 'needs_protocol' -> Protocolo de Suprimento Fundamentado em 3P */}
          {reprocStep === 'needs_protocol' && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              
              {/* Top Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-[#232731] light:border-slate-300 max-w-2xl mx-auto w-full shrink-0 pt-2">
                <span className="text-xs uppercase font-bold text-[#CDAE83] tracking-widest">
                  SUPRIMENTO FUNDAMENTADO · 3ª POSIÇÃO PERCEPTIVA (3P)
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Center Content */}
              <div className="max-w-2xl mx-auto w-full my-auto flex flex-col space-y-5 py-4 text-xs text-center">
                <div className="border border-[#CDAE83]/25 bg-[#CDAE83]/5 rounded-full p-6 w-32 h-32 flex items-center justify-center mx-auto shadow-inner">
                  <Shield className="w-16 h-16 text-[#CDAE83]" />
                </div>
                <div className="space-y-3">
                  <h4 className="font-bold text-[#CDAE83] text-sm uppercase tracking-widest">Autoacolhimento & Suprimento em 3P</h4>
                  <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 p-5 rounded-2xl shadow">
                    Permanecendo estritamente na 3ª posição perceptiva (observador neutro), visualize o suprimento divino fundamentado no amor de Jesus preenchendo todas as carências, pendências e necessidades básicas identificadas nesta faixa etária. Acolha a criança/jovem interior com sabedoria, firmeza e paz, sem reentrar no drama (1P).
                  </p>
                </div>
              </div>

              {/* Footer Button */}
              <div className="max-w-2xl mx-auto w-full shrink-0 pt-4 pb-2">
                <button
                  type="button"
                  onClick={async () => {
                    setPendingNeeds({
                      dependencias: false,
                      medos: false,
                      culpas: false,
                      seguranca: false,
                      conexao: false,
                      validacao: false,
                      autonomia: false,
                      expressao: false,
                      limites: false,
                      descanso: false,
                    });
                    await handleSaveAndAdvance();
                  }}
                  className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Concluir Suprimento & Avançar</span>
                </button>
              </div>

            </div>
          )}

          {/* Step 3 -> REVISÃO FINAL */}
          {reprocStep === 3 && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              
              {/* Top Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-[#232731] light:border-slate-300 max-w-2xl mx-auto w-full shrink-0 pt-2">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#CDAE83] block">
                    REVISÃO FINAL · {sessionRanges.length} FAIXA(S)
                  </span>
                  <h3 className="text-sm font-bold font-['Montserrat'] text-[#F8FAFC] light:text-[#0D1117]">
                    Faixa Atual: {currentActiveRange.label}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Center Content */}
              <div className="max-w-2xl mx-auto w-full my-auto flex flex-col space-y-4 py-4 text-xs">
                
                <div className="space-y-1 text-center">
                  <h4 className="font-bold text-[#CDAE83] text-sm uppercase tracking-widest">REVISÃO FINAL</h4>
                </div>

                {/* AI Conclusion Box */}
                <div className="bg-[#1C1F26] light:bg-white border border-[#CDAE83]/40 rounded-3xl p-5 space-y-2 shadow-lg">
                  <span className="text-[10px] uppercase font-bold text-[#CDAE83] tracking-widest block">Análise e Encorajamento (IA)</span>
                  {aiLoading ? (
                    <div className="flex items-center justify-center py-6">
                      <div className="w-6 h-6 border-2 border-[#CDAE83] border-t-transparent rounded-full animate-spin mr-2" />
                      <span className="text-xs text-[#CDAE83]">Gerando análise encorajadora...</span>
                    </div>
                  ) : (
                    <p className="text-xs text-[#F8FAFC] light:text-[#0D1117] leading-relaxed whitespace-pre-line">
                      {aiConclusion}
                    </p>
                  )}
                </div>

                {/* Final Considerations Textarea */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#CDAE83]">Suas Considerações Finais</label>
                  <textarea
                    rows={3}
                    value={finalNotes}
                    onChange={e => setFinalNotes(e.target.value)}
                    placeholder="Escreva suas reflexões ou aprendizados finais desta faixa etária..."
                    className="w-full bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-2xl p-3 text-xs text-[#F8FAFC] light:text-[#0D1117]"
                  />
                </div>

                {/* Declaration Checkbox */}
                <label className="flex items-start gap-3 bg-[#1C1F26] light:bg-white p-4 rounded-2xl border border-[#232731] light:border-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={declarationChecked}
                    onChange={e => setDeclarationChecked(e.target.checked)}
                    className="rounded accent-[#CDAE83] w-4 h-4 mt-0.5"
                  />
                  <span className="text-xs text-[#F8FAFC] light:text-[#0D1117] leading-relaxed">
                    "Declaro que considero que todas as questões principais da faixa etária foram tratadas e meu nível de incômodo está zerado."
                  </span>
                </label>

              </div>

              {/* Footer button */}
              <div className="max-w-2xl mx-auto w-full shrink-0 pb-4 space-y-3">
                {declarationChecked ? (
                  <button
                    type="button"
                    onClick={handleCompleteFinalReview}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Concluir</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setLoopCount(prev => prev + 1);
                      setReprocStep(-3);
                    }}
                    className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reprocessar</span>
                  </button>
                )}
              </div>

            </div>
          )}

          {/* Step 4 -> RESPIRAÇÃO DE FECHAMENTO */}
          {reprocStep === 4 && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              <div className="flex items-center justify-between max-w-md mx-auto w-full shrink-0 pt-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#CDAE83]">
                  Respiração de Fechamento
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center justify-center space-y-6 text-center py-4">
                <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">Suspiro Fisiológico (3 Ciclos)</h4>
                <p className="text-xs text-[#94A3B8] light:text-slate-600">
                  Respire fundo para consolidar a calma e o reprocessamento:
                </p>

                <div className="flex flex-col items-center justify-center w-full py-4 relative overflow-hidden space-y-5">
                  <div className="w-48 h-48 rounded-full bg-gradient-to-b from-[#CDAE83]/20 to-transparent border-2 border-[#CDAE83] flex flex-col items-center justify-center text-center p-6 text-[#F8FAFC] light:text-[#0D1117] shadow-xl">
                    <span className="text-3xl font-bold font-['Montserrat'] text-[#CDAE83] mb-1 tabular-nums">
                      {closingBreathStarted ? `${closingTimer}s` : '4s'}
                    </span>
                    <h2 className="text-xs font-bold font-['Montserrat'] mb-0.5">
                      {closingBreathStarted ? (
                        <>
                          {closingPhase === 'inhale1' && '1ª Inalação (4s)'}
                          {closingPhase === 'inhale2' && '2ª Inalação (4s)'}
                          {closingPhase === 'exhale' && 'Exalação (7s)'}
                        </>
                      ) : (
                        'Pronto para iniciar'
                      )}
                    </h2>
                    <p className="text-[10px] text-[#94A3B8] light:text-slate-600">
                      {closingBreathStarted ? `Ciclo ${closingCycle} de 3` : 'Respire fundo'}
                    </p>
                  </div>

                  {!closingBreathStarted ? (
                    <button
                      type="button"
                      onClick={() => setClosingBreathStarted(true)}
                      className="px-8 py-3 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg hover:bg-[#D8BC94] cursor-pointer transition-all"
                    >
                      Iniciar
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 mt-2">
                      {[
                        { key: 'inhale1', label: '1ª Inalação' },
                        { key: 'inhale2', label: '2ª Inalação' },
                        { key: 'exhale', label: 'Exalação (7s)' },
                      ].map(p => {
                        const isActive = closingPhase === p.key;
                        return (
                          <div
                            key={p.key}
                            className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all tabular-nums ${
                              isActive
                                ? 'bg-[#CDAE83]/20 border-[#CDAE83] text-[#CDAE83]'
                                : 'bg-[#14161C] light:bg-white border-[#232731] light:border-slate-300 text-[#94A3B8] light:text-slate-600'
                            }`}
                          >
                            {p.label}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="max-w-md mx-auto w-full shrink-0 pb-4">
                <button
                  type="button"
                  disabled={!closingDone}
                  onClick={() => setReprocStep(5)}
                  className={`w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 transition-all ${
                    !closingDone ? 'opacity-40 cursor-not-allowed' : 'hover:bg-[#D8BC94]'
                  }`}
                >
                  <span>Próximo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                {SHOW_TEST_SKIP_LINK && (
                  <button
                    type="button"
                    data-testid="test-skip-link"
                    onClick={() => setReprocStep(5)}
                    className="text-[10px] text-[#94A3B8]/50 hover:text-[#CDAE83] underline underline-offset-2 text-center w-full mt-2 cursor-pointer transition-colors block bg-transparent border-none"
                  >
                    Pular para próxima tela →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Step 5 -> ORAÇÃO DE CONCLUSÃO */}
          {reprocStep === 5 && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              <div className="flex items-center justify-between max-w-md mx-auto w-full shrink-0 pt-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#CDAE83]">
                  Oração de Conclusão
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-w-md mx-auto w-full my-auto flex flex-col items-center justify-center space-y-6 text-center py-4">
                <div className="border border-[#CDAE83]/25 bg-[#CDAE83]/5 rounded-full p-6 w-36 h-36 flex items-center justify-center mx-auto mb-2 shadow-inner">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#CDAE83"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="w-20 h-20"
                  >
                    <path d="M17.5 13H6.5a3.5 3.5 0 0 1-.4-6.98 5 5 0 0 1 9.6-1.02A3.5 3.5 0 0 1 17.5 13Z" />
                    <path d="m9 15-2 5" />
                    <path d="M12 15v6" />
                    <path d="m15 15 2 5" />
                  </svg>
                </div>
                <div className="space-y-2 w-full text-center">
                  <h4 className="font-bold text-[#CDAE83] text-xs uppercase tracking-widest">Oração de Fechamento</h4>
                  <p className="text-xs text-[#94A3B8] light:text-slate-600 leading-relaxed italic bg-[#14161C] light:bg-white border border-[#232731] light:border-slate-300 p-5 rounded-2xl shadow text-center">
                    "Senhor Deus Todo-Poderoso, obrigado pela Tua presença e condução neste reprocessamento. Consolida em minha mente e em meu coração cada memória curada, guarda meus pensamentos com a Tua paz e concede-me proteção, clareza e temperança para viver o dia que se segue. Em nome de Jesus, amém."
                  </p>
                </div>
              </div>

              <div className="max-w-md mx-auto w-full shrink-0 pb-4">
                <button
                  type="button"
                  onClick={() => setReprocStep(6)}
                  className="w-full py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                >
                  <span>Próximo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 6 -> CONSOLIDAÇÃO (CARD DE PUBLICAÇÃO) */}
          {reprocStep === 6 && (
            <div className="fixed inset-0 z-50 bg-[#0D0E12] light:bg-[#FAF9F6] text-[#F8FAFC] light:text-[#0D1117] flex flex-col justify-between p-6 overflow-y-auto">
              <div className="flex items-center justify-between max-w-md mx-auto w-full shrink-0 pt-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#CDAE83]">
                  CONSOLIDAÇÃO
                </span>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 bg-[#1C1F26] light:bg-white border border-[#232731] light:border-slate-300 rounded-full text-[#94A3B8] light:text-slate-600 hover:text-[#F8FAFC]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-w-sm mx-auto w-full my-auto flex flex-col items-center justify-center space-y-4 py-4">
                {pubLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="w-6 h-6 border-2 border-[#CDAE83] border-t-transparent rounded-full animate-spin mr-2" />
                    <span className="text-xs text-[#CDAE83]">Gerando card seguro...</span>
                  </div>
                ) : (
                  <div className="flex justify-center overflow-x-auto py-2">
                    <div
                      ref={pubCardRef}
                      className={`w-[360px] h-[640px] shrink-0 pt-20 pb-16 px-8 flex flex-col justify-between relative overflow-hidden font-['Inter'] selection:bg-transparent ${
                        isLight 
                          ? 'bg-[#FAF9F6] text-[#0D1117] border border-[#8C6A3B]/30' 
                          : 'bg-[#0D0E12] text-[#F4F4F0] border border-[#232731]'
                      }`}
                      style={{ boxSizing: 'border-box' }}
                    >
                      {/* 1. Main Quotation */}
                      <div className="text-center space-y-2">
                        <p className={`font-serif text-[16px] leading-relaxed italic px-1 ${isLight ? 'text-[#0D1117]' : 'text-[#F4F4F0]'}`}>
                          “{pubCardText || 'Superação e reprocessamento concluído com sucesso.'}”
                        </p>
                      </div>

                      {/* 2. Rank Badge with REPROCESSAMENTO above */}
                      <div className="flex flex-col items-center my-1 space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-[#CDAE83]/80">REPROCESSAMENTO</span>
                        <div className={`whitespace-nowrap inline-flex items-center px-5 py-1.5 rounded-full border text-[9px] font-['Montserrat'] font-bold tracking-widest uppercase ${
                          isLight ? 'border-[#8C6A3B] bg-[#FAF9F6] text-[#0D1117]' : 'border-[#CDAE83] bg-[#0D0E12] text-[#CDAE83]'
                        }`}>
                          FAIXA {currentActiveRange.label.toUpperCase()}
                        </div>
                      </div>

                      {/* 3. Conditional Memory Desbloqueada */}
                      {rounds.some(r => r.memorias_positivas && r.memorias_positivas.trim().length > 0) && (
                        <div className={`rounded-2xl p-4 space-y-2 shadow-lg ${
                          isLight ? 'bg-[#FFFFFF] border border-[#8C6A3B] text-[#0D1117]' : 'border border-[#CDAE83]/40 bg-[#14161C] text-[#F4F4F0]'
                        }`}>
                          <div className={`text-[9px] font-['Montserrat'] font-bold uppercase tracking-widest text-center pb-0.5 border-b ${
                            isLight ? 'text-[#8C6A3B] border-[#8C6A3B]/20' : 'text-[#CDAE83] border-[#CDAE83]/20'
                          }`}>
                            MEMÓRIA DESBLOQUEADA
                          </div>
                          <div className="text-center py-1.5">
                            <p className={`text-[12px] italic leading-relaxed font-semibold ${isLight ? 'text-[#8C6A3B]' : 'text-[#CDAE83]'}`}>
                              "{rounds.slice().reverse().find(r => r.memorias_positivas?.trim())?.memorias_positivas || ''}"
                            </p>
                          </div>
                        </div>
                      )}

                      {/* 4. Scripture */}
                      <div className="text-center space-y-1 px-1">
                        <p className={`text-[11px] font-serif italic ${isLight ? 'text-[#8C6A3B]' : 'text-[#CDAE83]'}`}>
                          "Esforça-te, e tem bom ânimo; não temas, nem te espantes." — Josué 1:9
                        </p>
                      </div>

                      {/* 5. Direct Line */}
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
                )}
              </div>

              <div className="max-w-md mx-auto w-full shrink-0 pb-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={async () => {
                    if (!pubCardRef.current) return;
                    setSharing(true);
                    try {
                      const dataUrl = await toPng(pubCardRef.current, { cacheBust: true, pixelRatio: 2 });
                      const blob = await (await fetch(dataUrl)).blob();
                      const file = new File([blob], 'glorio-reprocessamento-stories.png', { type: 'image/png' });

                      if (navigator.canShare && navigator.canShare({ files: [file] })) {
                        await navigator.share({
                          title: 'GLÓRIO · Vitória Consolidada',
                          text: rounds[rounds.length - 1]?.novas_lembrancas || pubCardText,
                          files: [file]
                        });
                      } else {
                        const link = document.createElement('a');
                        link.download = 'glorio-reprocessamento-stories.png';
                        link.href = dataUrl;
                        link.click();
                      }
                    } catch (err) {
                      console.error('Error sharing image:', err);
                      alert('Não foi possível gerar a imagem para Stories. Tente novamente.');
                    } finally {
                      setSharing(false);
                    }
                  }}
                  disabled={sharing}
                  title="Compartilhar / Publicar"
                  aria-label="Compartilhar / Publicar"
                  className="rounded-full p-3.5 border border-[#CDAE83]/40 bg-[#0D0E12] text-[#CDAE83] hover:bg-[#CDAE83]/10 cursor-pointer disabled:opacity-50 shrink-0 flex items-center justify-center transition-all"
                >
                  <Share2 className={`w-5 h-5 ${sharing ? 'animate-pulse' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (sessionPointer < sessionRanges.length - 1) {
                      const nextPtr = sessionPointer + 1;
                      setSessionPointer(nextPtr);
                      const nextRange = sessionRanges[nextPtr];
                      openModalForRange(nextRange, nextRange.index === 999);
                    } else {
                      setIsModalOpen(false);
                    }
                  }}
                  className="flex-1 py-4 bg-[#CDAE83] text-[#0D0E12] font-['Montserrat'] font-bold text-xs uppercase rounded-2xl shadow-lg cursor-pointer flex items-center justify-center gap-2 hover:bg-[#D8BC94]"
                >
                  <span>Finalizar</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
