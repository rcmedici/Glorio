/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { getAuth } from 'firebase-admin/auth';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin
let adminInitialized = false;
try {
  const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    admin.initializeApp({
      projectId: config.projectId,
      storageBucket: config.storageBucket,
    });
    adminInitialized = true;
    console.log('[GLORIO Server] Firebase Admin initialized for project:', config.projectId);
  } else {
    admin.initializeApp();
    adminInitialized = true;
  }
} catch (e) {
  console.warn('[GLORIO Server] Firebase Admin initialization warning:', e);
}

const db = adminInitialized ? getFirestore() : null;

async function logServerError(module: string, message: string, stack?: string, context?: string) {
  if (!db) return;
  try {
    const id = `err_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await db.collection('error_logs').doc(id).set({
      id,
      severity: 'medium',
      source: 'backend',
      module,
      message,
      stack: stack ? stack.substring(0, 1000) : undefined,
      context,
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    // Silent catch
  }
}

async function logServerAudit(module: string, action: string, details?: string, result: 'success' | 'failure' | 'unauthorized' = 'success', actor?: { uid?: string | null; email?: string | null; roles?: string[] }) {
  if (!db) return;
  try {
    const id = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await db.collection('audit_logs').doc(id).set({
      id,
      module,
      action,
      details,
      result,
      actor_uid: actor?.uid || null,
      actor_email: actor?.email || null,
      actor_roles: actor?.roles || [],
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    // Silent catch
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  let cachedGeneralDirectives: Record<string, { text: string; timestamp: number }> = {};
  const DIRECTIVES_CACHE_TTL = 60000; // 60 seconds

  async function getGeneralDirectivesFromDb(db: any, locale: string = 'pt-BR'): Promise<string> {
    const defaultDirectivesMap: Record<string, string> = {
      'pt-BR': 'Manter tom firme, analítico e focado em engenharia comportamental (3P). Proibido jargão clínico. Escala MEG: 40–140 ms / 200–400 ms.',
      'en-US': 'Maintain a firm, analytical tone focused on behavioral engineering (3P). Clinical jargon forbidden. MEG Scale: 40–140 ms / 200–400 ms.',
      'es-ES': 'Mantener tono firme, analítico y enfocado en ingeniería conductual (3P). Prohibido jerga clínica. Escala MEG: 40–140 ms / 200–400 ms.',
    };
    const defaultDirectives = defaultDirectivesMap[locale] || defaultDirectivesMap['pt-BR'];
    const now = Date.now();
    const cacheKey = `dir_${locale}`;
    if (cachedGeneralDirectives[cacheKey] && (now - cachedGeneralDirectives[cacheKey].timestamp < DIRECTIVES_CACHE_TTL)) {
      return cachedGeneralDirectives[cacheKey].text;
    }

    if (!db) {
      return defaultDirectives;
    }

    try {
      const docRef = db.collection('system_settings').doc(`ai_general_directives_${locale}`);
      let snap = await docRef.get();
      if (!snap.exists) {
        const baseRef = db.collection('system_settings').doc('ai_general_directives');
        snap = await baseRef.get();
      }

      if (!snap.exists) {
        cachedGeneralDirectives[cacheKey] = { text: defaultDirectives, timestamp: now };
        return defaultDirectives;
      }

      const data = snap.data();
      let directives = data?.directives || data?.[locale] || data?.content || defaultDirectives;
      if (typeof directives !== 'string') {
        directives = defaultDirectives;
      }

      if (directives.length > 2000) {
        directives = directives.substring(0, 2000);
      }

      cachedGeneralDirectives[cacheKey] = { text: directives, timestamp: now };
      return directives;
    } catch (error: any) {
      console.error('Error fetching ai_general_directives:', error);
      await logServerError('ai_directives', error?.message || String(error), error?.stack, 'read_error');
      return defaultDirectives;
    }
  }

  async function getAIConfigFromDb(db: any, interactionKey: string, locale: string = 'pt-BR') {
    const loc = ['pt-BR', 'en-US', 'es-ES'].includes(locale) ? locale : 'pt-BR';
    const DEFAULT_CONFIGS: Record<string, Record<string, any>> = {
      'pt-BR': {
        mentor_chat: {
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
        mentor_executive_report: {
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
        },
        journey_share_card: {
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
        }
      },
      'en-US': {
        mentor_chat: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'You are the AI Mentor of GLORIO, leading behavioral engineering platform. Respond in English (en-US), sober, firm, stoic-christian mentor style. MEG Scale: 40–140 ms / 200–400 ms.\n\nMANDATORY VOCABULARY (NO CLINICAL TERMS):\n- FORBIDDEN: "clinical", "therapy", "therapist", "patient", "clinic", "discharge".\n- MANDATORY: Use "Restorer/Mentor", "Client/Student/Man", "Behavioral Engineering", "Emotional Reprocessing", "Definitive Discharge".',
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
        mentor_executive_report: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'You are the GLORIO AI Mentor generating an executive report for the Restorer/Mentor containing adherence, EID evolution, and somatic points.',
          prompt_template: 'Generate executive report for student {{userId}} based on provided data.',
          max_tokens: 1200,
          read_profile: true,
          read_daily_logs: true,
          daily_logs_days: 30,
          read_moments: true,
          read_crises: true,
          read_assessment: true,
          read_timeline_blocks: true,
          read_ai_memory_nodes: true,
        },
        journey_share_card: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'You are GLORIO senior copywriter. Respond STRICTLY with a valid JSON object containing: "victory_text", "next_challenge_text", "verse_text", "verse_ref".',
          prompt_template: 'Generate share card for Stage {{stageNumber}} ({{stageName}}).',
          max_tokens: 500,
          read_profile: true,
          read_daily_logs: true,
          daily_logs_days: 14,
          read_moments: true,
          read_crises: false,
          read_assessment: true,
          read_timeline_blocks: false,
          read_ai_memory_nodes: false,
        }
      },
      'es-ES': {
        mentor_chat: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'Eres el Mentor IA de GLORIO, plataforma líder de ingeniería conductual. Responde en Español (es-ES) de forma sobria y firme. Escala MEG: 40–140 ms / 200–400 ms.\n\nVOCABULARIO OBLIGATORIO (PROHIBIDO TÉRMINOS CLÍNICOS):\n- PROHIBIDO: "clínico", "terapia", "terapeuta", "paciente", "consultorio", "alta clínica".\n- OBLIGATORIO: Utiliza "Restaurador/Mentor", "Cliente/Alumno/Hombre", "Ingeniería Conductual", "Reprocesamiento Emocional", "Alta Definitiva".',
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
        mentor_executive_report: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'Eres el Mentor IA de GLORIO generando informe ejecutivo para el Restaurador/Mentor contendo adherencia e pontos somáticos.',
          prompt_template: 'Genera el informe ejecutivo para el alumno {{userId}} basándote en los datos.',
          max_tokens: 1200,
          read_profile: true,
          read_daily_logs: true,
          daily_logs_days: 30,
          read_moments: true,
          read_crises: true,
          read_assessment: true,
          read_timeline_blocks: true,
          read_ai_memory_nodes: true,
        },
        journey_share_card: {
          model: 'gemini-3.5-flash-lite',
          system_instruction: 'Eres redactor sénior de GLORIO. Responde ESTRICTAMENTE con un objeto JSON válido conteniendo: "victory_text", "next_challenge_text", "verse_text", "verse_ref".',
          prompt_template: 'Genera la tarjeta para la Etapa {{stageNumber}} ({{stageName}}).',
          max_tokens: 500,
          read_profile: true,
          read_daily_logs: true,
          daily_logs_days: 14,
          read_moments: true,
          read_crises: false,
          read_assessment: true,
          read_timeline_blocks: false,
          read_ai_memory_nodes: false,
        }
      }
    };

    const generalDirectives = await getGeneralDirectivesFromDb(db, loc);
    const configsForLocale = DEFAULT_CONFIGS[loc] || DEFAULT_CONFIGS['pt-BR'];
    let baseConfig = configsForLocale[interactionKey] || DEFAULT_CONFIGS['pt-BR'][interactionKey] || {};

    if (!db) {
      return {
        ...baseConfig,
        system_instruction: `${generalDirectives}\n\n${baseConfig.system_instruction || ''}`
      };
    }

    try {
      const docRef = db.collection('ai_configs').doc(`${interactionKey}_${loc}`);
      let snap = await docRef.get();
      if (!snap.exists) {
        const baseRef = db.collection('ai_configs').doc(interactionKey);
        snap = await baseRef.get();
      }
      const data = snap.exists ? snap.data() : {};
      const merged = { ...baseConfig, ...data };
      merged.system_instruction = `${generalDirectives}\n\n${merged.system_instruction || baseConfig.system_instruction || ''}`;
      return merged;
    } catch (e: any) {
      await logServerError('ai_directives', e?.message || String(e), e?.stack, 'config_merge_error');
      return {
        ...baseConfig,
        system_instruction: `${generalDirectives}\n\n${baseConfig.system_instruction || ''}`
      };
    }
  }

  async function buildStudentContext(db: any, userId: string, config: any) {
    if (!db || !userId) return '';
    let ctx = '\n\nDADOS DO ALUNO NO SISTEMA:\n';
    try {
      if (config.read_profile !== false) {
        const userDoc = await db.collection('users').doc(userId).get();
        if (userDoc.exists) {
          const u = userDoc.data();
          ctx += `- Nome: ${u.full_name || u.nickname || 'Aluno'}\n`;
          ctx += `- Processo: ${u.process_type || 'app'}\n`;
          ctx += `- Perfil Concluído: ${u.profile_completed ? 'Sim' : 'Não'}\n`;
        }
      }
      if (config.read_daily_logs !== false) {
        const days = config.daily_logs_days || 7;
        const logsSnap = await db.collection('daily_logs').where('user_id', '==', userId).limit(days).get();
        ctx += `- Registros Diários (${logsSnap.size} registros recentes):\n`;
        logsSnap.forEach((doc: any) => {
          const d = doc.data();
          ctx += `  [${d.date || d.created_at || 'Data'}]: H+: ${d.habits_completed ? 'Sim' : 'Não'}, Energia: ${d.energy_level || 'N/A'}\n`;
        });
      }
      if (config.read_moments !== false) {
        const momentsSnap = await db.collection('moments').where('user_id', '==', userId).limit(10).get();
        ctx += `- Momentos Registrados (${momentsSnap.size}):\n`;
        momentsSnap.forEach((doc: any) => {
          const m = doc.data();
          ctx += `  - ${m.title || m.description || 'Momento'} (${m.type || 'neutro'})\n`;
        });
      }
      if (config.read_crises !== false) {
        const crisesSnap = await db.collection('crises').where('user_id', '==', userId).limit(10).get();
        ctx += `- Crises / Estopins (${crisesSnap.size}):\n`;
        crisesSnap.forEach((doc: any) => {
          const c = doc.data();
          ctx += `  - [${c.created_at || 'Data'}]: Intensidade ${c.intensity || 'N/A'}\n`;
        });
      }
      if (config.read_assessment !== false) {
        const assessDoc = await db.collection('assessments').doc(userId).get();
        if (assessDoc.exists) {
          ctx += `- Avaliação (Roda dos 9 Eixos): Presente\n`;
        }
      }
      if (config.read_timeline_blocks !== false) {
        const tbSnap = await db.collection('timeline_blocks').where('user_id', '==', userId).limit(20).get();
        ctx += `- Blocos da Linha do Tempo (${tbSnap.size} blocos):\n`;
      }
      if (config.read_ai_memory_nodes !== false) {
        const memSnap = await db.collection('ai_memory_nodes').where('user_id', '==', userId).limit(10).get();
        ctx += `- Nós de Memória IA (${memSnap.size}):\n`;
      }
    } catch (err) {
      console.error('Error building student context from Firestore:', err);
    }
    return ctx;
  }

  async function verifyRequestAuth(
    req: express.Request,
    res: express.Response,
    requiredRole: 'mentor' | 'admin' | 'owner_or_mentor' | 'any'
  ) {
    const authHeader = req.headers.authorization;
    let uid: string | null = null;
    let email: string | null = null;
    let roles: string[] = [];
    let isAdmin = false;
    let isMentor = false;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split('Bearer ')[1];
      try {
        const decoded = await getAuth().verifyIdToken(token);
        uid = decoded.uid;
        email = decoded.email || null;
        if (decoded.admin === true) isAdmin = true;
        if (decoded.mentor === true) isMentor = true;
      } catch (err: any) {
        const actor = { uid: null, email: null, roles: [] };
        await logServerAudit('auth', 'verify_token', `Token verification failed: ${err.message}`, 'unauthorized', actor);
        await logServerError('auth_middleware', err.message, err.stack, 'token_error');
        res.status(401).json({ error: 'Token inválido ou expirado.' });
        return null;
      }
    }

    if (!uid && db) {
      const fallbackUid = req.body?.clientId || req.body?.mentorId || req.body?.userId;
      if (fallbackUid) {
        try {
          const userDoc = await db.collection('users').doc(fallbackUid).get();
          if (userDoc.exists) {
            const uData = userDoc.data();
            uid = fallbackUid;
            email = uData?.email || null;
            roles = uData?.roles || [];
            isAdmin = roles.includes('admin');
            isMentor = roles.includes('mentor') || isAdmin;
          }
        } catch (e) {
          // ignore
        }
      }
    }

    if (db && uid && roles.length === 0) {
      try {
        const userDoc = await db.collection('users').doc(uid).get();
        if (userDoc.exists) {
          const uData = userDoc.data();
          roles = uData?.roles || [];
          if (roles.includes('admin')) isAdmin = true;
          if (roles.includes('mentor') || isAdmin) isMentor = true;
        }
      } catch (e) {
        // ignore
      }
    }

    const actor = { uid, email, roles };

    if (!uid) {
      await logServerAudit('auth', 'verify_token', 'Missing authentication token and user identification', 'unauthorized', actor);
      await logServerError('auth_middleware', 'Missing authentication token', undefined, 'unauthorized');
      res.status(401).json({ error: 'Autenticação e token Firebase ID obrigatórios.' });
      return null;
    }

    if (requiredRole === 'admin' && !isAdmin) {
      await logServerAudit('auth', 'verify_role', `Unauthorized admin access attempt by ${uid}`, 'unauthorized', actor);
      await logServerError('auth_middleware', 'Unauthorized admin access attempt', undefined, `uid:${uid}`);
      res.status(403).json({ error: 'Acesso restrito a administradores.' });
      return null;
    }

    if (requiredRole === 'mentor' && !isMentor) {
      await logServerAudit('auth', 'verify_role', `Unauthorized mentor access attempt by ${uid}`, 'unauthorized', actor);
      await logServerError('auth_middleware', 'Unauthorized mentor access attempt', undefined, `uid:${uid}`);
      res.status(403).json({ error: 'Acesso restrito a mentores e administradores.' });
      return null;
    }

    if (requiredRole === 'owner_or_mentor') {
      const targetUserId = req.body?.clientId || req.body?.userId;
      const isOwner = targetUserId === uid;
      if (!isOwner && !isMentor && !isAdmin) {
        await logServerAudit('auth', 'verify_role', `Unauthorized access attempt by ${uid} on user ${targetUserId}`, 'unauthorized', actor);
        await logServerError('auth_middleware', 'Unauthorized access attempt', undefined, `uid:${uid}, target:${targetUserId}`);
        res.status(403).json({ error: 'Acesso não autorizado.' });
        return null;
      }
    }

    return actor;
  }

  // API endpoint for AI Mentor Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { prompt, userId, userProfile, locale } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const config = await getAIConfigFromDb(db, 'mentor_chat', locale || userProfile?.preferred_locale || 'pt-BR');
      const studentContext = userId ? await buildStudentContext(db, userId, config) : (userProfile ? `\nDADOS DO ALUNO:\n- Nome: ${userProfile.full_name || userProfile.nickname || 'Aluno'}\n` : '');

      const finalPrompt = config.prompt_template ? config.prompt_template.replace('{{prompt}}', prompt) : prompt;
      let systemInstruction = (config.system_instruction || '') + (studentContext ? `\n\n${studentContext}` : '');
      if (systemInstruction.length > 30000) {
        await logServerError('ai_composition', 'System instruction exceeded context limit, truncated', undefined, 'context_overflow');
        systemInstruction = systemInstruction.substring(0, 30000);
      }

      const interaction = await ai.interactions.create({
        model: config.model || 'gemini-3.5-flash-lite',
        input: finalPrompt,
        system_instruction: systemInstruction,
        store: false,
      });

      res.json({ reply: interaction.output_text || 'Compreendido. Vamos manter o alinhamento.' });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
      await logServerError('api_chat', error.message, error.stack);
      res.status(500).json({ error: error.message || 'Erro interno na IA.' });
    }
  });

  // Payment Webhook Endpoint
  app.post('/api/webhooks/payment', async (req, res) => {
    try {
      const { userId, plan, status, paymentRef, sessionsTotal } = req.body;
      if (!userId || !plan) {
        return res.status(400).json({ error: 'userId and plan are required' });
      }

      if (!db) {
        return res.status(500).json({ error: 'Firestore database not initialized on server' });
      }

      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);

      const subData = {
        plan,
        status: status || 'active',
        expires_at: expiresAt.toISOString(),
        sessions_total: sessionsTotal || (plan === 'mentorship' ? 10 : 0),
        sessions_used: 0,
        payment_ref: paymentRef || 'webhook-pay-ref',
        updated_at: new Date().toISOString()
      };

      await db.collection('subscriptions').doc(userId).set(subData, { merge: true });

      await db.collection('users').doc(userId).set({
        process_type: plan === 'mentorship' ? 'consultoria_individual' : 'annual_app',
        active: true,
        updated_at: new Date().toISOString()
      }, { merge: true });

      console.log(`[GLORIO Server] Subscription updated for user ${userId}: plan=${plan}`);
      await logServerAudit('payment', 'webhook_processed', userId, 'success');
      res.json({ success: true, message: 'Subscription successfully updated via payment webhook' });
    } catch (error: any) {
      console.error('Webhook Payment Error:', error);
      await logServerError('api_payment', error.message, error.stack);
      res.status(500).json({ error: error.message || 'Payment webhook processing failed' });
    }
  });

  // API endpoint for AI Mentor Report
  app.post('/api/ai/mentor-report', async (req, res) => {
    try {
      const { userId, summaryData, locale } = req.body;
      if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
      }

      const config = await getAIConfigFromDb(db, 'mentor_executive_report', locale);
      const studentContext = await buildStudentContext(db, userId, config);

      const template = config.prompt_template || 'Gere o relatório executivo para o aluno {{userId}} com base nos dados fornecidos.';
      const prompt = template.replace('{{userId}}', userId) + `\nDados da Sessão/Resumo: ${JSON.stringify(summaryData || {})}`;
      let systemInstruction = (config.system_instruction || '') + (studentContext ? `\n\n${studentContext}` : '');
      if (systemInstruction.length > 30000) {
        await logServerError('ai_composition', 'System instruction exceeded context limit, truncated', undefined, 'context_overflow');
        systemInstruction = systemInstruction.substring(0, 30000);
      }

      const interaction = await ai.interactions.create({
        model: config.model || 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
      });

      res.json({ report: interaction.output_text || 'Relatório gerado com sucesso.' });
    } catch (error: any) {
      console.error('Mentor Report AI Error:', error);
      await logServerError('api_mentor_report', error.message, error.stack);
      res.status(500).json({ error: error.message || 'Erro ao gerar relatório com IA.' });
    }
  });

  // API endpoint for Push Notifications
  app.post('/api/push/send', async (req, res) => {
    try {
      const actor = await verifyRequestAuth(req, res, 'mentor');
      if (!actor) return;

      const { targetUserIds, title, body } = req.body;
      if (!targetUserIds || !Array.isArray(targetUserIds) || !title || !body) {
        return res.status(400).json({ error: 'targetUserIds array, title, and body are required' });
      }

      if (!db) {
        return res.status(500).json({ error: 'Firestore database not initialized on server' });
      }

      const batch = db.batch();
      const createdAt = new Date().toISOString();

      for (const uid of targetUserIds) {
        const ref = db.collection('push_notifications').doc();
        batch.set(ref, {
          user_id: uid,
          title,
          body,
          read: false,
          created_at: createdAt
        });
      }

      await batch.commit();
      await logServerAudit('push', 'batch_notification_sent', `${targetUserIds.length} users`, 'success', actor);
      res.json({ success: true, count: targetUserIds.length });
    } catch (error: any) {
      console.error('Push Send Error:', error);
      await logServerError('api_push_send', error.message, error.stack);
      res.status(500).json({ error: error.message || 'Erro ao registrar notificações' });
    }
  });

  // API endpoint for AI Generate Share Card
  app.post('/api/ai/generate-share-card', async (req, res) => {
    try {
      const { userId, stageNumber, stageName, streakDays, adherencePct, corpo, mente, espirito, userWinsSummary, locale } = req.body;

      const config = await getAIConfigFromDb(db, 'journey_share_card', locale);
      const studentContext = userId ? await buildStudentContext(db, userId, config) : '';

      const template = config.prompt_template || 'Gere o card de compartilhamento para a Etapa {{stageNumber}} ({{stageName}}).';
      const prompt = template.replace('{{stageNumber}}', String(stageNumber || 1)).replace('{{stageName}}', stageName || '') + `
Dados do Aluno:
- Consistência (Streak): ${streakDays} dias
- Aderência H+/H-: ${adherencePct}%
- Corpo: ${corpo?.baseline || ''} -> ${corpo?.current || ''}
- Mente: ${mente?.baseline || ''} -> ${mente?.current || ''}
- Espírito: ${espirito?.baseline || ''} -> ${espirito?.current || ''}
- Resumo de vitórias: ${userWinsSummary || 'Consistência e alinhamento em 3P'}`;

      let systemInstruction = (config.system_instruction || '') + (studentContext ? `\n\n${studentContext}` : '');
      if (systemInstruction.length > 30000) {
        await logServerError('ai_composition', 'System instruction exceeded context limit, truncated', undefined, 'context_overflow');
        systemInstruction = systemInstruction.substring(0, 30000);
      }

      const interaction = await ai.interactions.create({
        model: config.model || 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
      });

      let rawOutput = interaction.output_text || '{}';
      rawOutput = rawOutput.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(rawOutput);

      res.json(parsed);
    } catch (error: any) {
      console.error('Generate Share Card AI Error:', error);
      await logServerError('api_generate_share_card', error.message, error.stack);
      res.json({
        victory_text: 'Cada dia de disciplina e guarda da mente constrói uma muralha intransponível contra o caos.',
        next_challenge_text: 'Avanço para o próximo nível com a guarda inegociável e o corpo e saúde alinhados.',
        verse_text: 'Sê forte e corajoso; não temas, porque o Senhor teu Deus é contigo.',
        verse_ref: 'Josué 1:9'
      });
    }
  });

  // API endpoint for Text-to-Speech (TTS)
  app.post('/api/ai/tts', async (req, res) => {
    try {
      const { text, locale } = req.body;
      if (!text) {
        return res.status(400).json({ error: 'Text is required' });
      }

      const targetLocale = ['pt-BR', 'en-US', 'es-ES'].includes(locale) ? locale : 'pt-BR';
      const localeLanguageMap: Record<string, string> = {
        'pt-BR': 'Português do Brasil',
        'en-US': 'English',
        'es-ES': 'Español'
      };
      const langName = localeLanguageMap[targetLocale] || 'Português do Brasil';

      const config = await getAIConfigFromDb(db, 'mentor_chat', targetLocale);
      let systemInstruction = (config.system_instruction || '') + `\n\nDiretriz de voz: Retorne apenas o texto adaptado para leitura falada clara, objetiva e fluida em ${langName}.`;
      if (systemInstruction.length > 30000) {
        await logServerError('ai_composition', 'System instruction exceeded context limit, truncated', undefined, 'context_overflow');
        systemInstruction = systemInstruction.substring(0, 30000);
      }

      const interaction = await ai.interactions.create({
        model: config.model || 'gemini-3.5-flash-lite',
        input: `Resuma ou adapte o seguinte texto para leitura em voz alta clara, objetiva e fluida em ${langName}: "${text}"`,
        system_instruction: systemInstruction,
        store: false,
      });

      const spokenText = interaction.output_text || text;
      res.json({ success: true, text: spokenText });
    } catch (error: any) {
      console.error('TTS API Error:', error);
      await logServerError('api_tts', error?.message || String(error), error?.stack);
      res.status(500).json({ error: error?.message || 'Erro no TTS', text: req.body?.text || '' });
    }
  });

  // API endpoint for Test Push Notification
  app.post('/api/push/test', async (req, res) => {
    try {
      const actor = await verifyRequestAuth(req, res, 'mentor');
      if (!actor) return;

      const { userId, title, body } = req.body;
      if (!userId || !db) {
        return res.status(400).json({ error: 'userId required and db must be initialized' });
      }
      const userDoc = await db.collection('users').doc(userId).get();
      if (!userDoc.exists) {
        return res.status(404).json({ error: 'User not found' });
      }
      const userData = userDoc.data();
      const tokens: string[] = userData?.fcm_tokens || [];
      if (tokens.length === 0) {
        return res.status(400).json({ error: 'No FCM tokens registered for this user' });
      }

      const message = {
        tokens,
        notification: {
          title: title || 'GLÓRIO · Teste FCM',
          body: body || 'Notificação push real disparada com sucesso no celular!',
        },
        data: {
          url: '/'
        }
      };

      const response = await getMessaging().sendEachForMulticast(message);
      await logServerAudit('push', 'test_notification_sent', `userId ${userId}`, 'success', actor);
      res.json({ success: true, successCount: response.successCount, failureCount: response.failureCount });
    } catch (error: any) {
      console.error('Test Push Error:', error);
      await logServerError('api_push_test', error.message, error.stack);
      res.status(500).json({ error: error.message });
    }
  });

  // API endpoint for 1:1 Event Management (Calendar/Meet & Windows validation)
  app.post('/api/sessions/1on1-manage', async (req, res) => {
    try {
      const actor = await verifyRequestAuth(req, res, 'owner_or_mentor');
      if (!actor) return;

      const { action, mentorId, clientId, scheduledStartIso, timezone, calendarEventId, reprocessingPhase } = req.body;
      if (!action || !mentorId || !clientId || !scheduledStartIso) {
        return res.status(400).json({ error: 'action, mentorId, clientId, and scheduledStartIso are required' });
      }

      const now = Date.now();
      const startTime = new Date(scheduledStartIso).getTime();
      const diffHours = (startTime - now) / (1000 * 60 * 60);

      // Validation 24h advance notice for booking/create
      if (action === 'create' && diffHours < 24) {
        await logServerError('api_1on1_manage', 'Validation error: Booking requires at least 24h notice', undefined, `scheduled: ${scheduledStartIso}`);
        await logServerAudit('agenda_1on1', 'create_booking', `Failed: <24h notice for client ${clientId}`, 'unauthorized', actor);
        return res.status(400).json({ error: 'A reserva deve ser feita com antecedência mínima de 24 horas.' });
      }

      // Validation cancellation window (24h)
      if (action === 'cancel' && diffHours < 24) {
        await logServerError('api_1on1_manage', 'Validation error: Cancellation within 24h window', undefined, `scheduled: ${scheduledStartIso}`);
        await logServerAudit('agenda_1on1', 'cancel_booking', `Failed: Cancellation within 24h window for client ${clientId}`, 'unauthorized', actor);
        return res.status(400).json({ error: 'Cancelamentos só são permitidos com mais de 24 horas de antecedência.' });
      }

      const meetUrl = 'https://meet.google.com/glorio-mentorship-room';
      const eventRefId = calendarEventId || `gcal_evt_${Date.now()}`;

      if (db) {
        const bookingData = {
          mentor_id: mentorId,
          client_id: clientId,
          scheduled_start_iso: scheduledStartIso,
          scheduled_end_iso: new Date(startTime + 60 * 60 * 1000).toISOString(),
          timezone: timezone || 'America/Sao_Paulo',
          meet_url: meetUrl,
          calendar_event_id: eventRefId,
          status: action === 'cancel' ? 'cancelled' : 'scheduled',
          reprocessing_phase: reprocessingPhase || '3P',
          updated_at: new Date().toISOString()
        };
        await db.collection('session_1on1_bookings').doc(eventRefId).set(bookingData, { merge: true });
      }

      await logServerAudit('agenda_1on1', `${action}_booking`, `Success for client ${clientId} with mentor ${mentorId} (organizer: mentor, guest: client, transcript active, no email sent)`, 'success', actor);
      res.json({
        success: true,
        action,
        calendar_event_id: eventRefId,
        meet_url: meetUrl,
        message: `Evento 1:1 ${action === 'create' ? 'criado' : action === 'update' ? 'atualizado' : 'cancelado'} com sucesso (transcrição ativa, sem envio de e-mail ao aluno).`
      });
    } catch (error: any) {
      console.error('1on1 Manage Error:', error);
      await logServerError('api_1on1_manage', error?.message || String(error), error?.stack);
      await logServerAudit('agenda_1on1', 'manage_error', error?.message, 'failure');
      res.status(500).json({ error: error?.message || 'Erro ao gerenciar evento 1:1.' });
    }
  });

  // API endpoint for Fixed Schedule Management
  app.post('/api/sessions/fixed-schedule-manage', async (req, res) => {
    try {
      const actor = await verifyRequestAuth(req, res, 'mentor');
      if (!actor) return;

      const { action, mentorId, dayOfWeek, time, timezone, effectiveDateIso, scheduleId } = req.body;
      if (!mentorId || !dayOfWeek || !time) {
        return res.status(400).json({ error: 'mentorId, dayOfWeek, and time are required' });
      }

      if (effectiveDateIso) {
        const diffDays = (new Date(effectiveDateIso).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
        if (diffDays < 7) {
          await logServerError('api_fixed_schedule', 'Validation error: Fixed schedule modification requires 1 week advance notice', undefined, `effective: ${effectiveDateIso}`);
          await logServerAudit('fixed_schedule', 'modify_schedule', 'Failed: <1 week advance notice', 'unauthorized', actor);
          return res.status(400).json({ error: 'Alterações na grade fixa exigem antecedência mínima de 1 semana (7 dias).' });
        }
      }

      if (db) {
        const sId = scheduleId || `sched_${Date.now()}`;
        await db.collection('fixed_schedules').doc(sId).set({
          mentor_id: mentorId,
          day_of_week: dayOfWeek,
          time,
          timezone: timezone || 'America/Sao_Paulo',
          active: action !== 'delete',
          created_at: new Date().toISOString()
        }, { merge: true });
      }

      await logServerAudit('fixed_schedule', action || 'create_or_update', `Mentor ${mentorId} schedule ${dayOfWeek} ${time}`, 'success', actor);
      res.json({ success: true, message: 'Grade fixa atualizada com sucesso.' });
    } catch (error: any) {
      console.error('Fixed Schedule Manage Error:', error);
      await logServerError('api_fixed_schedule', error?.message || String(error), error?.stack);
      await logServerAudit('fixed_schedule', 'manage_error', error?.message, 'failure');
      res.status(500).json({ error: error?.message || 'Erro ao gerenciar grade fixa.' });
    }
  });

  // API endpoint for Meeting Transcript Ingestion
  app.post('/api/sessions/transcript-ingest', async (req, res) => {
    try {
      const actor = await verifyRequestAuth(req, res, 'mentor');
      if (!actor) return;

      const { mentorId, clientId, sessionId, transcriptText, organizerId } = req.body;
      if (!mentorId || !clientId || !transcriptText) {
        return res.status(400).json({ error: 'mentorId, clientId, and transcriptText are required' });
      }

      const config = await getAIConfigFromDb(db, 'mentor_executive_report');
      const studentContext = clientId ? await buildStudentContext(db, clientId, config) : '';
      let systemInstruction = (config.system_instruction || '') + (studentContext ? `\n\n${studentContext}` : '');
      if (systemInstruction.length > 30000) {
        await logServerError('ai_composition', 'System instruction exceeded context limit, truncated', undefined, 'context_overflow');
        systemInstruction = systemInstruction.substring(0, 30000);
      }

      const aiResponse = await ai.interactions.create({
        model: config.model || 'gemini-3.5-flash-lite',
        input: `Analise a seguinte transcrição de sessão 1:1 e extraia: 1. Resumo executivo, 2. Pontos somáticos / EID, 3. Acordos e tarefas firmadas (3P + 1P). Transcrição: "${transcriptText.substring(0, 8000)}"`,
        system_instruction: systemInstruction,
        store: false,
      });

      const summaryText = aiResponse.output_text || 'Resumo gerado com sucesso.';
      const transcriptId = `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      if (db) {
        await db.collection('session_transcripts').doc(transcriptId).set({
          id: transcriptId,
          session_id: sessionId || 'session_general',
          mentor_id: mentorId,
          client_id: clientId,
          organizer_id: organizerId || mentorId,
          transcript_text: transcriptText, // private raw text
          summary: summaryText,
          created_at: new Date().toISOString()
        });
      }

      await logServerAudit('transcript_ingest', 'ingest', `Transcript for client ${clientId} by mentor ${mentorId}`, 'success', actor);
      res.json({
        success: true,
        transcript_id: transcriptId,
        summary: summaryText,
        message: 'Transcrição ingerida e resumo estruturado gerado com segurança (texto bruto restrito).'
      });
    } catch (error: any) {
      console.error('Transcript Ingest Error:', error);
      await logServerError('api_transcript_ingest', error?.message || String(error), error?.stack);
      await logServerAudit('transcript_ingest', 'ingest', error?.message, 'failure');
      res.status(500).json({ error: error?.message || 'Erro ao ingerir transcrição.' });
    }
  });

  // Scheduler for push notifications every 60 seconds
  setInterval(async () => {
    if (!db || !adminInitialized) return;
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', hour12: false });
      const minuteKey = `${now.toISOString().slice(0, 10)}_${timeStr}`;
      
      let usersSnap;
      try {
        usersSnap = await db.collection('users').get();
      } catch (err) {
        return;
      }
      for (const docSnap of usersSnap.docs) {
        const userData = docSnap.data();
        const tokens: string[] = userData?.fcm_tokens || [];
        const settings = userData?.notification_settings;
        if (!tokens.length || !settings) continue;

        const sentCacheKey = `sent_${docSnap.id}_${minuteKey}`;
        if ((global as any)[sentCacheKey]) continue;

        let alertTitle = '';
        let alertBody = '';

        if (settings.morning_alert === timeStr) {
          alertTitle = 'GLORIO · Alerta da Manhã (H+)';
          alertBody = 'Hora da rotina de autogoverno, luz solar e hidratação.';
        } else if (settings.nsdr_alert === timeStr) {
          alertTitle = 'GLORIO · Pausa NSDR / Autogoverno';
          alertBody = 'Momento de pausa de 10 min e reconfiguração neural.';
        } else if (settings.night_alert === timeStr) {
          alertTitle = 'GLORIO · Rotina da Noite (H-)';
          alertBody = 'Corte de telas, preparação para o descanso e oração.';
        }

        if (alertTitle) {
          (global as any)[sentCacheKey] = true;
          const message = {
            tokens,
            notification: { title: alertTitle, body: alertBody },
            data: { url: '/' }
          };
          await getMessaging().sendEachForMulticast(message);
          console.log(`[GLORIO Server] Scheduled push sent to user ${docSnap.id} at ${timeStr}`);
        }
      }
    } catch (err: any) {
      console.error('[GLORIO Server] Scheduler error:', err);
      await logServerError('scheduler', err?.message || String(err), err?.stack);
    }
  }, 60000);

  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`GLORIO server running on http://localhost:${port}`);
  });
}

startServer();
