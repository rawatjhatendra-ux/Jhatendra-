import React, { useState, useRef, useEffect } from 'react';
import { Send, RotateCcw, Plus, Globe } from 'lucide-react';
import {
  Button,
  CopyButton,
  NoticeBanner,
  Panel,
  SafeMarkdown,
  SectionHeader,
  SourceList,
  inputClass,
} from '../components/ui/Primitives';
import { apiRequest } from '../lib/api';
import type { ChatMessage, ConversationItem, WorkspaceProfile } from '../types';

const QUICK_COMMANDS = [
  'Create a complete YouTube video plan about AI automation.',
  'Find 10 viral video ideas for my niche.',
  'Write a high-retention YouTube script intro and outline.',
  'Generate 10 SEO-optimized titles for a creator workflow video.',
  'Turn a 10-minute tutorial into 3 YouTube Shorts ideas.',
  'Prepare a sponsorship proposal email template for a SaaS tool.',
];

export function MasterChatPage({
  profile,
  conversations,
  onConversationCreated,
  onUsageChanged,
}: {
  profile: WorkspaceProfile;
  conversations: ConversationItem[];
  onConversationCreated: (conv: ConversationItem) => void;
  onUsageChanged: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [useSearch, setUseSearch] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const loadConversation = async (id: number) => {
    setError(null);
    try {
      const data = await apiRequest<{ messages: Array<{ id: number; role: 'user' | 'assistant'; content: string; routedAgent?: string; structuredPayload?: { sources?: Array<{ url: string; title?: string }> }; createdAt: string }> }>(
        `/api/conversations/${id}/messages`,
        { requireToken: true }
      );
      setActiveConversationId(id);
      setMessages(
        data.messages.map((m) => ({
          id: String(m.id),
          role: m.role,
          content: m.content,
          routedAgent: m.routedAgent,
          sources: m.structuredPayload?.sources ?? [],
          timestamp: m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        }))
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load conversation history.');
    }
  };

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) {
      setError('Enter a question or instruction for Creator Master.');
      return;
    }
    setError(null);
    setLoading(true);
    setActiveStep('Classifying intent and routing to specialist agent...');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');

    try {
      const timer = setTimeout(() => {
        setActiveStep(useSearch ? 'Searching web sources & drafting response...' : 'Drafting structured creator response...');
      }, 900);

      const res = await apiRequest<{
        reply: string;
        routedAgent: string;
        routedLabel: string;
        routingReason: string;
        sources: Array<{ url: string; title?: string }>;
        conversationId: number | null;
      }>('/api/ai/master', {
        body: {
          message: trimmed,
          channelContext: `Channel: ${profile.channelName}. Niche: ${profile.niche}. Audience: ${profile.targetAudience}. Voice: ${profile.brandVoice}.`,
          history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          conversationId: activeConversationId,
          useSearch,
        },
      });
      clearTimeout(timer);

      if (res.conversationId && !activeConversationId) {
        setActiveConversationId(res.conversationId);
        onConversationCreated({
          id: res.conversationId,
          title: trimmed.slice(0, 60),
          agentType: res.routedAgent,
        });
      }

      setMessages([
        ...nextHistory,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          routedAgent: res.routedAgent,
          routedLabel: res.routedLabel,
          routingReason: res.routingReason,
          sources: res.sources,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      onUsageChanged();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Creator Master could not respond right now.');
    } finally {
      setLoading(false);
      setActiveStep(null);
    }
  };

  const regenerateLast = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      sendPrompt(lastUser.content);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Creator Master"
        description="Describe what you need in plain language. Creator Master routes requests across all 10 YouTube specialists."
        action={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setMessages([]);
              setActiveConversationId(null);
              setError(null);
            }}
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New chat</span>
          </Button>
        }
      />

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Conversation history rail */}
        <Panel className="lg:col-span-3 space-y-3">
          <h2 className="text-xs font-medium text-[#A1A1AA]">Recent conversations</h2>
          {conversations.length === 0 ? (
            <p className="text-xs text-[#71717A] leading-relaxed">
              Sign in and send a message to save multi-turn history to PostgreSQL.
            </p>
          ) : (
            <div className="space-y-1 max-h-[420px] overflow-y-auto">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => loadConversation(c.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors truncate cursor-pointer ${
                    activeConversationId === c.id
                      ? 'bg-[#1D202A] text-[#F4F4F5] font-medium'
                      : 'text-[#A1A1AA] hover:text-[#F4F4F5] hover:bg-[#161920]'
                  }`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          )}
        </Panel>

        {/* Main chat panel */}
        <div className="lg:col-span-9 flex flex-col bg-[#111318] border border-[#20232D] rounded-xl overflow-hidden min-h-[580px]">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.length === 0 ? (
              <div className="py-8 space-y-6">
                <div className="space-y-2 max-w-xl">
                  <h3 className="text-lg font-semibold text-[#F4F4F5]">What are we building for your channel?</h3>
                  <p className="text-sm text-[#91919D]">
                    Choose a starter command below or type your own instruction.
                  </p>
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => sendPrompt(cmd)}
                      className="text-left text-xs text-[#D4D4D8] bg-[#0C0E12] hover:bg-[#171A22] border border-[#232734] rounded-lg p-3.5 transition-colors leading-relaxed cursor-pointer"
                    >
                      {cmd}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? 'ml-auto max-w-2xl bg-[#1C1F29] border border-[#2B2F3D] rounded-xl px-4 py-3 text-sm text-[#F4F4F5]'
                      : 'max-w-3xl space-y-2'
                  }
                >
                  {msg.role === 'assistant' && (
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs text-[#91919D]">
                        {msg.routedLabel || 'Creator Master'} · {msg.timestamp}
                      </p>
                      <div className="flex items-center gap-2">
                        <CopyButton text={msg.content} label="Copy" />
                        <Button variant="ghost" size="sm" onClick={regenerateLast} aria-label="Regenerate response">
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  )}
                  {msg.role === 'assistant' ? (
                    <div className="bg-[#0D0F14] border border-[#1E212B] rounded-xl p-4">
                      <SafeMarkdown content={msg.content} />
                      <SourceList sources={msg.sources} />
                    </div>
                  ) : (
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="bg-[#0D0F14] border border-[#1E212B] rounded-xl p-4 max-w-md space-y-1.5">
                <p className="text-xs font-medium text-rose-400">Working...</p>
                <p className="text-xs text-[#A1A1AA]">{activeStep || 'Processing request...'}</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="p-4 border-t border-[#1E212B] bg-[#0D0F14] space-y-3">
            {error && <NoticeBanner tone="error" message={error} onDismiss={() => setError(null)} />}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(input);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <input
                type="text"
                aria-label="Message Creator Master"
                placeholder="Ask for a video plan, script, SEO titles, competitor brief, or Shorts ideas..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className={inputClass}
              />
              <Button type="submit" loading={loading} size="md">
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>Send</span>
              </Button>
            </form>
            <div className="flex items-center justify-between text-xs text-[#71717A]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useSearch}
                  onChange={(e) => setUseSearch(e.target.checked)}
                  className="accent-rose-600 rounded"
                />
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ground answers with web search</span>
              </label>
              <span>Context synced to {profile.niche || 'your niche'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
