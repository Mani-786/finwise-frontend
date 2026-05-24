import { useEffect, useRef, useState, FormEvent, useCallback } from 'react';
import { Send, Loader2, TrendingUp, Sparkles, BarChart2, PiggyBank, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { sendToPythonAPI } from '../lib/geminiApi';
import ChatMessage from './ChatMessage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  { icon: BarChart2, text: 'How should I start investing with $5,000?' },
  { icon: PiggyBank, text: 'Create a monthly budget plan for me' },
  { icon: CreditCard, text: 'How can I pay off credit card debt faster?' },
  { icon: TrendingUp, text: 'Explain ETFs vs mutual funds' },
];

interface Props {
  conversationId: string | null;
  onConversationCreated: (id: string, title: string) => void;
}

export default function ChatWindow({ conversationId, onConversationCreated }: Props) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    setLoadingHistory(true);
    supabase
      .from('messages')
      .select('id, role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        setMessages((data as Message[]) ?? []);
        setLoadingHistory(false);
      });
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  function autoResize() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 200) + 'px';
  }

  async function handleSend(text: string) {
    if (!text.trim() || !user || loading) return;
    const userText = text.trim();
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    const tempUserMsg: Message = { id: `tmp-${Date.now()}`, role: 'user', content: userText };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    let convId = conversationId;

    try {
      // Create conversation if needed
      if (!convId) {
        const title = userText.length > 50 ? userText.slice(0, 50) + '...' : userText;
        const { data: conv, error } = await supabase
          .from('conversations')
          .insert({ user_id: user.id, title })
          .select()
          .single();
        if (error || !conv) throw error;
        convId = conv.id;
        onConversationCreated(conv.id, conv.title);
      }

      // Save user message
      const { data: savedUser } = await supabase
        .from('messages')
        .insert({ conversation_id: convId, user_id: user.id, role: 'user', content: userText })
        .select()
        .single();

      if (savedUser) {
        setMessages(prev => prev.map(m => m.id === tempUserMsg.id ? { ...m, id: savedUser.id } : m));
      }

      // Call Python API
      const response = await sendToPythonAPI(userText);

      // Save assistant message
      const { data: savedAssistant } = await supabase
        .from('messages')
        .insert({ conversation_id: convId, user_id: user.id, role: 'assistant', content: response })
        .select()
        .single();

      setMessages(prev => [
        ...prev,
        { id: savedAssistant?.id ?? `ai-${Date.now()}`, role: 'assistant', content: response },
      ]);

      // Update conversation timestamp
      await supabase
        .from('conversations')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', convId);

    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Sorry, something went wrong. Please try again.';
      setMessages(prev => [
        ...prev,
        { id: `err-${Date.now()}`, role: 'assistant', content: errorMessage },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    handleSend(input);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  }

  const isEmpty = messages.length === 0;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Messages area */}
      <div className="flex-1 overflow-y-auto">
        {loadingHistory ? (
          <div className="flex justify-center items-center h-full">
            <Loader2 className="w-6 h-6 text-slate-500 animate-spin" />
          </div>
        ) : isEmpty ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-5">
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">How can I help you today?</h2>
            <p className="text-slate-400 text-sm mb-8 max-w-md">
              Ask me anything about investing, budgeting, debt management, retirement planning, or tax strategies.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTIONS.map(({ icon: Icon, text }) => (
                <button
                  key={text}
                  onClick={() => handleSend(text)}
                  className="flex items-start gap-3 bg-slate-800/50 hover:bg-slate-700/60 border border-slate-700/50 hover:border-emerald-500/30 rounded-xl p-3.5 text-left transition-all duration-200 group"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-emerald-500/20 transition-colors">
                    <Icon className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <span className="text-slate-300 text-sm leading-snug group-hover:text-white transition-colors">{text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full py-4">
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                role={msg.role}
                content={msg.content}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input bar */}
      <div className="border-t border-slate-800 bg-[#0d1117]/80 backdrop-blur-sm px-4 py-4">
        <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 bg-slate-800/60 border border-slate-700/50 focus-within:border-emerald-500/40 rounded-2xl px-4 py-3 transition-all duration-200">
            <Sparkles className="w-4 h-4 text-emerald-500/60 mb-1 shrink-0" />
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => { setInput(e.target.value); autoResize(); }}
              onKeyDown={handleKeyDown}
              placeholder="Ask about investments, budgeting, taxes..."
              rows={1}
              className="flex-1 bg-transparent text-slate-200 placeholder-slate-500 text-sm resize-none focus:outline-none leading-relaxed min-h-[24px]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-lg shadow-emerald-500/20"
            >
              {loading
                ? <Loader2 className="w-4 h-4 text-white animate-spin" />
                : <Send className="w-4 h-4 text-white" />
              }
            </button>
          </div>
          <p className="text-center text-slate-600 text-[10px] mt-2">
            Finwise AI can make mistakes. Verify important financial decisions with a professional advisor.
          </p>
        </form>
      </div>
    </div>
  );
}
