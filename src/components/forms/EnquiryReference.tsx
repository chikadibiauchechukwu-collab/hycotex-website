import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface Props {
  reference: string;
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * The reference is the customer's proof that the enquiry is stored. It works
 * without email: they keep it and quote it on the phone, on WhatsApp or when
 * they return to the site.
 */
export function EnquiryReference({ reference, tone = 'light', className = '' }: Props) {
  const [copied, setCopied] = useState(false);
  if (!reference) return null;

  const dark = tone === 'dark';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reference);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be blocked; the reference stays visible and
      // selectable so the customer can still copy it manually.
      setCopied(false);
    }
  };

  return (
    <div
      className={[
        'mt-5 flex flex-wrap items-center justify-between gap-3 rounded-sm border px-4 py-3',
        dark ? 'border-white/15 bg-graphite-950/70' : 'border-charcoal-200 bg-white',
        className,
      ].join(' ')}
    >
      <div className="min-w-0">
        <span
          className={[
            'block font-mono text-[0.55rem] uppercase tracking-[0.16em]',
            dark ? 'text-charcoal-400' : 'text-charcoal-500',
          ].join(' ')}
        >
          Enquiry reference
        </span>
        <span
          className={[
            'mt-0.5 block break-all font-mono text-sm font-semibold',
            dark ? 'text-teal-300' : 'text-graphite-950',
          ].join(' ')}
        >
          {reference}
        </span>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        className={[
          'inline-flex shrink-0 items-center gap-1.5 rounded-sm border px-2.5 py-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] transition-colors',
          dark
            ? 'border-white/20 text-charcoal-200 hover:border-teal-400 hover:text-white'
            : 'border-charcoal-200 text-charcoal-600 hover:border-teal-500 hover:text-graphite-950',
        ].join(' ')}
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-teal-500" aria-hidden="true" /> Copied
          </>
        ) : (
          <>
            <Copy className="h-3 w-3" aria-hidden="true" /> Copy
          </>
        )}
      </button>
    </div>
  );
}
