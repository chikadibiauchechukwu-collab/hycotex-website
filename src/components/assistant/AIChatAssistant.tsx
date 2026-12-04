import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { EMPTY_ENQUIRY } from './assistantTypes';
import type { ChatMessage, EnquiryDraft } from './assistantTypes';
import { sendAssistantMessage } from './assistantService';
import { AssistantLauncher } from './AssistantLauncher';
import { AssistantChatWindow } from './AssistantChatWindow';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    'Welcome. I am the **HYCOTEX AI Assistant**, supporting **HYCOTEX Nigeria Limited** and **Letania Nigeria Limited**.\n\nAsk about our industrial equipment, company details, or say **"request a quotation"** to start an enquiry.',
  timestamp: Date.now(),
  isDemo: true,
};

export function AIChatAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [enquiry, setEnquiry] = useState<EnquiryDraft>({ ...EMPTY_ENQUIRY });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastInput, setLastInput] = useState<string | null>(null);

  const handleSend = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLastInput(text);
    setError(null);
    setLoading(true);

    try {
      const res = await sendAssistantMessage(text, nextHistory, enquiry);
      if (res.nextEnquiry) setEnquiry(res.nextEnquiry);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.content,
        timestamp: Date.now(),
        isDemo: res.isDemo,
        actions: res.actions,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setError('Unable to reach the assistant right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    if (lastInput && !loading) {
      void handleSend(lastInput);
    }
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <AssistantChatWindow
            messages={messages}
            loading={loading}
            error={error}
            onSend={handleSend}
            onRetry={handleRetry}
            onMinimize={() => setOpen(false)}
            onClose={() => setOpen(false)}
          />
        )}
      </AnimatePresence>
      <AssistantLauncher open={open} onToggle={() => setOpen((v) => !v)} />
    </>
  );
}

export default AIChatAssistant;
