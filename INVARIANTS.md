# INVARIANTS.md - Contrato Curto de Invariantes para Prompts Futuros

## 1. UI / UX & Design System
- **Padrão de Modais Full-Screen**: Telas secundárias, abas e modais de inspeção devem usar `fixed inset-0 z-50 w-screen h-dvh overflow-y-auto bg-[#0D0E12] light:bg-[#FAF9F6]`.
- **Cabeçalho Fixo & Fechar**: Barra superior fixa com título em letras maiúsculas/tracking (`#14161C` / `#F8F9FA`) e botão **Fechar ×** retornando à tela anterior/principal.
- **Proibição de Nativos**: Proibido estritamente o uso de `window.alert()`, `window.confirm()` ou `prompt()`. Utilizar feedbacks inline, modais ou banners de notificação customizados.
- **Limpeza de Recursos**: Parar obrigatoriamente áudios, narrações (`stopNarration`, `screenReaderTts.stopScreenReader()`) e timers ao desmontar componentes ou fechar modais.
- **Estética Córtex Limpo (Obsidian & Gold)**: Fundo `#0D0E12`, superfície `#14161C`, elevado `#1C1F26`, borda `#2A2E39`, dourado `#C59B27`, subtítulo `#CDAE83`, texto `#F8FAFC`. Fontes: Montserrat (títulos) e Inter (corpo). Touch targets mínimo 44px.

## 2. Domínio & Linguagem
- **Vocabulário Restrito (Proibido)**: "clínico", "terapia", "terapeuta", "paciente", "consultório", "alta clínica".
- **Vocabulário Obrigatório**: "Restaurador/Mentor", "Cliente/Aluno/Homem", "Engenharia Comportamental", "Reprocessamento Emocional", "Alta Definitiva".
- **Escala MEG & Travas**: Respeitar a escala MEG, ausência de jargão clínico em textos visíveis, e rigor técnico nas Pranchetas e Trilha Bíblica.

## 3. Segurança & Dados
- **Isolamento Estrito**: Garantir acesso estrito por dono (`user_id`), vínculo de mentor (`mentor_id`) ou grupo (`group_ids`), com checagens no cliente e em `firestore.rules`.
- **Imutabilidade de Logs**: `audit_logs` e `error_logs` são de escrita restrita e leitura exclusiva por administradores, com proteção contra recursão infinita e guards de autenticação.
- **Política Null/Empty-by-Default**: Campos novos nascem vazios (`''`), `null` ou `false`. Uso de `setDoc(..., { merge: true })` com `stripUndefinedDeep()`.

## 4. Governança de Mudança
- **Escopo Fechado por Prompt**: Alterar apenas os arquivos solicitados no prompt. Proibido mexer em arquivos fora do escopo (ex: `server.ts`, `firestore.rules`, `src/App.tsx`) quando delimitado.
- **Versão Única & Critério de Aceite**: Manter coerência estrutural no PWA GLORIO v4.0. Validar sempre com `compile_applet` e build limpo antes da entrega.
