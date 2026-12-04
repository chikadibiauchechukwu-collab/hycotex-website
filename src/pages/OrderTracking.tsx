import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, CheckCircle2, MessageCircle, PackageSearch, Search } from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import { Button } from '@/components/ui/Button';
import { trackPublicOrder, type TrackedOrder } from '@/services/commerceApi';
import { formatNaira } from '@/lib/format';
import { whatsappLink } from '@/lib/whatsapp';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const ORDER_STEPS = ['Confirmed', 'Procurement', 'In Transit', 'Delivered'];

export default function OrderTracking() {
  useDocumentTitle('Track Your Order — HYCOTEX Nigeria Limited');
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSearched(false);
    if (!orderNumber.trim() || !email.trim()) {
      setError('Enter both your order reference (e.g. HYC-...) and the email used during checkout.');
      return;
    }
    setLoading(true);
    const res = await trackPublicOrder(orderNumber, email);
    setLoading(false);
    setSearched(true);
    if (res.error) {
      setError(res.error);
      setOrder(null);
      return;
    }
    setOrder(res.data);
  };

  return (
    <>
      <PageHero
        eyebrow="Order tracking"
        title="TRACK YOUR HYCOTEX ORDER."
        index="06"
        intro="Enter your unique order reference and email address to view your current fulfilment and payment status."
      />

      <section className="on-dark relative border-t border-white/10 bg-graphite-950 py-14 text-white sm:py-20">
        <Container className="max-w-3xl">
          <form
            onSubmit={handleTrack}
            noValidate
            className="rounded-sm border border-white/10 bg-graphite-900/90 p-6 shadow-deep sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="track-ref" className="block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-300">
                  Order Reference
                </label>
                <input
                  id="track-ref"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. HYC-20261202-A1B2"
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="track-email" className="block font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-300">
                  Email Address
                </label>
                <input
                  id="track-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="mt-1.5 w-full rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p className="mt-4 flex items-center gap-2 text-xs text-ember-300" role="alert">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}

            <div className="mt-5">
              <Button type="submit" size="lg" disabled={loading}>
                <Search className="h-4 w-4" aria-hidden="true" />
                {loading ? 'Checking…' : 'Check Order Status'}
              </Button>
            </div>
          </form>

          {searched && !order && !error && (
            <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-8 text-center">
              <PackageSearch className="mx-auto h-8 w-8 text-charcoal-400" aria-hidden="true" />
              <p className="mt-3 font-display text-lg font-bold !text-white">No matching order found</p>
              <p className="mt-1 text-xs text-charcoal-400">
                Verify your order reference and email address, or contact our sales team on WhatsApp.
              </p>
            </div>
          )}

          {order && (
            <div className="mt-6 rounded-sm border border-teal-400/30 bg-graphite-900/95 p-6 shadow-deep sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-teal-300">Order Reference</p>
                  <h2 className="mt-1 font-display text-2xl font-bold !text-white">{order.order_number}</h2>
                  {(order.delivery_city || order.delivery_state) && (
                    <p className="mt-1 text-xs text-charcoal-400">
                      Destination: {[order.delivery_city, order.delivery_state].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-sm border border-teal-400/30 bg-teal-500/15 px-3 py-1 font-mono text-xs uppercase text-teal-300">
                    {order.status}
                  </span>
                  <p className="mt-1.5 text-xs text-charcoal-400">Payment: {order.payment_status}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {ORDER_STEPS.map((step) => {
                  const active = ORDER_STEPS.indexOf(order.status) >= ORDER_STEPS.indexOf(step);
                  return (
                    <div
                      key={step}
                      className={`rounded-sm border p-3 text-xs ${
                        active
                          ? 'border-teal-400/40 bg-teal-500/15 text-white'
                          : 'border-white/10 bg-graphite-950 text-charcoal-500'
                      }`}
                    >
                      <CheckCircle2 className={`h-4 w-4 ${active ? 'text-teal-300' : 'text-charcoal-600'}`} aria-hidden="true" />
                      <p className="mt-1.5 font-semibold">{step}</p>
                    </div>
                  );
                })}
              </div>

              <ul className="mt-5 divide-y divide-white/10 text-sm">
                {order.items.map((item, idx) => (
                  <li key={`${item.product_name}-${idx}`} className="flex items-center justify-between py-2.5">
                    <span className="text-white">
                      {item.product_name} × {item.quantity}
                    </span>
                    <span className="font-mono text-xs text-charcoal-300">
                      {item.unit_price_ngn > 0 ? formatNaira(item.unit_price_ngn * item.quantity) : 'Price on quotation'}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="text-xs text-charcoal-400">
                  Total: {order.total_amount_ngn > 0 ? formatNaira(order.total_amount_ngn) : 'Pending quotation'}
                </span>
                <Button
                  href={whatsappLink(`Hello HYCOTEX, I am checking on my order ${order.order_number}.`)}
                  variant="outlineLight"
                  size="sm"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" /> Contact Sales on WhatsApp
                </Button>
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
