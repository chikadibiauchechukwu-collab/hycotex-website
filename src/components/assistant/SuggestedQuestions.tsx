import { STARTER_QUESTIONS } from './assistantKnowledge';

interface Props {
  onSelect: (question: string) => void;
  disabled?: boolean;
}

export function SuggestedQuestions({ onSelect, disabled }: Props) {
  return (
    <div className="space-y-1.5 pt-1">
      <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-charcoal-400">
        Suggested questions
      </p>
      <div className="flex flex-wrap gap-1.5">
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(q)}
            className="rounded-sm border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-left text-[0.72rem] text-charcoal-200 transition-colors hover:border-teal-400/60 hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-400 disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}
