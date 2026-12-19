/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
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

async function startServer() {
  const app = express();
  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  // API endpoint for AI Mentor Chat
  app.post('/api/chat', async (req, res) => {
    try {
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const systemInstruction = `Você é o Mentor IA do GLORIO v4.0, uma plataforma de engenharia comportamental, autogoverno e reprocessamento emocional para homens. 
Responda sempre em Português do Brasil (pt-BR) de forma direta, sóbria, acolhedora e firme (estilo mentor estóico-cristão). 
Jamais utilize os termos proibidos: "clínico", "terapia", "terapeuta", "paciente", "consultório", "alta clínica". 
Use sempre: "Restaurador/Mentor", "Cliente/Aluno/Homem", "Engenharia Comportamental", "Reprocessamento Emocional", "Alta Definitiva".
Ajude o aluno a regular o hardware biológico, usar o Duplo Suspiro Fisiológico em momentos de estopim e aplicar o Gabarito 1 (Fato vs. História) em 3P.`;

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        system_instruction: systemInstruction,
        store: false,
      });

      res.json({ reply: interaction.output_text || 'Compreendido. Vamos manter o alinhamento.' });
    } catch (error: any) {
      console.error('Gemini API Error:', error);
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
      res.json({ success: true, message: 'Subscription successfully updated via payment webhook' });
    } catch (error: any) {
      console.error('Webhook Payment Error:', error);
      res.status(500).json({ error: error.message || 'Payment webhook processing failed' });
    }
  });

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
