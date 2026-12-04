import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Container } from '@/components/ui/Container';
import { PageHero } from '@/components/ui/PageHero';
import {
  isDuplicateProduct,
  loadApprovedProducts,
  loadResearchQueue,
  RESEARCH_CATEGORIES,
  saveApprovedProducts,
  saveResearchQueue,
} from '@/data/equipment';
import type { PriceType, ResearchedProduct } from '@/data/equipment';
import {
  createManualResearchEntry,
  discoverProductsForCategory,
  isLiveSearchConfigured,
} from '@/services/productDiscoveryService';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ProductResearchDashboard() {
  useDocumentTitle(
    'AI Product Research & Catalogue',
    'Discover, verify Nigerian supplier pricing, and approve industrial equipment for the HYCOTEX catalogue.',
  );

  const [category, setCategory] = useState<string>(RESEARCH_CATEGORIES[0]);
  const [queue, setQueue] = useState<ResearchedProduct[]>(() => loadResearchQueue());
  const [approved, setApproved] = useState<ResearchedProduct[]>(() => loadApprovedProducts());
  const [searching, setSearching] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Manual entry state
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');
  const [priceType, setPriceType] = useState<PriceType>('Supplier Listed Price');
  const [supplier, setSupplier] = useState('');
  const [supplierUrl, setSupplierUrl] = useState('');
  const [location, setLocation] = useState('Port Harcourt, Nigeria');
  const [description, setDescription] = useState('');

  const updateQueue = (next: ResearchedProduct[]) => {
    setQueue(next);
    saveResearchQueue(next);
  };

  const updateApproved = (next: ResearchedProduct[]) => {
    setApproved(next);
    saveApprovedProducts(next);
  };

  const handleDiscover = async () => {
    setSearching(true);
    setStatusMsg(null);
    try {
      const res = await discoverProductsForCategory(category);
      setStatusMsg(res.message);
      if (res.products.length > 0) {
        const fresh = res.products.filter(
          (p) => !isDuplicateProduct(p, queue) && !isDuplicateProduct(p, approved),
        );
        updateQueue([...fresh, ...queue]);
      }
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Discovery failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleAddManual = () => {
    if (!name.trim() || !supplier.trim()) {
      setStatusMsg('Product name and supplier name are required.');
      return;
    }
    const entry = createManualResearchEntry({
      name,
      brand,
      model,
      category,
      description,
      price: price ? Number(price) : null,
      priceType: price ? priceType : 'Request a Quote',
      supplier,
      supplierUrl,
      location,
    });
    if (isDuplicateProduct(entry, queue) || isDuplicateProduct(entry, approved)) {
      setStatusMsg('Duplicate detected: this product (name + brand + model) already exists.');
      return;
    }
    updateQueue([entry, ...queue]);
    setName('');
    setBrand('');
    setModel('');
    setPrice('');
    setSupplier('');
    setSupplierUrl('');
    setDescription('');
    setShowAdd(false);
    setStatusMsg(`Added "${entry.name}" to the verification queue.`);
  };

  const verifyPrice = (id: string) => {
    const today = new Date().toISOString().slice(0, 10);
    updateQueue(
      queue.map((p) =>
        p.id === id ? { ...p, verificationStatus: 'verified', lastVerified: today } : p,
      ),
    );
  };

  const approveProduct = (item: ResearchedProduct) => {
    if (isDuplicateProduct(item, approved)) {
      setStatusMsg(`"${item.name}" is already in the approved catalogue.`);
      return;
    }
    const approvedItem: ResearchedProduct = { ...item, verificationStatus: 'approved' };
    updateApproved([approvedItem, ...approved]);
    updateQueue(queue.filter((p) => p.id !== item.id));
    setStatusMsg(`Approved "${item.name}" → placed in "${approvedItem.placedCategory}".`);
  };

  const rejectProduct = (id: string) => {
    updateQueue(queue.filter((p) => p.id !== id));
  };

  const verifiedCount = queue.filter((p) => p.verificationStatus === 'verified').length;
  const needsVerifCount = queue.filter((p) => p.verificationStatus === 'needs_verification').length;

  return (
    <>
      <PageHero
        eyebrow="Catalogue Management"
        title="AI PRODUCT RESEARCH & DISCOVERY."
        index="09"
        intro="Discover real industrial equipment from Nigerian suppliers, verify NGN pricing, and approve items into the HYCOTEX catalogue."
      />

      <section className="bg-graphite-950 py-14 text-white">
        <Container>
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'In Research Queue', value: queue.length },
              { label: 'Verified Prices', value: verifiedCount },
              { label: 'Needs Verification', value: needsVerifCount },
              { label: 'Approved in Catalogue', value: approved.length },
            ].map((s) => (
              <div key={s.label} className="rounded-sm border border-white/10 bg-graphite-900/60 p-5">
                <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-charcoal-400">
                  {s.label}
                </p>
                <p className="mt-2 font-display text-3xl font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>

          {/* Controls */}
          <div className="mt-8 flex flex-col gap-4 rounded-sm border border-white/10 bg-graphite-900/50 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Select equipment category"
                className="rounded-sm border border-white/15 bg-graphite-950 px-3.5 py-2.5 text-sm text-white focus:border-teal-400 focus:outline-none"
              >
                {RESEARCH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleDiscover}
                disabled={searching}
                className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white hover:bg-teal-400 disabled:opacity-50"
              >
                {searching ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Discover New Products
              </button>

              <button
                type="button"
                onClick={() => setShowAdd((v) => !v)}
                className="inline-flex items-center gap-2 rounded-sm border border-white/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-charcoal-200 hover:border-teal-400 hover:text-white"
              >
                <Plus className="h-4 w-4" /> Add Supplier Listing
              </button>
            </div>

            <span className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-charcoal-400">
              {isLiveSearchConfigured ? 'Live Search Connected' : 'Local Research Mode'}
            </span>
          </div>

          {statusMsg && (
            <div className="mt-4 flex items-center gap-2 rounded-sm border border-teal-400/30 bg-teal-500/10 px-4 py-3 text-sm text-teal-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{statusMsg}</span>
            </div>
          )}

          {/* Manual Entry Form */}
          {showAdd && (
            <div className="mt-6 rounded-sm border border-white/15 bg-graphite-900 p-6">
              <h2 className="font-display text-lg font-bold text-white">
                Add Researched Nigerian Supplier Listing
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Product name *"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Brand"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Model number"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Price in NGN (optional)"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <select
                  value={priceType}
                  onChange={(e) => setPriceType(e.target.value as PriceType)}
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                >
                  <option value="Supplier Listed Price">Supplier Listed Price</option>
                  <option value="Market Price Estimate">Market Price Estimate</option>
                  <option value="Price Requires Confirmation">Price Requires Confirmation</option>
                  <option value="Request a Quote">Request a Quote</option>
                </select>
                <input
                  type="text"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="Supplier name *"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="url"
                  value={supplierUrl}
                  onChange={(e) => setSupplierUrl(e.target.value)}
                  placeholder="Source URL"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Supplier location"
                  className="rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Technical description..."
                className="mt-4 w-full rounded-sm border border-white/12 bg-graphite-950 px-3 py-2 text-sm text-white"
              />
              <div className="mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={handleAddManual}
                  className="rounded-sm bg-teal-500 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-teal-400"
                >
                  Save to Queue
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-sm border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Research Queue */}
          <div className="mt-10">
            <h2 className="font-display text-xl font-bold text-white">
              Awaiting Review ({queue.length})
            </h2>
            {queue.length === 0 ? (
              <p className="mt-3 text-sm text-charcoal-400">
                No products in the review queue. Use "Discover New Products" or "Add Supplier Listing" above.
              </p>
            ) : (
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {queue.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-sm border border-white/10 bg-graphite-900/70 p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[0.58rem] uppercase tracking-[0.16em] text-teal-400">
                          {item.category} → {item.placedCategory}
                        </p>
                        <h3 className="mt-1 font-display text-lg font-bold text-white">
                          {item.name}
                        </h3>
                        <p className="text-xs text-charcoal-400">
                          {[item.brand, item.model].filter(Boolean).join(' · ') || 'Brand/model unconfirmed'}
                        </p>
                      </div>
                      <span className="rounded-sm border border-white/10 px-2 py-1 font-mono text-[0.58rem] uppercase text-charcoal-300">
                        {item.verificationStatus}
                      </span>
                    </div>

                    <div className="mt-3 text-sm text-charcoal-200">
                      {item.price ? (
                        <p className="font-semibold text-white">
                          NGN {item.price.toLocaleString()}{' '}
                          <span className="font-mono text-[0.62rem] font-normal text-orange-400">
                            ({item.priceType})
                          </span>
                        </p>
                      ) : (
                        <p className="text-orange-400">Request a Quote</p>
                      )}
                      <p className="mt-1 text-xs text-charcoal-400">
                        Source: {item.supplier} ({item.location}) · Verified {item.lastVerified}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => verifyPrice(item.id)}
                        className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase text-charcoal-200 hover:border-teal-400"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> Verify Price
                      </button>
                      <button
                        type="button"
                        onClick={() => approveProduct(item)}
                        className="inline-flex items-center gap-1 rounded-sm bg-teal-500 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase text-white hover:bg-teal-400"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectProduct(item.id)}
                        className="inline-flex items-center gap-1 rounded-sm border border-white/15 px-2.5 py-1.5 font-mono text-[0.6rem] uppercase text-charcoal-400 hover:text-orange-400"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                      {item.sourceUrl && (
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-auto inline-flex items-center gap-1 font-mono text-[0.6rem] uppercase text-teal-400 hover:underline"
                        >
                          Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Approved Catalogue */}
          {approved.length > 0 && (
            <div className="mt-12 border-t border-white/10 pt-8">
              <h2 className="font-display text-xl font-bold text-white">
                Approved in Catalogue ({approved.length})
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {approved.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-sm border border-white/10 bg-graphite-900/40 p-4"
                  >
                    <div>
                      <p className="font-mono text-[0.58rem] uppercase text-teal-400">
                        {item.placedCategory}
                      </p>
                      <p className="font-display text-sm font-bold text-white">{item.name}</p>
                      <p className="text-xs text-charcoal-400">
                        {item.price ? `NGN ${item.price.toLocaleString()}` : 'Request a Quote'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateApproved(approved.filter((p) => p.id !== item.id))}
                      aria-label={`Remove ${item.name}`}
                      className="text-charcoal-500 hover:text-orange-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
