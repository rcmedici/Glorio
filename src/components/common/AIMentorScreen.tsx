/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, Send, Mic, Sparkles, Bookmark, ArrowRight, Shield } from 'lucide-react';
import { UserProfile } from '../../types/glorio';
import { saveDocument } from '../../lib/repository';

interface AIMentorScreenProps {
  user: UserProfile;
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  time: string;
}

export const AIMentorScreen: React.FC<AIMentorScreenProps> = ({ user }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'user',
      text: 'Hoje tive um estopim no trabalho após o almoço. Senti o peito apertado e reagi de forma ríspida com a equipe. O que fazer agora?',
      time: '14:02'
    },
    {
      role: 'assistant',
      text: 'O estopim ocorreu na transição pós-almoço, momento em que o hardware biológico costuma oscilar. Sua amígdala reagiu em menos de 140 ms, mas o córtex agora assume o comando.\n\nPrimeiro, regule o corpo: execute 3 ciclos de Duplo Suspiro Fisiológico para baixar a carga somática no peito.\n\nDepois, registre no Gabarito 1: separe o Fato Neutro da história que sua mente construiu.',
      time: '14:03'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: Message = {
      role: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text, history: messages })
      });
      const data = await res.json();
      const botMsg: Message = {
        role: 'assistant',
        text: data.reply || 'Compreendido. Mantenha a guarda e o alinhamento.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: 'Erro de conexão com o Mentor IA. Verifique sua rede.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveMemory = async (content: string) => {
    const memoryId = `${user.id}_${Date.now()}`;
    await saveDocument('ai_memory_nodes', memoryId, {
      id: memoryId,
      user_id: user.id,
      category: 'Padrão Comportamental',
      content,
      importance: 5,
      created_at: new Date().toISOString()
    });
    alert('Salvo na memória de longo prazo com sucesso!');
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#F8FAFC] flex flex-col pb-28">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#14161C]/90 backdrop-blur-md border-b border-[#232731] px-6 py-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold font-['Montserrat'] tracking-wider">Mentor IA</h1>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] text-emerald-400 font-semibold">Online</span>
          </div>
          <p className="text-[10px] text-[#94A3B8]">Engenharia Comportamental & Autogoverno</p>
        </div>
        <button
          type="button"
          onClick={() => setMessages([])}
          className="p-2 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#F8FAFC] transition-all cursor-pointer flex items-center gap-1.5 text-xs"
          title="Limpar Conversa"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </header>

      {/* Chat Messages */}
      <div className="flex-1 max-w-xl mx-auto w-full px-4 py-6 space-y-6">
        <div className="text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest bg-[#14161C] border border-[#232731] px-3 py-1 rounded-full text-[#94A3B8]">
            Hoje
          </span>
        </div>

        {messages.map((m, idx) => (
          <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`max-w-[85%] rounded-3xl p-4 text-xs leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'bg-[#1C1F26] border border-[#232731] text-[#F8FAFC] rounded-tr-none'
                : 'bg-[#14161C] border-l-2 border-[#C59B27] border-y border-r border-[#232731] text-[#F8FAFC] rounded-tl-none shadow-xl'
            }`}>
              {m.text}
            </div>
            <span className="text-[9px] text-[#94A3B8] mt-1 px-2">{m.time}</span>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#C59B27] py-2">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>Mentor IA analisando o hardware...</span>
          </div>
        )}

        {/* Suggested Pill Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={() => handleSend('Executar 3 Duplos Suspiros (30s)')}
            className="w-full bg-[#14161C] border border-[#C59B27]/40 rounded-2xl p-3.5 flex items-center justify-between text-xs font-semibold text-[#C59B27] hover:bg-[#C59B27]/10 transition-all cursor-pointer shadow-md"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4" />
              <span>Executar 3 Duplos Suspiros (30s)</span>
            </div>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => handleSend('Abrir Gabarito 1: Fato vs. História')}
            className="w-full bg-[#14161C] border border-[#232731] rounded-2xl p-3.5 flex items-center justify-between text-xs font-semibold text-[#F8FAFC] hover:border-[#C59B27]/50 transition-all cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-[#C59B27]" />
              <span>Abrir Gabarito 1: Fato vs. História</span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#94A3B8]" />
          </button>

          {/* Memory Node Card */}
          <div className="bg-[#14161C] border border-[#232731] rounded-2xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-[11px] text-[#CDAE83]">
              <span>💡</span>
              <span>Padrão detectado: Sensibilidade pós-almoço (Tronco/Peito)</span>
            </div>
            <button
              type="button"
              onClick={() => handleSaveMemory('Sensibilidade pós-almoço (Tronco/Peito)')}
              className="p-1.5 bg-[#1C1F26] border border-[#232731] rounded-xl text-[#94A3B8] hover:text-[#C59B27] transition-all cursor-pointer"
              title="Salvar na memória"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Input Bar */}
      <div className="fixed bottom-16 inset-x-0 z-40 bg-[#14161C]/95 backdrop-blur-md border-t border-[#232731] p-3">
        <div className="max-w-xl mx-auto flex items-center gap-2">
          <button
            type="button"
            className="p-3 bg-[#1C1F26] border border-[#232731] rounded-2xl text-[#94A3B8] hover:text-[#C59B27] transition-all cursor-pointer shrink-0"
            title="Gravar áudio"
          >
            <Mic className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="Pergunte ao Mentor IA sobre rotina, 3P ou reprocessamento..."
            className="flex-1 bg-[#1C1F26] border border-[#232731] rounded-2xl px-4 py-3 text-xs text-[#F8FAFC] placeholder-[#94A3B8]/50 focus:outline-none focus:border-[#C59B27]"
          />

          <button
            type="button"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="p-3 bg-[#C59B27] text-[#0D0E12] rounded-2xl hover:bg-[#b08822] shadow-md transition-all cursor-pointer shrink-0 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
