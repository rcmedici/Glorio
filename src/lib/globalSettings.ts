/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { auth } from './firebase';
import { getDocument, saveDocument } from './repository';
import { logErrorEvent } from './logger';
import { SupportedLocale } from '../types/glorio';

export interface GlobalSettings {
  id?: string;
  platform_name: string;
  platformName?: string;
  min_energy: string;
  minEnergy?: string;
  water_goal: string;
  waterGoal?: string;
  public_signup: boolean;
  publicSignup?: boolean;
  whatsapp_support: string;
  whatsappSupport?: string;
  terms_version: string;
  termsVersion?: string;
  login_terms_notice: string;
  authTermsNotice?: string;
  terms_modal_text: string;
  termsText?: string;
  store_ios_url: string;
  store_android_url: string;
  amazon_book_url: string;
  app_subscription_url: string;
  mentorship_1_1_url: string;
}

export const DEFAULT_GLOBAL_SETTINGS: GlobalSettings = {
  id: 'default',
  platform_name: 'GLORIO',
  min_energy: '50%',
  water_goal: '3.0',
  public_signup: true,
  whatsapp_support: '+55 (11) 99999-0000',
  terms_version: '4.0',
  login_terms_notice: 'Ao prosseguir, você concorda com os termos e diretrizes de conduta definidos na plataforma.',
  terms_modal_text: 'Termos de Uso e Alinhamento do Método Glório: 1. Escopo Comportamental (plataforma de autogoverno, não substitui acompanhamento médico). 2. Autoaplicação Estritamente em 3P (observador neutro no uso autônomo). 3. Responsabilidade Individual (gestão rigorosa do próprio corpo e saúde). 4. Privacidade e Blindagem de Dados (sigilo absoluto e confidencialidade de registros).',
  store_ios_url: 'https://apps.apple.com/app/glorio',
  store_android_url: 'https://play.google.com/store/apps/details?id=com.glorio.pro',
  amazon_book_url: 'https://amazon.com.br/dp/glorio',
  app_subscription_url: 'https://pay.glorio.pro/app',
  mentorship_1_1_url: 'https://pay.glorio.pro/mentoria',
};

export async function getGlobalSettings(locale: SupportedLocale = 'pt-BR'): Promise<GlobalSettings> {
  if (!auth.currentUser) return DEFAULT_GLOBAL_SETTINGS;
  try {
    const res = await getDocument<GlobalSettings>('system_settings', `default_${locale}`);
    const data = res.data || (await getDocument<GlobalSettings>('system_settings', 'default')).data;
    if (data) {
      return {
        ...DEFAULT_GLOBAL_SETTINGS,
        ...data,
        platform_name: data.platform_name || data.platformName || DEFAULT_GLOBAL_SETTINGS.platform_name,
        min_energy: data.min_energy || data.minEnergy || DEFAULT_GLOBAL_SETTINGS.min_energy,
        water_goal: data.water_goal || data.waterGoal || DEFAULT_GLOBAL_SETTINGS.water_goal,
        public_signup: data.public_signup ?? data.publicSignup ?? DEFAULT_GLOBAL_SETTINGS.public_signup,
        whatsapp_support: data.whatsapp_support || data.whatsappSupport || DEFAULT_GLOBAL_SETTINGS.whatsapp_support,
        terms_version: data.terms_version || data.termsVersion || DEFAULT_GLOBAL_SETTINGS.terms_version,
        login_terms_notice: data.login_terms_notice || data.authTermsNotice || DEFAULT_GLOBAL_SETTINGS.login_terms_notice,
        terms_modal_text: data.terms_modal_text || data.termsText || DEFAULT_GLOBAL_SETTINGS.terms_modal_text,
      };
    }
  } catch (err: any) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'global_settings',
      message: err?.message || 'Failed to load global settings'
    });
  }
  return DEFAULT_GLOBAL_SETTINGS;
}

export async function saveGlobalSettings(settings: GlobalSettings, locale: SupportedLocale = 'pt-BR'): Promise<boolean> {
  try {
    const payload = {
      ...settings,
      id: `default_${locale}`,
      locale,
    };
    const res = await saveDocument('system_settings', `default_${locale}`, payload);
    await saveDocument('system_settings', 'default', payload);
    return !res.error;
  } catch (err: any) {
    logErrorEvent({
      severity: 'high',
      source: 'frontend',
      module: 'global_settings',
      message: err?.message || 'Failed to save global settings'
    });
    return false;
  }
}

