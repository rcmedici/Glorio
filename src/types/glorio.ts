/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'client' | 'mentor' | 'admin';
export type ProcessType = 'grupo' | 'app' | 'individual';
export type SupportedLocale = 'pt-BR' | 'en-US' | 'es-ES';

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
  preferred_locale?: SupportedLocale;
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
  anamneseCompleted?: boolean;
  currentJourneyStep?: number;
  journey_stage_v2?: 1 | 2 | 3 | 4 | 5;
  cycle_completed_count?: number;
  metanoia_verified_at?: string;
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
  treino_ativacao: boolean;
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
  foco_manha?: number;
  foco_tarde?: number;
  foco_noite?: number;
  conversa_esposa: boolean;
  tempo_filhos: boolean;
  banho_higiene: boolean;
  zero_telas_1h: boolean;
  quarto_escuro_fresco: boolean;
  oracao_leito: boolean;
  qualificacao_dia: number;
  retrospectiva: string;
  audit: string;
  biblical_understanding?: string;
  reprocessing_result?: string;
  day_reflection?: string;
  emotions_difficulties?: string;
  evitar?: string;
  promover?: string;
  vitorias_dia?: string;
  pontos_melhor?: string;
  horario_acordar?: string;
  horario_dormir?: string;
  wake_time?: string;
  sleep_time?: string;
  caffeine_delay_90m?: boolean;
  knee_reprocessing_prayer?: boolean;
  warm_light_night?: boolean;
  cool_room_rem?: boolean;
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

export interface SystemSettingsModel {
  id?: string;
  platform_name: string;
  min_energy: string;
  water_goal: string;
  public_signup: boolean;
  whatsapp_support: string;
  terms_version: string;
  login_terms_notice: string;
  terms_modal_text: string;
  store_ios_url: string;
  store_android_url: string;
  amazon_book_url: string;
  app_subscription_url: string;
  mentorship_1_1_url: string;
}

