import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import type { ChatMessage } from './assistantTypes';

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={j} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
    return (
      <span key={i} className="block min-h-[0.5rem]">
        {parts}
      </span>
    );
  });
}

export function AssistantMessage({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
      <div
        className={`max-w-[88%] rounded-sm px-3.5 py-2.5 text-[0.82rem] leading-relaxed ${
          isUser
            ? 'bg-teal-500 text-white'
            : 'border border-white/10 bg-graphite-900 text-charcoal-200'
        }`}
      >
        <div className="space-y-1">{renderFormattedText(message.content)}</div>

        {message.actions && message.actions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-2.5">
            {message.actions.map((action) => {
              const cls =
                'inline-flex items-center gap-1.5 rounded-sm border border-teal-400/40 bg-teal-500/15 px-2.5 py-1.5 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-teal-300 transition-colors hover:bg-teal-500 hover:text-white';
              const isInternal = action.href.startsWith('/') && !action.external;
              return isInternal ? (
                <Link key={action.label} to={action.href} className={cls}>
                  {action.label}
                </Link>
              ) : (
                <a
                  key={action.label}
                  href={action.href}
                  target={action.external ? '_blank' : undefined}
                  rel={action.external ? 'noopener noreferrer' : undefined}
                  className={cls}
                >
                  {action.label}
                  {action.external && <ExternalLink className="h-3 w-3" aria-hidden="true" />}
                </a>
              );
            })}
          </div>
        )}
      </div>

      {!isUser && message.isDemo && (
        <span className="mt-1 px-1 font-mono text-[0.55rem] uppercase tracking-[0.14em] text-charcoal-500">
          Verified Local Mode
        </span>
      )}
    </div>
  );
}