export const DEFAULT_AI_CONFIGS: Record<string, any> = {
  mentor_chat: {
    id: 'mentor_chat',
    model: 'gemini-3.5-flash-lite',
    system_instruction: 'Você é o Mentor IA do GLORIO, plataforma líder de engenharia comportamental, autogoverno e reprocessamento emocional para homens. Responda sempre em Português do Brasil (pt-BR) de forma direta, sóbria, acolhedora e firme (estilo mentor estóico-cristão). Escala MEG: 40–140 ms / 200–400 ms.\n\nVOCABULÁRIO OBRIGATÓRIO (PROIBIDO O USO DE TERMOS CLÍNICOS):\n- PROIBIDO: "clínico", "terapia", "terapeuta", "paciente", "consultório", "alta clínica".\n- OBRIGATÓRIO: Use sempre "Restaurador/Mentor", "Cliente/Aluno/Homem", "Engenharia Comportamental", "Reprocessamento Emocional", "Alta Definitiva".',
    prompt_template: '{{prompt}}',
    max_tokens: 1000,
    read_profile: true,
    read_daily_logs: true,
    daily_logs_days: 7,
    read_moments: true,
    read_crises: true,
    read_assessment: true,
    read_timeline_blocks: true,
    read_ai_memory_nodes: true,
  },
  crisis_analysis: {
    id: 'crisis_analysis',
    model: 'gemini-3.5-flash-lite',
    system_instruction: 'Você é o Mentor IA do GLORIO analisando um momento de crise ou pico emocional estóico. Aplique o Suspiro Fisiológico e o Gabarito 1 (Fato vs História). Escala MEG: 40–140 ms / 200–400 ms.',
    prompt_template: 'Analise esta crise informada pelo aluno: {{crisis_text}}',
    max_tokens: 800,
    read_profile: true,
    read_daily_logs: true,
    daily_logs_days: 3,
    read_moments: false,
    read_crises: true,
    read_assessment: false,
    read_timeline_blocks: false,
    read_ai_memory_nodes: false,
  },
  timeline_final_review: {
    id: 'timeline_final_review',
    model: 'gemini-3.5-flash-lite',
    system_instruction: 'Você é o Mentor IA do GLORIO avaliando a revisão final da linha do tempo e reprocessamento de memórias.',
    prompt_template: 'Revise os dados finais da linha do tempo do aluno.',
    max_tokens: 1000,
    read_profile: true,
    read_daily_logs: false,
    daily_logs_days: 0,
    read_moments: true,
    read_crises: false,
    read_assessment: true,
    read_timeline_blocks: true,
    read_ai_memory_nodes: true,
  },
  journey_share_card: {
    id: 'journey_share_card',
    model: 'gemini-3.5-flash-lite',
    system_instruction: 'Você é o redator sênior do GLORIO. Responda ESTRITAMENTE com um objeto JSON válido contendo: "victory_text", "next_challenge_text", "verse_text", "verse_ref".',
    prompt_template: 'Gere o card de compartilhamento para a Etapa {{stageNumber}} ({{stageName}}).',
    max_tokens: 500,
    read_profile: true,
    read_daily_logs: true,
    daily_logs_days: 14,
    read_moments: true,
    read_crises: false,
    read_assessment: true,
    read_timeline_blocks: false,
    read_ai_memory_nodes: false,
  },
  mentor_executive_report: {
    id: 'mentor_executive_report',
    model: 'gemini-3.5-flash-lite',
    system_instruction: 'Você é o Mentor IA do GLORIO gerando relatório executivo para o Restaurador/Mentor contendo aderência, evolução do EID, pontos somáticos e sugestões.',
    prompt_template: 'Gere o relatório executivo para o aluno {{userId}} com base nos dados fornecidos.',
    max_tokens: 1200,
    read_profile: true,
    read_daily_logs: true,
    daily_logs_days: 30,
    read_moments: true,
    read_crises: true,
    read_assessment: true,
    read_timeline_blocks: true,
    read_ai_memory_nodes: true,
  }
};

const DEFAULT_GUIDE_VIDEOS = [
  { screen: 'Hoje', title: 'Como operar a Rotina e os Gatilhos', url: 'https://youtube.com/watch?v=glorio1', mode: 'modal' },
  { screen: 'Jornada', title: 'Entendendo a Esteira e Etapas 1 a 5', url: 'https://youtube.com/watch?v=glorio2', mode: 'new_window' },
  { screen: 'Mentor IA', title: 'Diretrizes de Interação e Fato vs História', url: 'https://youtube.com/watch?v=glorio3', mode: 'modal' },
];

