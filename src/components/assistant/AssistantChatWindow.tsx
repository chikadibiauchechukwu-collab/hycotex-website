import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Bot, Minus, RotateCcw, X } from 'lucide-react';
import type { ChatMessage } from './assistantTypes';
import { AssistantMessage } from './AssistantMessage';
import { AssistantTypingIndicator } from './AssistantTypingIndicator';
import { SuggestedQuestions } from './SuggestedQuestions';
import { AssistantInput } from './AssistantInput';
import { isLiveAIConfigured } from './assistantService';

interface Props {
  messages: ChatMessage[];
  loading: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onRetry: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

export function AssistantChatWindow({
  messages,
  loading,
  error,
  onSend,
  onRetry,
  onMinimize,
  onClose,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  return (
    <motion.section
      role="dialog"
      aria-label="HYCOTEX AI Assistant"
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-40 right-3 z-50 flex h-[min(540px,calc(100dvh-11rem))] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-sm border border-white/15 bg-graphite-950 shadow-deep sm:right-5"
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-white/10 bg-graphite-900/90 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-sm border border-teal-400/30 bg-teal-500/10 text-teal-300">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xs font-bold tracking-wide text-white">
              HYCOTEX AI ASSISTANT
            </h2>
            <p className="font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-400">
              Engineering &amp; Business Support
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize assistant"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-charcoal-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-charcoal-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mode indicator */}
      <div className="border-b border-white/5 bg-graphite-950 px-4 py-1.5">
        <p className="font-mono text-[0.55rem] uppercase tracking-[0.14em] text-charcoal-400">
          {isLiveAIConfigured
            ? 'Connected to live AI service'
            : 'Demo mode · Verified HYCOTEX & Letania knowledge'}
        </p>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.map((msg) => (
          <AssistantMessage key={msg.id} message={msg} />
        ))}

        {messages.length <= 1 && !loading && (
          <SuggestedQuestions onSelect={onSend} disabled={loading} />
        )}

        {loading && <AssistantTypingIndicator />}

        {error && (
          <div className="flex items-center justify-between gap-2 rounded-sm border border-orange-500/40 bg-orange-500/10 px-3 py-2 text-xs text-orange-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-white hover:underline"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" /> Retry
            </button>
          </div>
        )}
      </div>

      {/* Input */}
      <AssistantInput onSend={onSend} disabled={loading} />
    </motion.section>
  );
}
