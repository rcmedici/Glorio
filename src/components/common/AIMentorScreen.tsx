/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, Shield, AlertCircle } from 'lucide-react';
import { UserProfile, SupportedLocale } from '../../types/glorio';
import { t } from '../../lib/i18n';

interface AIMentorScreenProps {
  user: UserProfile;
  initialContext?: string;
  locale?: SupportedLocale;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  time: string;
}

export const AIMentorScreen: React.FC<AIMentorScreenProps> = ({ user, initialContext, locale = 'pt-BR' }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: (locale === 'en-US' ? 'Hail, ' : locale === 'es-ES' ? 'Salve, ' : 'Salve, ') + (user.nickname || user.full_name || 'Guardião') + '. ' + (
        locale === 'en-US' ? 'I am here to guide the 3P method execution and health regulation. Remember: this channel guides behavioral engineering and does not replace 1:1 sessions with your human Restorer/Mentor.'
        : locale === 'es-ES' ? 'Estoy aquí para orientar la ejecución del método en 3P y la regulación de tu salud. Recuerda: este canal orienta la ingeniería conductual pero no sustituye las sesiones 1:1 con tu Restaurador/Mentor humano.'
        : 'Estou aqui para orientar a execução do método em 3P e a regulação do seu corpo e saúde. Lembre-se: este canal orienta a engenharia comportamental, mas não substitui as sessões 1:1 com seu Restaurador/Mentor humano.'
      ),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messagesUsed, setMessagesUsed] = useState(0);
  const DAILY_LIMIT = 15;
  const initialSentRef = useRef(false);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (messagesUsed >= DAILY_LIMIT) {
      alert(locale === 'en-US' ? 'Daily AI message limit reached. Schedule a 1:1 session or review Journey contents.' : locale === 'es-ES' ? 'Límite diario de mensajes alcanzado. Agenda una sesión 1:1 o revisa los contenidos.' : 'Você atingiu o limite diário de mensagens com o Mentor IA. Agende uma sessão 1:1 com seu Restaurador ou revise os conteúdos da Jornada.');
      return;
    }

    const userMsg: Message = {
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);
    setMessagesUsed(prev => prev + 1);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text, history: messages, userProfile: user, locale })
      });
      const data = await res.json();
      const botMsg: Message = {
        role: 'assistant',
        text: data.reply || (locale === 'en-US' ? 'Understood. Maintain guard and alignment in 3P.' : locale === 'es-ES' ? 'Comprendido. Mantén la guardia y el alineamiento en 3P.' : 'Compreendido. Mantenha a guarda e o alinhamento em 3P.'),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: locale === 'en-US' ? 'Connection error with AI Mentor.' : locale === 'es-ES' ? 'Error de conexión con el Mentor IA.' : 'Erro de conexão com o Mentor IA. Verifique sua rede.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialContext && !initialSentRef.current) {
      initialSentRef.current = true;
      handleSend(initialContext);
    }
  }, [initialContext]);

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] flex flex-col pb-36">
      
      {/* Top Banner / Usage Counter */}
      <div className="bg-[#14161C] border-b border-[#232731] px-4 py-3 flex items-center justify-between text-xs max-w-xl mx-auto w-full sticky top-[57px] z-30">
        <div className="flex items-center gap-2 text-[#CDAE83]">
          <Shield className="w-4 h-4" />
          <span className="font-semibold font-['Montserrat']">{locale === 'en-US' ? 'Support · Behavioral Engineering' : locale === 'es-ES' ? 'Soporte · Ingeniería Conductual' : 'Apoio · Engenharia Comportamental'}</span>
        </div>
        <div className="text-[11px] text-[#94A3B8]">
          {locale === 'en-US' ? 'Daily Usage:' : locale === 'es-ES' ? 'Uso Diario:' : 'Uso Diário:'} <strong className="text-[#CDAE83]">{messagesUsed}</strong> / {DAILY_LIMIT} msgs
        </div>
      </div>

      {messagesUsed >= DAILY_LIMIT && (
        <div className="max-w-xl mx-auto w-full px-4 pt-4">
          <div className="bg-amber-950/40 border border-amber-800 rounded-2xl p-4 flex items-start gap-3 text-xs text-amber-200">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
            <div className="space-y-1">
              <strong className="block font-bold">{locale === 'en-US' ? 'Daily Limit Reached' : locale === 'es-ES' ? 'Límite Diario Alcanzado' : 'Limite Diário Atingido'}</strong>
              <p className="text-amber-300/80 leading-relaxed">
                {locale === 'en-US' ? 'You reached the AI support limit for today. Use 1:1 sessions with your Restorer or review Journey materials.' : locale === 'es-ES' ? 'Has alcanzado el límite de soporte para hoy. Utiliza sesiones 1:1 o revisa los materiales.' : 'Você atingiu o limite de consultas ao Apoio (IA) para hoje. Para aprofundamento contínuo, utilize as sessões 1:1 com seu Restaurador ou revise os materiais da Jornada.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 max-w-xl mx-auto w-full px-4 py-6 space-y-6">
        
        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-[#1C1F26] border border-[#232731] text-[#F8FAFC] rounded-tr-none'
                : 'bg-[#14161C] border-l-2 border-[#CDAE83] border-y border-r border-[#232731] text-[#F8FAFC] rounded-tl-none shadow-xl'
            }`}>
              {m.text}
            </div>
            <span className="text-[9px] text-[#94A3B8] mt-1 px-2">{m.time}</span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#CDAE83] py-2">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>{locale === 'en-US' ? 'AI Mentor evaluating in 3P...' : locale === 'es-ES' ? 'Mentor IA evaluando en 3P...' : 'Mentor IA avaliando em 3P...'}</span>
          </div>
        )}

      </div>

      {/* Fixed Bottom Input Area */}
      <div className="fixed bottom-16 inset-x-0 z-40 bg-[#14161C]/95 backdrop-blur-md border-t border-[#232731] p-3 space-y-2">
        <div className="max-w-xl mx-auto flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder={locale === 'en-US' ? 'Type your question about routine, 3P or reprocessing...' : locale === 'es-ES' ? 'Escribe tu duda sobre rutina, 3P o reprocesamiento...' : 'Digite sua dúvida sobre rotina, 3P ou reprocessamento...'}
            className="flex-1 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#CDAE83]"
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim() || messagesUsed >= DAILY_LIMIT}
            className="p-3 bg-[#CDAE83] text-[#0D0E12] rounded-2xl hover:bg-[#D8BC94] shadow-md transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
