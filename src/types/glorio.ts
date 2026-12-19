/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'client' | 'mentor' | 'admin';
export type ProcessType = 'free_support' | 'annual_app' | 'consultoria_individual' | 'consultoria_grupo';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  nickname: string;
  whatsapp: string;
  birth_date: string;
  marital_status: string;
  marital_status_other?: string;
  has_children: boolean;
  children_details: string;
  profession: string;
  avatar_url: string;
  roles: UserRole[];
  mentor_id: string;
  group_ids: string[];
  process_type: ProcessType;
  active: boolean;
  profile_completed: boolean;
  stage5_unlocked_manual: boolean;
  termsAccepted: boolean;
  termsVersion: string;
  termsAcceptedAt: string;
  weightProfile: {
    startWeight: number;
    currentWeight: number;
    targetWeight: number;
    heightCm: number;
  };
  training_schedule: Record<string, boolean>; // 7 days: seg, ter, qua, qui, sex, sab, dom
  training_schedule_details?: Record<string, { type: 'treino' | 'familia' | 'descanso'; time: string; description: string }>;
  notification_settings: {
    theme_preference: 'system' | 'light' | 'dark';
    morning_alert?: string;
    nsdr_alert?: string;
    night_alert?: string;
  };
  profile_audit: string;
  created_at: string;
}

export interface GroupModel {
  id?: string;
  name: string;
  lead_mentor_id: string;
  co_mentor_ids: string[];
  member_ids: string[];
  type: 'free_support' | 'mentorship_group';
  active: boolean;
  created_at: string;
}

export interface SubscriptionModel {
  id?: string;
  plan: 'free' | 'annual' | 'mentorship';
  status: 'active' | 'expired';
  expires_at: string;
  sessions_total: number;
  sessions_used: number;
  payment_ref: string;
}

export interface DailyLogModel {
  id?: string; // uid_YYYY-MM-DD
  user_id: string;
  log_date: string; // YYYY-MM-DD
  tempo_sono: number;
  qualidade_sono: number;
  qualidade_acordar: number;
  oracao_acordar: boolean;
  leitura_biblica: boolean;
  sol_manha: boolean;
  agua_500ml_jejum: boolean;
  sal_limao_jejum: boolean;
  banheiro_manha: boolean;
  retencao_hidrica_inflamatoria: boolean;
  esperou_cafe_60_90: boolean;
  peso_kg: number;
  cafe_manha: string;
  cafe_macros: string;
  almoco: string;
  almoco_macros: string;
  suplementacao_medicacao: boolean;
  suplementacao_detalhes: string;
  pausa_10min_nsdr: boolean;
  atividade: string;
  custom_atividade: string;
  qualificacao_treino: number;
  nivel_energia: number;
  anotacoes: string;
  corte_telas_notificacoes: boolean;
  duplo_suspiro_ciclos: number;
  duplo_suspiro_concluido: boolean;
  oracao_entrada_lar: boolean;
  concluido_at: string;
  jantar: string;
  jantar_2_3h_antes_deitar: boolean;
  jantar_macros: string;
  agua_litros: number;
  idas_banheiro: number;
  hidratacao_concentrada_18h: boolean;
  zero_acucar: boolean;
  zero_alcool: boolean;
  oleos_sementes: boolean;
  farinhas_acucares: boolean;
  bebidas_industrializadas: boolean;
  embutidos_frituras: boolean;
  bateria_manha: number;
  bateria_tarde: number;
  bateria_noite: number;
  conversa_esposa: boolean;
  tempo_filhos: boolean;
  banho_higiene: boolean;
  zero_telas_1h: boolean;
  quarto_escuro_fresco: boolean;
  oracao_leito: boolean;
  qualificacao_dia: number;
  retrospectiva: string;
  audit: string;
}

export interface MomentModel {
  id?: string;
  user_id: string;
  log_date: string;
  type: 'vitoria' | 'dificil';
  description: string;
  context: string;
  somatic_points: number;
  created_at: string;
}

export interface AssessmentModel {
  id?: string; // uid
  bronca_principal: string;
  objetivos_iniciais: string;
  tempo_arrastamento: string;
  precos_problema: string;
  media_sono_inicial_horas: number;
  estouros_semana_inicial: number;
  reacao_dominante: string;
  distribuicao_reacoes: Record<string, number>;
  ressaca_moral: string;
  somatic_points: number;
  thematic_patterns: string[];
  uso_alcool: string;
  como_acorda: string;
  clima_casa_pais: string;
  figura_pai: string;
  cobranca_menino_perfeito: string;
  frase_vida: string;
  conexao_deus: string;
  roda_baseline: Record<string, number>;
  roda_atual: Record<string, number>;
  completed: boolean;
  history: any[];
}

export interface TimelineBlockModel {
  id?: string; // uid_{A..M}
  block_id: string; // A, B, C ... M
  user_id: string;
  onde_morava: string;
  com_quem_morava: string;
  atmosfera_casa: string;
  onde_estudava_trabalhava: string;
  amigos_relacao: string;
  saude_cuidados: string;
  condicao_fisica: string;
  maior_peso_fase: number;
  completed_at: string;
}

export interface WorksheetModel {
  id?: string;
  user_id: string;
  type: 'gabarito_1' | 'gabarito_2' | 'gabarito_3';
  data: Record<string, any>;
  created_at: string;
}

export interface Stage4FinalModel {
  id?: string; // uid
  user_id: string;
  metanoia_identidade: string;
  metanoia_quitacao: string;
  votos: string[];
  pilares: string[];
  futuro: string;
  voto_solene: boolean;
  completed_at: string;
}

export interface IndividualSessionModel {
  id?: string; // sessionId
  user_id: string;
  mentor_id: string;
  session_date: string;
  reprocessingPosition: '3P' | '1P';
  mentorNotes: string;
  summary: string;
  status: 'scheduled' | 'completed';
  created_at: string;
}

export interface AnnouncementModel {
  id?: string;
  title: string;
  content: string;
  target_role: 'all' | 'client' | 'mentor';
  created_by: string;
  created_at: string;
}

export interface ExternalLinkModel {
  id?: string;
  title: string;
  url: string;
  category: string;
  icon_name: string;
  created_at: string;
}

export interface AiMemoryNodeModel {
  id?: string;
  user_id: string;
  category: string;
  content: string;
  importance: number;
  created_at: string;
}