export interface CrisisInteraction {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface CrisisRecord {
  id?: string;
  user_id: string;
  log_date: string; // YYYY-MM-DD
  status: 'ocorrida' | 'preparacao';
  breath_cycles_completed: number;
  description: string;
  ai_interactions: CrisisInteraction[];
  interactions_count: number;
  current_step?: 1 | 2 | 3 | 4;
  completion_status?: 'interrompida' | 'concluida' | 'em_andamento';
  ai_command?: string;
  post_execution_feedback?: string;
  post_execution_state?: number;
  completed_at?: string;
  aborted_at?: string;
  created_at: string;
}

export interface ShareCardSnapshot {
  id: string;
  user_id: string;
  stage_number: number;
  stage_name: string;
  patente: string;
  nivel: number;
  victory_text: string;
  next_challenge_text: string;
  verse_text: string;
  verse_ref: string;
  corpo: { baseline: number; current: number };
  mente: { baseline: number; current: number };
  espirito: { baseline: number; current: number };
  streak_days: number;
  adherence_pct: number;
  created_at: string;
}

export interface InviteModel {
  id?: string;
  full_name: string;
  email: string;
  modality: 'individual' | 'grupo' | 'app';
  group_id?: string;
  status: 'pending' | 'accepted';
  created_at: string;
}

export interface MentorSlotModel {
  id?: string;
  mentor_id: string;
  day_label: string;
  time: string;
  status: 'available' | 'reserved';
  client_id?: string;
  client_name?: string;
  created_at: string;
}

export interface AnnualPurposeMedia {
  url: string;
  caption?: string;
  updated_at: string;
}

export interface MasterPlanObjective {
  id: string;
  title: string;
  smart_description: string;
  category: string;
  dependency: string;
  protection: string;
  acceleration: string;
  completed: boolean;
}

export interface MasterPlanGoal {
  id: string;
  title: string;
  target_value: number;
  current_value: number;
  unit: string;
  deadline: string;
  completed: boolean;
}

export interface MasterPlanTask {
  id: string;
  title: string;
  priority: 'alta' | 'media' | 'baixa';
  completed: boolean;
}

export interface AllianceTableArtifacts {
  fixed_cost: number;
  sanitization: string;
  peace_reserve: number;
  compensatory_cut: string;
}

export interface MasterPlanModel {
  id?: string;
  user_id: string;
  annual_purpose_text: string;
  annual_purpose_media?: AnnualPurposeMedia;
  objectives: MasterPlanObjective[]; // up to 5
  goals: MasterPlanGoal[]; // up to 3
  tasks: MasterPlanTask[]; // up to 5
  alliance_artifacts: AllianceTableArtifacts;
  cycle_completed: boolean;
  metanoia_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface CycleReviewKpi {
  id?: string;
  user_id: string;
  cycle_number: number;
  review_date: string;
  adherence_score: number;
  energy_score: number;
  notes: string;
  created_at: string;
}

export interface GlorioPanelSnapshot {
  id?: string;
  user_id: string;
  panel_type: string;
  data: Record<string, any>;
  created_at: string;
}

export interface AnnouncementReadModel {
  id?: string;
  user_id: string;
  announcement_id: string;
  read_at: string;
}

export interface SupportMessageModel {
  id?: string;
  sender_id: string;
  sender_name: string;
  message: string;
  created_at: string;
}

export interface SupportTicketModel {
  id?: string;
  user_id: string;
  category: 'tecnico' | 'financeiro' | 'administrativo' | 'comercial';
  subject: string;
  status: 'open' | 'closed';
  messages: SupportMessageModel[];
  created_at: string;
  updated_at: string;
}

export type DecisionQuadrant = 'essencial' | 'importante' | 'relevante' | 'pendencia';

export interface WeeklyTaskItem {
  id: string;
  user_id: string;
  week_key: string;
  scheduled_date: string;
  quadrant: DecisionQuadrant;
  title: string;
  notes?: string;
  completed: boolean;
  completed_at?: string;
  carried_from_sunday?: boolean;
  goal_id?: string;
}

export interface SundayReviewRecord {
  id?: string;
  user_id: string;
  week_key: string;
  review_date: string;
  pending_tasks_count: number;
  replanned_notes: string;
  audit: string;
  created_at: string;
}

export interface LearningModuleItem {
  id: string;
  stage_number: number;
  age_range?: string;
  theme: string;
  explanatory_text: string;
  video_url?: string;
  opening_mode: 'modal' | 'fullscreen' | 'inline';
}

export interface LearningProgressRecord {
  id?: string;
  user_id: string;
  module_id: string;
  completed: boolean;
  completed_at?: string;
  updated_at: string;
}

export interface GroupSessionEventModel {
  id?: string;
  title: string;
  description: string;
  start_at_iso: string;
  end_at_iso: string;
  timezone: string;
  meet_url?: string;
  youtube_url?: string;
  status: 'scheduled' | 'live' | 'finished';
  updated_at: string;
}

export interface FixedScheduleRuleModel {
  id?: string;
  mentor_id: string;
  client_id?: string;
  day_of_week: string; // 'segunda', 'terca', etc.
  time: string; // 'HH:MM'
  timezone: string;
  active: boolean;
  created_at: string;
}

export interface Session1on1BookingModel {
  id?: string;
  mentor_id: string;
  client_id: string;
  scheduled_start_iso: string;
  scheduled_end_iso: string;
  timezone: string;
  meet_url?: string;
  calendar_event_id?: string;
  status: 'scheduled' | 'cancelled' | 'completed';
  reprocessing_phase: '3P' | '1P';
  created_at: string;
}

export interface SessionTranscriptIngestModel {
  id?: string;
  session_id?: string;
  mentor_id: string;
  client_id: string;
  transcript_text: string;
  summary?: string;
  organizer_id: string;
  created_at: string;
}