export async function getGuideVideos(locale: SupportedLocale = 'pt-BR') {
  if (!auth.currentUser) return DEFAULT_GUIDE_VIDEOS;
  try {
    const res = await getDocument<{ videos: any[] }>('system_settings', `guide_videos_${locale}`);
    const data = res.data?.videos || (await getDocument<{ videos: any[] }>('system_settings', 'guide_videos')).data?.videos;
    return data || DEFAULT_GUIDE_VIDEOS;
  } catch (err: any) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'global_settings_guides',
      message: err?.message || 'Failed to load guide videos'
    });
    return [];
  }
}

export async function saveGuideVideos(videos: any[], locale: SupportedLocale = 'pt-BR') {
  const res = await saveDocument('system_settings', `guide_videos_${locale}`, { id: `guide_videos_${locale}`, videos });
  return !res.error;
}

const DEFAULT_BIBLICAL_TRAIL = [
  { stage: 'Etapa 1', ageRange: '0–3 anos', keywords: 'Segurança, Abrigo, Cuidado', verse: 'Salmos 23:1 - O Senhor é o meu pastor...' },
  { stage: 'Etapa 3', ageRange: 'Adulto', keywords: 'Autogoverno, Córtex, Amígdala', verse: 'Provérbios 25:28 - Como cidade derribada, sem muro, assim é o homem que não pode dominar seu espírito.' },
];

export async function getBiblicalTrail(locale: SupportedLocale = 'pt-BR') {
  if (!auth.currentUser) return DEFAULT_BIBLICAL_TRAIL;
  try {
    const res = await getDocument<{ entries: any[] }>('system_settings', `biblical_trail_${locale}`);
    const data = res.data?.entries || (await getDocument<{ entries: any[] }>('system_settings', 'biblical_trail')).data?.entries;
    return data || DEFAULT_BIBLICAL_TRAIL;
  } catch (err: any) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'global_settings_biblical',
      message: err?.message || 'Failed to load biblical trail'
    });
    return [];
  }
}

export async function saveBiblicalTrail(entries: any[], locale: SupportedLocale = 'pt-BR') {
  const res = await saveDocument('system_settings', `biblical_trail_${locale}`, { id: `biblical_trail_${locale}`, entries });
  return !res.error;
}

export async function getAIConfig(key: string, locale: SupportedLocale = 'pt-BR') {
  if (!auth.currentUser) return DEFAULT_AI_CONFIGS[key];
  try {
    const res = await getDocument<any>('ai_configs', `${key}_${locale}`);
    const data = res.data || (await getDocument<any>('ai_configs', key)).data;
    return data || DEFAULT_AI_CONFIGS[key];
  } catch (err: any) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'global_settings_aiconfig',
      message: err?.message || 'Failed to load AI config'
    });
    return DEFAULT_AI_CONFIGS[key];
  }
}

export async function saveAIConfig(key: string, config: any, locale: SupportedLocale = 'pt-BR') {
  const res = await saveDocument('ai_configs', `${key}_${locale}`, { ...config, id: `${key}_${locale}`, locale });
  return !res.error;
}

export async function getAIGeneralDirectives(locale: SupportedLocale = 'pt-BR'): Promise<string> {
  const defaultDirectives = 'Manter tom firme, analítico e focado em engenharia comportamental (3P). Proibido jargão clínico. Escala MEG: 40–140 ms / 200–400 ms.';
  if (!auth.currentUser) return defaultDirectives;
  try {
    const res = await getDocument<{ directives?: string }>('system_settings', `ai_general_directives_${locale}`);
    const data = res.data?.directives || (await getDocument<{ directives?: string }>('system_settings', 'ai_general_directives')).data?.directives;
    return data || defaultDirectives;
  } catch (err: any) {
    logErrorEvent({
      severity: 'medium',
      source: 'frontend',
      module: 'global_settings_directives',
      message: err?.message || 'Failed to load AI general directives'
    });
    return 'Manter tom firme, analítico e focado em engenharia comportamental (3P). Proibido jargão clínico. Escala MEG: 40–140 ms / 200–400 ms.';
  }
}

export async function saveAIGeneralDirectives(directives: string, locale: SupportedLocale = 'pt-BR'): Promise<boolean> {
  const res = await saveDocument('system_settings', `ai_general_directives_${locale}`, { id: `ai_general_directives_${locale}`, directives, locale });
  return !res.error;
}
