import { TopBar } from '@/components/layout/TopBar';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { Bot, Send, Loader2, Sparkles, WifiOff, Info, Globe, MessageSquare, Plus, Trash2, ChevronLeft } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/store/i18nStore';

// ── Types ──────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AiStatus {
  available: boolean;
  mode: 'server' | 'offline';
  remaining: number;
  dailyLimit: number;
}

interface Conversation {
  id: string;
  title: string;
  lessonId: string | null;
  language: string;
  createdAt: string;
  updatedAt: string;
  _count: { messages: number };
}

interface ConversationDetail {
  id: string;
  title: string;
  messages: Array<{ id: string; role: string; content: string; createdAt: string }>;
}

const LANGUAGE_NAMES: Record<string, string> = {
  hi: 'हिन्दी', en: 'English', bn: 'বাংলা', ta: 'தமிழ்',
  te: 'తెలుగు', mr: 'मराठी', gu: 'ગુજરાતી', kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം', pa: 'ਪੰਜਾਬੀ', or: 'ଓଡ଼ିଆ', ur: 'اردو',
};

// ── AI Tutor Page ─────────────────────────────────────────────

export function AiTutorPage() {
  const [searchParams] = useSearchParams();
  const lessonId = searchParams.get('lessonId');
  const lessonTitle = searchParams.get('lessonTitle');
  const user = useAuthStore((s) => s.user);
  const t = useTranslation();
  const queryClient = useQueryClient();

  const aiLanguage = user?.aiLanguage || 'en';

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { data: aiStatus } = useQuery<AiStatus>({
    queryKey: ['ai', 'status'],
    queryFn: async () => {
      const { data: res } = await api.get('/ai/status');
      return res.data;
    },
    staleTime: 60 * 1000,
  });

  // Fetch conversation history
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ['ai', 'conversations'],
    queryFn: async () => {
      const { data: res } = await api.get('/ai/conversations');
      return res.data;
    },
    staleTime: 30 * 1000,
  });

  // Create new conversation
  const createConversation = useMutation({
    mutationFn: async (data: { title?: string; lessonId?: string; language: string }) => {
      const { data: res } = await api.post('/ai/conversations', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai', 'conversations'] });
    },
  });

  // Save messages to conversation
  const saveMessages = useMutation({
    mutationFn: async ({ conversationId, msgs }: { conversationId: string; msgs: { role: string; content: string }[] }) => {
      await api.post(`/ai/conversations/${conversationId}/messages`, { messages: msgs });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai', 'conversations'] });
    },
  });

  // Delete conversation
  const deleteConversation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/ai/conversations/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ai', 'conversations'] });
      if (activeConversationId) {
        setActiveConversationId(null);
        setMessages([]);
      }
    },
  });

  // Load a conversation
  const loadConversation = async (id: string) => {
    try {
      const { data: res } = await api.get(`/ai/conversations/${id}`);
      const conv: ConversationDetail = res.data;
      setMessages(
        conv.messages.map((m) => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          content: m.content,
          timestamp: new Date(m.createdAt),
        }))
      );
      setActiveConversationId(id);
      setShowHistory(false);
    } catch {
      // Skip if failed
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const startNewChat = () => {
    setMessages([]);
    setActiveConversationId(null);
    setShowHistory(false);
  };

  // ── Send message with streaming ─────────────────────────
  const sendMessage = async () => {
    const question = input.trim();
    if (!question || isStreaming) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsStreaming(true);

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      // Create conversation if not started yet
      let convId = activeConversationId;
      if (!convId) {
        const conv = await createConversation.mutateAsync({
          title: question.slice(0, 60),
          lessonId: lessonId || undefined,
          language: aiLanguage,
        });
        convId = conv.id;
        setActiveConversationId(convId);
      }

      const token = localStorage.getItem('vidyapath_access_token');
      const response = await fetch(
        `${(api.defaults.baseURL || '').replace(/\/+$/, '')}/ai/ask`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            question,
            lessonId: lessonId || undefined,
            language: aiLanguage,
          }),
        }
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error?.message || 'AI request failed');
      }

      const contentType = response.headers.get('content-type') || '';
      let finalContent = '';

      if (contentType.includes('text/event-stream')) {
        const reader = response.body?.getReader();
        if (!reader) throw new Error('Cannot read stream');

        const decoder = new TextDecoder();
        let accContent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              try {
                const parsed = JSON.parse(data);
                if (parsed.content) {
                  accContent += parsed.content;
                  setMessages((prev) =>
                    prev.map((m) => m.id === assistantMsg.id ? { ...m, content: accContent } : m)
                  );
                }
              } catch { /* skip */ }
            }
          }
        }
        finalContent = accContent;
      } else {
        const data = await response.json();
        finalContent = data.data?.response || 'I could not process your request.';
        setMessages((prev) =>
          prev.map((m) => m.id === assistantMsg.id ? { ...m, content: finalContent } : m)
        );
      }

      // Save messages to conversation
      if (convId && finalContent) {
        saveMessages.mutate({
          conversationId: convId,
          msgs: [
            { role: 'user', content: question },
            { role: 'assistant', content: finalContent },
          ],
        });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong.';
      setMessages((prev) =>
        prev.map((m) => m.id === assistantMsg.id ? { ...m, content: `⚠ ${errorMessage}` } : m)
      );
    } finally {
      setIsStreaming(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      <TopBar />

      <div className="flex flex-col" style={{ height: 'calc(100vh - 140px)' }}>
        {/* Header */}
        <div className="flex items-center gap-3 pb-4 border-b border-ink-100 mb-4 flex-shrink-0">
          {showHistory ? (
            <button onClick={() => setShowHistory(false)} className="w-10 h-10 rounded-full bg-ink-100 flex items-center justify-center cursor-pointer hover:bg-ink-200 transition-colors">
              <ChevronLeft size={18} className="text-ink-600" />
            </button>
          ) : (
            <div className="w-10 h-10 rounded-full bg-jade-100 flex items-center justify-center">
              <Bot size={20} className="text-jade-600" />
            </div>
          )}
          <div className="flex-1">
            <div className="text-[14px] font-semibold text-ink-900 flex items-center gap-2">
              {showHistory ? t.ai_history : t.ai_title}
              {!showHistory && (
                <Badge variant={aiStatus?.mode === 'server' ? 'jade' : 'amber'} className="text-[9px]">
                  {aiStatus?.mode === 'server' ? t.ai_online : t.ai_offline}
                </Badge>
              )}
            </div>
            {!showHistory && lessonTitle ? (
              <div className="text-[11px] text-ink-400">Answering about: {lessonTitle}</div>
            ) : !showHistory ? (
              <div className="text-[11px] text-ink-400">{t.ai_subtitle}</div>
            ) : (
              <div className="text-[11px] text-ink-400">{conversations.length} conversations</div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {!showHistory && (
              <>
                <button onClick={() => setShowHistory(true)}
                  className="px-2.5 py-1.5 rounded-[var(--radius-md)] border border-ink-200 text-[10px] text-ink-500 hover:bg-ink-50 cursor-pointer flex items-center gap-1">
                  <MessageSquare size={11} /> {t.ai_history}
                </button>
                <button onClick={startNewChat}
                  className="px-2.5 py-1.5 rounded-[var(--radius-md)] bg-jade-500 text-white text-[10px] hover:bg-jade-600 cursor-pointer flex items-center gap-1">
                  <Plus size={11} /> {t.ai_new_chat}
                </button>
              </>
            )}
          </div>
          {!showHistory && (
            <div className="text-right flex flex-col items-end gap-1">
              <span className="text-[10px] text-ink-400">
                {aiStatus?.remaining ?? '—'}/{aiStatus?.dailyLimit ?? 20} {t.ai_questions_left}
              </span>
              <Badge variant="neutral" className="text-[9px] flex items-center gap-1">
                <Globe size={9} />
                {LANGUAGE_NAMES[aiLanguage] || 'English'}
              </Badge>
            </div>
          )}
        </div>

        {/* ── History Panel ─────────────────────────── */}
        {showHistory ? (
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <MessageSquare size={28} className="text-ink-200 mb-3" />
                <p className="text-[13px] text-ink-400">No conversations yet</p>
                <p className="text-[11px] text-ink-300 mt-1">Start chatting to build your history</p>
              </div>
            ) : (
              conversations.map((conv) => (
                <div key={conv.id}
                  className={cn(
                    'p-3 rounded-[var(--radius-md)] border cursor-pointer transition-all group',
                    activeConversationId === conv.id
                      ? 'bg-jade-50 border-jade-200'
                      : 'bg-ink-0 border-ink-100 hover:border-jade-200'
                  )}
                  onClick={() => loadConversation(conv.id)}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-medium text-ink-800 truncate">{conv.title}</div>
                      <div className="text-[10px] text-ink-400 mt-0.5 flex items-center gap-2">
                        <span>{conv._count.messages} messages</span>
                        <span>·</span>
                        <span>{new Date(conv.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); deleteConversation.mutate(conv.id); }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-ink-300 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer">
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <>
            {/* Mode Banner */}
            {aiStatus && (
              <div className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-[var(--radius-md)] text-[11px] mb-3 flex-shrink-0',
                aiStatus.mode === 'server' ? 'bg-jade-50 border border-jade-100 text-jade-700' : 'bg-amber-50 border border-amber-100 text-amber-700'
              )}>
                {aiStatus.mode === 'server' ? (
                  <><Sparkles size={12} /> Using Vidya AI — responses in {LANGUAGE_NAMES[aiLanguage] || 'English'}</>
                ) : (
                  <><WifiOff size={12} /> AI service is being configured — responses may be limited</>
                )}
              </div>
            )}

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-2xl bg-jade-50 border border-jade-100 flex items-center justify-center mb-4">
                    <Bot size={28} className="text-jade-500" />
                  </div>
                  <h2 className="font-display text-lg font-semibold text-ink-900 mb-1">{t.ai_empty_title}</h2>
                  <p className="text-xs text-ink-400 max-w-sm mb-6">
                    {t.ai_empty_desc}
                    {' '}Responses will be in <strong>{LANGUAGE_NAMES[aiLanguage] || 'English'}</strong>.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-md w-full">
                    {[
                      'Explain photosynthesis simply',
                      'What is the Pythagorean theorem?',
                      'Summarize the French Revolution',
                      'Help me understand fractions',
                    ].map((suggestion) => (
                      <button key={suggestion}
                        onClick={() => { setInput(suggestion); inputRef.current?.focus(); }}
                        className="p-3 bg-ink-0 border border-ink-100 rounded-[var(--radius-md)] text-[11px] text-ink-600 text-left hover:bg-jade-50 hover:border-jade-200 cursor-pointer transition-colors">
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                  <div className={cn(
                    'max-w-[80%] sm:max-w-[70%] px-4 py-3',
                    msg.role === 'user'
                      ? 'bg-ink-900 text-white rounded-[16px_16px_4px_16px]'
                      : 'bg-ink-50 border border-ink-100 text-ink-700 rounded-[4px_16px_16px_16px]'
                  )}>
                    <div className="text-[13px] leading-relaxed whitespace-pre-wrap">
                      {msg.content}
                      {msg.role === 'assistant' && msg.content === '' && isStreaming && (
                        <span className="inline-flex gap-1 items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-jade-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-jade-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-1.5 h-1.5 rounded-full bg-jade-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                        </span>
                      )}
                    </div>
                    <div className={cn('text-[9px] mt-1.5', msg.role === 'user' ? 'text-white/50' : 'text-ink-300')}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar */}
            <div className="flex-shrink-0 pt-3 border-t border-ink-100">
              <div className="flex items-end gap-2">
                <div className="flex-1 relative">
                  <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown} placeholder={t.ai_placeholder} rows={1}
                    className="w-full border border-ink-200 rounded-[var(--radius-md)] px-4 py-3 pr-12 text-[13px] text-ink-800 resize-none focus:border-jade-500 focus:outline-none bg-ink-0"
                    disabled={isStreaming} />
                </div>
                <button onClick={sendMessage} disabled={isStreaming || !input.trim()}
                  className={cn(
                    'w-10 h-10 rounded-[var(--radius-md)] flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors',
                    input.trim() && !isStreaming ? 'bg-jade-500 text-white hover:bg-jade-600' : 'bg-ink-100 text-ink-300 cursor-not-allowed'
                  )}>
                  {isStreaming ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
              <div className="flex items-center gap-1.5 mt-2 text-[9px] text-ink-300">
                <Info size={10} /> {t.ai_disclaimer}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
