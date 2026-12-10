import { useState } from 'react';
import { Check, CheckCircle2, Copy, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { EnquiryReference } from '@/components/forms/EnquiryReference';
import { whatsappLink, whatsappWebLink } from '@/lib/whatsapp';
import type { WhatsAppNotifyStatus } from '@/services/whatsappNotify';

interface WhatsAppHandoffPanelProps {
  message: string;
  reference?: string | null;
  popupOpened?: boolean;
  notifyStatus?: WhatsAppNotifyStatus | null;
  tone?: 'light' | 'dark';
  onReset?: () => void;
  resetLabel?: string;
  extraActions?: React.ReactNode;
}

/**
 * Honest confirmation panel shown after opening WhatsApp. Never claims the
 * enquiry was sent before the visitor actually clicks Send inside WhatsApp.
 */
export function WhatsAppHandoffPanel({
  message,
  reference,
  popupOpened = true,
  notifyStatus = null,
  tone = 'light',
  onReset,
  resetLabel = 'Prepare another enquiry',
  extraActions,
}: WhatsAppHandoffPanelProps) {
  const [copied, setCopied] = useState(false);
  const appUrl = whatsappLink(message);
  const webUrl = whatsappWebLink(message);
  const isDark = tone === 'dark';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div
      className={
        isDark
          ? 'mx-auto max-w-3xl rounded-sm border border-[#1EB958]/35 bg-graphite-900/95 p-6 shadow-deep sm:p-10'
          : 'rounded-sm border border-[#169C49]/30 bg-emerald-50/70 p-7 sm:p-9'
      }
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start gap-4">
        <div
          className={
            isDark
              ? 'flex h-12 w-12 shrink-0 items-center justify-center rounded-sm border border-[#1EB958]/40 bg-[#169C49]/20 text-[#4ADE80]'
              : 'flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-[#169C49]/15 text-[#169C49]'
          }
        >
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={`font-mono text-[0.6rem] uppercase tracking-[0.2em] ${isDark ? 'text-[#4ADE80]' : 'text-[#169C49]'
              }`}
          >
            WhatsApp ready · review &amp; send
          </p>
          <h3
            className={`mt-1.5 font-display text-2xl font-bold sm:text-3xl ${isDark ? '!text-white' : 'text-graphite-950'
              }`}
          >
            {popupOpened ? 'WhatsApp opened with your enquiry.' : 'Your WhatsApp enquiry is ready.'}
          </h3>
          <p className={`mt-2 text-sm leading-relaxed ${isDark ? 'text-charcoal-300' : 'text-charcoal-700'}`}>
            Your message has been pre-filled with your details.{' '}
            <strong className={isDark ? 'text-white' : 'text-graphite-950'}>
              It is not sent until you tap Send inside WhatsApp.
            </strong>{' '}
            {!popupOpened && 'If your browser blocked the new tab, use one of the buttons below to open WhatsApp.'}
          </p>

          {notifyStatus === 'sent' && (
            <p
              className={`mt-2 flex items-start gap-1.5 text-xs leading-relaxed ${isDark ? 'text-[#4ADE80]' : 'text-[#169C49]'
                }`}
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              The team was also notified automatically on WhatsApp.
            </p>
          )}
          {notifyStatus === 'failed' && (
            <p className={`mt-2 text-xs leading-relaxed ${isDark ? 'text-ember-300' : 'text-ember-700'}`}>
              Your enquiry is saved, but the automatic team alert did not go through. Use the buttons below to
              send the same message to the team.
            </p>
          )}

          {reference && <EnquiryReference reference={reference} tone={tone} />}
        </div>
      </div>

      <div
        className={`mt-6 rounded-sm border p-4 ${isDark
          ? 'border-white/10 bg-graphite-950/90 text-charcoal-200'
          : 'border-charcoal-200 bg-white text-charcoal-700'
          }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`font-mono text-[0.58rem] uppercase tracking-[0.18em] ${isDark ? 'text-teal-300' : 'text-teal-700'
              }`}
          >
            Generated WhatsApp message
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className={`inline-flex items-center gap-1.5 rounded-sm border px-2.5 py-1 font-mono text-[0.58rem] uppercase tracking-[0.14em] transition-colors ${isDark
              ? 'border-white/15 text-charcoal-300 hover:border-teal-400 hover:text-white'
              : 'border-charcoal-200 text-charcoal-600 hover:border-teal-600 hover:text-graphite-950'
              }`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#1EB958]" aria-hidden="true" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" aria-hidden="true" /> Copy message
              </>
            )}
          </button>
        </div>
        <pre
          className={`mt-3 max-h-56 overflow-y-auto whitespace-pre-wrap font-sans text-xs leading-relaxed ${isDark ? 'text-charcoal-200' : 'text-charcoal-700'
            }`}
        >
          {message}
        </pre>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button href={appUrl} variant="whatsapp" size="lg">
          <WhatsAppIcon className="h-4 w-4" />
          Open WhatsApp App
        </Button>
        <Button href={webUrl} variant={isDark ? 'outlineLight' : 'outline'} size="lg">
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          Open WhatsApp Web
        </Button>
        {extraActions}
        {onReset && (
          <Button onClick={onReset} variant={isDark ? 'outlineLight' : 'outline'}>
            {resetLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
