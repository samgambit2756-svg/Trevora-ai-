import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  Globe,
  History,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  Send,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import type { ChatMessage, ChatMode, ChatSession } from '../types';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TrevoraLogo } from '../components/TrevoraLogo';

const STORAGE_KEY = 'trevora_chat_sessions_v1';

const LANGUAGES = [
  'Auto',
  'English',
  'Hindi',
  'Tamil',
  'Telugu',
  'Spanish',
  'French',
  'Arabic',
  'Japanese',
  'Mandarin',
];

const MODE_OPTIONS: { id: ChatMode; label: string; icon: React.ReactNode; hint: string }[] = [
  {
    id: 'general',
    label: 'General',
    icon: <MessageSquare className="w-3.5 h-3.5" />,
    hint: 'Balanced research, explanations, and everyday assistance',
  },
  {
    id: 'code',
    label: 'Code',
    icon: <Code2 className="w-3.5 h-3.5" />,
    hint: 'Python, JavaScript, TypeScript, debugging, and Termux guidance',
  },
  {
    id: 'document',
    label: 'Document',
    icon: <FileText className="w-3.5 h-3.5" />,
    hint: 'Attach text, Markdown, CSV, or code files for grounded review',
  },
  {
    id: 'multilingual',
    label: 'Multilingual',
    icon: <Globe className="w-3.5 h-3.5" />,
    hint: 'Cross-language explanations and natural translation',
  },
];

const STARTER_PROMPTS: Record<ChatMode, string[]> = {
  general: [
    'Explain how a decoder-only Transformer predicts the next token in simple terms.',
    'Design a realistic 90-day study plan to train my first small language model with ₹0 budget.',
    'Compare open datasets suitable for educational language model experiments.',
  ],
  code: [
    'Write a clean Python script implementing a bigram language model with negative log-likelihood.',
    'Show how to stream Server-Sent Events in JavaScript using fetch and AbortController.',
    'Give me a Termux bash checklist to safely clone, test, and run a Node.js + Python repo.',
  ],
  document: [
    'Summarize the key findings and open questions in the attached document.',
    'Check this file for unclear assumptions, missing error handling, or potential bugs.',
    'Turn the attached notes into a concise action checklist.',
  ],
  multilingual: [
    'Explain what machine learning overfitting means in Hindi and English.',
    'Translate a short welcome message for TREVORA AI into Tamil and Spanish.',
    'Help me write a clear GitHub README summary in simple global English.',
  ],
};

function createEmptySession(mode: ChatMode = 'general'): ChatSession {
  return {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New conversation',
    mode,
    language: 'Auto',
    messages: [],
    updatedAt: new Date().toISOString(),
  };
}

function deriveTitle(text: string): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'New conversation';
  return cleaned.length > 44 ? `${cleaned.slice(0, 44)}…` : cleaned;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface ChatPageProps {
  initialMode?: ChatMode;
}

