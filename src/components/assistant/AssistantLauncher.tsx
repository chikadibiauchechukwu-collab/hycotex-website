import { Bot, X } from 'lucide-react';

interface Props {
  open: boolean;
  onToggle: () => void;
}

export function AssistantLauncher({ open, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? 'Close HYCOTEX AI Assistant' : 'Open HYCOTEX AI Assistant'}
      className="group fixed bottom-24 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full border border-teal-400/40 bg-graphite-950 text-white shadow-deep transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:bg-graphite-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400"
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-teal-400/30 transition-opacity group-hover:ring-teal-400/60"
        aria-hidden="true"
      />
      {!open && (
        <span
          className="absolute right-0.5 top-0.5 h-3 w-3 rounded-full border-2 border-graphite-950 bg-orange-500"
          aria-hidden="true"
        />
      )}
      {open ? (
        <X className="h-5 w-5 text-charcoal-200" aria-hidden="true" />
      ) : (
        <Bot className="h-6 w-6 text-teal-400" aria-hidden="true" />
      )}
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-sm border border-white/10 bg-graphite-950 px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-white opacity-0 shadow-lift transition-opacity group-hover:opacity-100 sm:block">
        HYCOTEX AI Assistant
      </span>
    </button>
  );
}
