# SPEC.md - Especificação Funcional e de Dados AS IS

## 1. Visão e Papéis / Modalidades
- **Arquitetura Geral**: PWA de engenharia comportamental, reprocessamento emocional e autogoverno (GLORIO v4.0) desenvolvido em React 18, TypeScript, Tailwind CSS e Firebase (Auth + Firestore).
- **Papéis de Usuário (`roles`)**:
  - `client` (Aluno/Cliente): Consome trilhas, preenche logs diários, pranchetas, agenda mentorias, acessa central de suporte e inteligência de jornada.
  - `mentor` (Restaurador/Mentor): Gerencia grupos, cadastra novas pessoas/gera convites, inspeciona alunos (visão maximizada de 3 abas), agenda horários, responde chamados de suporte.
  - `admin` (Administrador): Possui acesso total a configurações globais, definições de sistema, auditoria e gerenciamento de papéis.
- **Modalidades de Acesso**:
  - `grupo`: Vinculado a grupos/times geridos por mentores.
  - `app`: Acesso autônomo baseado em aplicativo/trilhas.
  - `individual` (1:1): Atendimento individual com agendamento de mentorias.
- **Acúmulo de Papéis & Acesso**: Um usuário pode acumular múltiplos papéis (ex: `['client', 'mentor']` ou `['admin']`). O acesso é validado por regras no Firestore (`firestore.rules`) e verificação de perfil no cliente.

## 2. Mapa de Telas e Navegação
- **Tela de Autenticação (`AuthScreen.tsx`)**: Login com Google (`signInWithPopup`), aceitação de termos (`TermsModal.tsx`).
- **Configuração de Perfil (`ProfileSetupScreen.tsx`)**: Preenchimento obrigatório de dados cadastrais, modalidade e grupo se não completado (`profile_completed`).
- **Navegação Principal do Aluno (`App.tsx`)**:
  - **Menu Lateral (Slide-over)**: Agrupado em 3 seções (`Perfil`, `Painel/Config.`, `Aprenda/Suporte`) + rodapé de versão e logout.
  - **Abas Inferiores / Principais (`Hoje`, `Jornada`, `Pranchetas`, `Hub`)**:
    - **Hoje (`TodayScreen.tsx`)**: Acompanhamento diário, batimentos/respiração de emergência (`EmergencyBreathModal.tsx`), momentos diários, tarefas semanais.
    - **Jornada**: Trilha Bíblica Contínua (`BiblicalTrailScreen.tsx`), Pranchetas de Decisão (`WeeklyDecisionMatrixScreen.tsx`), Avaliação Estágio 3, Painel GLORIO (`GlorioPanelScreen.tsx`).
    - **Hub (`MensagensScreen.tsx`, `SessoesScreen.tsx`, etc.)**: Lista cronológica de comunicados e respostas de suporte (sem botão de novo chamado direto na barra superior).
    - **Suporte (`SuporteScreen.tsx`)**: Sistema dedicado de chamados de suporte (técnico, financeiro, administrativo, comercial) acessado pelo menu lateral.
- **Painel do Mentor (`MentorDashboard.tsx`)**:
  - Abas: `Alunos` (tabela de gestão e inspeção de usuários com tela maximizada em 3 abas: **HOJE**, **JORNADA**, **PERFIL**), `Grupos` (`MentorGroupsManager.tsx`), `Agenda 1:1`, `Gerar Convite`, `Configurações`.
  - Removido: Aba "Chamados" do painel de mentor, botão de relatório de IA e cabeçalhos duplicados.

## 3. Funcionalidades por Módulo
- **Preenchimento Diário (`daily_logs`)**: Registro de sono, energia, água, estado emocional. Validação de payload e tratamento de erros offline/online.
- **Trilha Bíblica (`BiblicalTrailScreen.tsx`)**: Exibição da faixa etária atual do usuário (derivada de `timeline_blocks` + `birth_date`), texto bíblico completo sem truncamento (com suporte a `locale` pt-BR/en-US/es-ES) e análise de necessidades básicas fundamentais.
- **Respiração de Emergência & Momentos**: Áudio integrado / narração com controle de parada ao fechar modais (`stopNarration`, `screenReaderTts`).
- **Chamados de Suporte (`SuporteScreen.tsx`)**: Abertura de novos chamados com categoria, assunto e mensagem inicial. Envio de réplicas, fechamento e reabertura com confirmações inline (proibido `alert()` / `confirm()` nativos).
- **Inspeção de Aluno (Mentor)**: Tela maximizada com cabeçalho fixo, botão Fechar ×, e 3 abas obrigatórias (**HOJE**, **JORNADA**, **PERFIL**), além de reset de jornada com confirmação inline.

## 4. Entidades e Campos (Modelos Principais)
- **`UserProfile`**: `id`, `email`, `full_name`, `nickname`, `roles` (array), `modalidade` ('grupo' | 'app' | 'individual'), `group_ids` (array), `mentor_id`, `profile_completed` (boolean), `birth_date`, `created_at`.
- **`SupportTicketModel`**: `id`, `user_id`, `category` ('tecnico' | 'financeiro' | 'administrativo' | 'comercial'), `subject`, `status` ('open' | 'closed'), `messages` (array de `SupportMessageModel`), `created_at`, `updated_at`.
- **`GroupModel`**: `id`, `name`, `active` (boolean), `created_at`.
- **`InviteModel`**: `id`, `email`, `role`, `modalidade`, `group_id`, `created_at`, `used`.

## 5. Persistência e Integrações
- **Banco de Dados**: Firebase Firestore (`ai-studio-glorio-88f48c73-7f1d-4d26-b4a1-0384b1da88d6`).
- **Coleções Firestore**: `users`, `support_tickets`, `push_notifications`, `announcements`, `announcement_reads`, `groups`, `invites`, `daily_logs`, `moments`, `timeline_blocks`, `timeline_years`, `worksheets`, `crises`, `journey_cards`, `ai_memory_nodes`, `weekly_tasks`, `master_plans`, `cycle_kpis`, `biblical_logs`, `sunday_reviews`, `learning_progress`, `group_sessions`, `system_settings`, `ai_configs`, `audit_logs`, `error_logs`, `mentor_slots`, `fixed_schedules`, `session_transcripts`, `session_1on1_bookings`.
- **Segurança de Acesso (`firestore.rules`)**: Regras em v2 com validações por `isSignedIn()`, `isOwnerOrMentorOf(uid)`, `isAdmin()`, `isMentor()`, e imutabilidade de `audit_logs` e `error_logs`.
- **APIs & Logs**: Rotas auxiliares no cliente (`saveDocument`, `queryDocuments`, `logAuditEvent`, `logErrorEvent`). Sem rotas Express complexas (`server.ts` atua como middleware Vite).

## 6. Divergências AS IS
- **Implementado**: Fluxos completos de aluno e mentor, isolamento por vínculo/grupo, sistema de chamados de suporte isolado do chat de avisos, tela de trilha bíblica otimizada por faixa etária, regras de segurança do Firestore corrigidas e implantadas.
- **Pendente/Em evolução**: Expansão de relatórios automatizados de IA (mantidos estruturados via prompts e configs em `ai_configs`), suporte a múltiplos idiomas adicionais além do pt-BR padrão.