export function ChatPage({ initialMode = 'general' }: ChatPageProps) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore invalid local storage data
    }
    return [createEmptySession(initialMode)];
  });

  const [activeId, setActiveId] = useState<string>(() => sessions[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Document attachment state
  const [docName, setDocName] = useState('');
  const [docContent, setDocContent] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const speechSupported = useMemo(() => Boolean(getSpeechRecognitionCtor()), []);

  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Persist sessions in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 40)));
    } catch {
      // Storage quota full
    }
  }, [sessions]);

  // Apply initialMode when navigated from a division card
  useEffect(() => {
    if (!initialMode) return;
    setSessions((prev) =>
      prev.map((s) => (s.id === activeId && s.messages.length === 0 ? { ...s, mode: initialMode } : s))
    );
  }, [initialMode, activeId]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeId) ?? sessions[0],
    [sessions, activeId]
  );

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, searchQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeSession?.messages.length, isStreaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      recognitionRef.current?.stop();
    };
  }, []);

  const updateActiveSession = (updater: (s: ChatSession) => ChatSession) => {
    if (!activeSession) return;
    setSessions((prev) => prev.map((s) => (s.id === activeSession.id ? updater(s) : s)));
  };

  const handleNewChat = (mode: ChatMode = activeSession?.mode ?? 'general') => {
    abortRef.current?.abort();
    setIsStreaming(false);
    const fresh = createEmptySession(mode);
    setSessions((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setDocName('');
    setDocContent('');
    setNotice(null);
    setSidebarOpen(false);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptySession('general');
        setActiveId(fresh.id);
        return [fresh];
      }
      if (id === activeId) {
        setActiveId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleFileAttach = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512_000) {
      setNotice('Please choose a plain-text file under 500 KB for browser attachment.');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) {
        setNotice('That file appears empty.');
        return;
      }
      setDocName(file.name);
      setDocContent(text.slice(0, 24_000));
      setNotice(
        text.length > 24_000
          ? `Attached first 24,000 characters of ${file.name}.`
          : `Attached ${file.name} for context.`
      );
      if (activeSession && activeSession.mode === 'general') {
        updateActiveSession((s) => ({ ...s, mode: 'document' }));
      }
    };
    reader.onerror = () => {
      setNotice('Could not read that file. Try a UTF-8 text, Markdown, CSV, or code file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const toggleVoiceInput = () => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setNotice('Voice input is not supported in this browser. Try Chrome on Android or desktop.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? '';
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = (event) => {
        setIsListening(false);
        setNotice(
          event?.error === 'not-allowed'
            ? 'Microphone permission was denied. Allow mic access in browser settings to use voice input.'
            : 'Voice input stopped before capturing speech. Please try again.'
        );
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
      setNotice(null);
    } catch {
      setIsListening(false);
      setNotice('Unable to start microphone input on this device.');
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
  };

  const sendPrompt = async (promptOverride?: string, replayHistoryOverride?: ChatMessage[]) => {
    const text = (promptOverride ?? input).trim();
    if (!text || isStreaming || !activeSession) return;

    setNotice(null);
    if (!promptOverride) setInput('');

    const attachedDocName = docName;
    const attachedDocContent = docContent;

    const baseMessages = replayHistoryOverride ?? activeSession.messages;
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: new Date().toISOString(),
      mode: activeSession.mode,
      documentName: attachedDocName || undefined,
    };

    const assistantId = `msg-a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      mode: activeSession.mode,
    };

    const updatedTitle =
      baseMessages.length === 0 ? deriveTitle(text) : activeSession.title;

    updateActiveSession((s) => ({
      ...s,
      title: updatedTitle,
      updatedAt: new Date().toISOString(),
      messages: [...baseMessages, userMsg, placeholderAssistant],
    }));

    // Prepare payload excluding error bubbles
    const apiMessages = [...baseMessages, userMsg]
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const controller = new AbortController();
    abortRef.current = controller;
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          mode: activeSession.mode,
          language: activeSession.language,
          documentName: attachedDocName,
          documentContext: attachedDocContent,
          messages: apiMessages,
        }),
      });

      if (!response.ok) {
        let errorMsg = `Request failed (${response.status}).`;
        try {
          const errBody = await response.json();
          if (errBody?.error) errorMsg = errBody.error;
        } catch {
          // Non-JSON error body
        }
        updateActiveSession((s) => ({
          ...s,
          messages: s.messages.map((m) =>
            m.id === assistantId ? { ...m, content: errorMsg, error: true } : m
          ),
        }));
        return;
      }

      if (!response.body) {
        throw new Error('The server did not return a readable stream.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const chunk of events) {
          const line = chunk.trim();
          if (!line.startsWith('data: ')) continue;
          try {
            const payload = JSON.parse(line.slice(6));
            if (payload.type === 'delta' && typeof payload.text === 'string') {
              accumulated += payload.text;
              updateActiveSession((s) => ({
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantId ? { ...m, content: accumulated } : m
                ),
              }));
            } else if (payload.type === 'error') {
              updateActiveSession((s) => ({
                ...s,
                messages: s.messages.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: payload.error || 'Upstream error occurred.', error: true }
                    : m
                ),
              }));
            }
          } catch {
            // Skip malformed SSE line
          }
        }
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        updateActiveSession((s) => ({
          ...s,
          messages: s.messages.map((m) =>
            m.id === assistantId && !m.content.trim()
              ? { ...m, content: 'Generation stopped.' }
              : m
          ),
        }));
      } else {
        updateActiveSession((s) => ({
          ...s,
          messages: s.messages.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    'Network error contacting TREVORA server. Check your connection and try again.',
                  error: true,
                }
              : m
          ),
        }));
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleRetryLast = () => {
    if (!activeSession || isStreaming || activeSession.messages.length < 2) return;
    const lastIdx = activeSession.messages.length - 1;
    const lastUser = activeSession.messages[lastIdx - 1];
    if (!lastUser || lastUser.role !== 'user') return;
    const priorHistory = activeSession.messages.slice(0, lastIdx - 1);
    sendPrompt(lastUser.content, priorHistory);
  };

  const handleCopyMessage = async (msg: ChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const handleExportMarkdown = () => {
    if (!activeSession || activeSession.messages.length === 0) return;
    const lines = [
      `# ${activeSession.title}`,
      `Mode: ${activeSession.mode} | Language: ${activeSession.language}`,
      `Exported from TREVORA AI Chat`,
      '',
      ...activeSession.messages.map(
        (m) => `## ${m.role === 'user' ? 'User' : 'TREVORA Chat'}\n\n${m.content}\n`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trevora-chat-${activeSession.id}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  };

  const activeModeMeta = MODE_OPTIONS.find((m) => m.id === activeSession?.mode) ?? MODE_OPTIONS[0];

  return (
    <div className="mx-auto max-w-[1440px] h-[calc(100vh-4rem)] min-h-[540px] flex relative border-x-0 xl:border-x border-[#1F2E4D]/60 bg-[#060A14]">
      {/* Mobile overlay backdrop */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-black/60 backdrop-blur-xs"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* History Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 lg:z-auto w-[272px] shrink-0 border-r border-[#1F2E4D] bg-[#0C1322] flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-3.5 border-b border-[#1F2E4D] flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleNewChat()}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white trevora-btn-primary cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#16213B]"
            aria-label="Close chat history"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 border-b border-[#1F2E4D]/60">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search history"
              className="w-full rounded-lg border border-[#1F2E4D] bg-[#060A14] pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredSessions.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-500">No matching conversations</p>
          ) : (
            filteredSessions.map((sess) => {
              const isActive = sess.id === activeSession?.id;
              return (
                <div
                  key={sess.id}
                  className={`group flex items-center gap-1 rounded-lg px-2.5 py-2 transition-colors ${
                    isActive
                      ? 'bg-[#16213B] text-white'
                      : 'text-slate-400 hover:bg-[#10192D] hover:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(sess.id);
                      setSidebarOpen(false);
                    }}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <p className="text-sm font-medium truncate">{sess.title}</p>
                    <p className="text-[11px] text-slate-500 capitalize">
                      {sess.mode} · {sess.messages.length} msgs
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSession(sess.id)}
                    className="opacity-60 sm:opacity-0 sm:group-hover:opacity-100 p-1.5 rounded text-slate-400 hover:text-rose-400 transition-opacity cursor-pointer"
                    aria-label={`Delete ${sess.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="p-3.5 border-t border-[#1F2E4D] text-[11px] text-slate-500 leading-relaxed">
          History is stored locally in your browser. Server calls are stateless (store: false) and
          run via the gemini-helium gateway.
        </div>
      </aside>

      {/* Main Chat Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Workspace Toolbar */}
        <div className="border-b border-[#1F2E4D] bg-[#0C1322]/70 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-[#1F2E4D] bg-[#060A14] px-2.5 py-1.5 text-xs font-medium text-slate-200 cursor-pointer"
              aria-label="Open chat history"
            >
              <History className="w-3.5 h-3.5" />
              <span>History</span>
            </button>

            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#060A14] border border-[#1F2E4D] overflow-x-auto max-w-full">
              {MODE_OPTIONS.map((opt) => {
                const active = activeSession?.mode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateActiveSession((s) => ({ ...s, mode: opt.id }))}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#16213B] text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Response language"
              value={activeSession?.language ?? 'Auto'}
              onChange={(e) => updateActiveSession((s) => ({ ...s, language: e.target.value }))}
              className="rounded-lg border border-[#1F2E4D] bg-[#060A14] px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  Lang: {lang}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportMarkdown}
              disabled={!activeSession || activeSession.messages.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#1F2E4D] bg-[#060A14] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer whitespace-nowrap"
              aria-label="Export conversation as Markdown"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
          {!activeSession || activeSession.messages.length === 0 ? (
            <div className="max-w-2xl mx-auto pt-8 sm:pt-14 pb-8">
              <div className="flex items-center gap-3 mb-4">
                <TrevoraLogo size={34} />
                <div>
                  <h1 className="font-display text-2xl font-bold text-white">TREVORA Chat</h1>
                  <p className="text-xs text-slate-400">
                    {activeModeMeta.label} mode · {activeModeMeta.hint}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-400 leading-relaxed max-w-xl mb-8">
                Ask technical questions, draft or debug code, attach a text document for grounded
                analysis, or switch languages. Responses stream live from our server-side gateway.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {STARTER_PROMPTS[activeSession?.mode ?? 'general'].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="text-left rounded-xl border border-[#1F2E4D] bg-[#0C1322] hover:bg-[#10192D] hover:border-blue-500/50 transition-colors p-4 text-sm text-slate-200 leading-relaxed cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-6">
              {activeSession.messages.map((msg, idx) => {
                const isLast = idx === activeSession.messages.length - 1;
                const isUser = msg.role === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1.5 text-[11px] text-slate-500">
                      <span className="font-medium text-slate-400">
                        {isUser ? 'You' : 'TREVORA Chat'}
                      </span>
                      {msg.documentName && <span>· {msg.documentName}</span>}
                    </div>

                    {isUser ? (
                      <div className="max-w-[90%] sm:max-w-[80%] rounded-xl rounded-tr-sm border border-[#24375C] bg-[#121D34] px-4 py-3 text-[15px] text-white leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    ) : msg.error ? (
                      <div className="w-full rounded-xl border border-rose-500/40 bg-rose-950/25 p-4 text-sm text-rose-200 space-y-3">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                          <p className="leading-relaxed">{msg.content}</p>
                        </div>
                        {isLast && (
                          <button
                            type="button"
                            onClick={handleRetryLast}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-900/40 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retry message</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="w-full rounded-xl border border-[#1F2E4D] bg-[#0C1322] px-4 sm:px-5 py-4">
                        {msg.content ? (
                          <MarkdownRenderer content={msg.content} />
                        ) : (
                          <p className="text-sm text-slate-400">Generating response…</p>
                        )}

                        {msg.content && !isStreaming && (
                          <div className="mt-3 pt-2.5 border-t border-[#1F2E4D]/60 flex items-center gap-3 text-xs text-slate-500">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg)}
                              className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-blue-400" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                            {isLast && (
                              <button
                                type="button"
                                onClick={handleRetryLast}
                                className="inline-flex items-center gap-1 text-slate-400 hover:text-white transition-colors cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Regenerate</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Composer */}
        <div className="border-t border-[#1F2E4D] bg-[#0C1322]/90 px-3 sm:px-6 py-3">
          <div className="max-w-3xl mx-auto space-y-2">
            {notice && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#1F2E4D] bg-[#060A14] px-3 py-1.5 text-xs text-slate-300">
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice(null)}
                  className="text-slate-500 hover:text-white cursor-pointer"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {docName && (
              <div className="inline-flex items-center gap-2 rounded-lg border border-blue-500/40 bg-blue-950/30 px-3 py-1 text-xs text-blue-200">
                <FileText className="w-3.5 h-3.5 text-blue-400" />
                <span className="max-w-[220px] truncate">{docName}</span>
                <span className="text-blue-300/60 tabular-nums">
                  {Math.round(docContent.length / 100) / 10}k chars
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDocName('');
                    setDocContent('');
                  }}
                  className="hover:text-white cursor-pointer"
                  aria-label="Remove attached document"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-end gap-2 rounded-xl border border-[#1F2E4D] bg-[#060A14] p-2 focus-within:border-blue-500 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,.md,.py,.js,.ts,.tsx,.jsx,.json,.csv,.html,.css,.sql,.yaml,.yml"
                onChange={handleFileAttach}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="p-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#10192D] transition-colors cursor-pointer shrink-0"
                aria-label="Attach text document"
                title="Attach document (.txt, .md, .py, .js, .csv)"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`p-2.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-violet-600/30 text-violet-300 border border-violet-500/40'
                    : speechSupported
                    ? 'text-slate-400 hover:text-white hover:bg-[#10192D]'
                    : 'text-slate-600 hover:text-slate-400'
                }`}
                aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                title={
                  speechSupported
                    ? isListening
                      ? 'Stop voice input'
                      : 'Voice input'
                    : 'Voice input unavailable in this browser'
                }
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask TREVORA Chat (${activeModeMeta.label} mode)…`}
                className="flex-1 bg-transparent px-1 py-2 text-sm sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none resize-none max-h-36"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStop}
                  className="inline-flex items-center justify-center rounded-lg bg-[#1F2E4D] hover:bg-[#2B3E66] text-white p-2.5 cursor-pointer shrink-0"
                  aria-label="Stop response"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => sendPrompt()}
                  disabled={!input.trim()}
                  className="inline-flex items-center justify-center rounded-lg trevora-btn-primary text-white p-2.5 disabled:opacity-40 cursor-pointer shrink-0"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500 text-center">
              AI can make mistakes. Hosted free-tier gateway (gemini-helium) · Native TREVORA models
              are in research.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
