import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Package, Plus, Search, Upload } from 'lucide-react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { supabase } from '@/lib/supabase';
import { uploadProductImage, type DbCategory, type DbProduct } from '@/services/adminApi';
import { formatNaira } from '@/lib/format';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function AdminProducts() {
  useDocumentTitle('Products — HYCOTEX Admin');
  const [products, setProducts] = useState<DbProduct[]>([]);
  const [categories, setCategories] = useState<DbCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const load = async () => {
    if (!supabase) return;
    setLoading(true);
    const [prodRes, catRes] = await Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    ]);
    if (prodRes.error) setError(prodRes.error.message);
    setProducts((prodRes.data as DbProduct[]) ?? []);
    setCategories((catRes.data as DbCategory[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) =>
      !q ? true : `${p.name} ${p.sku ?? ''} ${p.brand ?? ''} ${p.model_number ?? ''}`.toLowerCase().includes(q),
    );
  }, [products, query]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase || !name.trim()) return;
    setSaving(true);
    setError('');

    let imageUrl: string | null = null;
    if (imageFile) {
      const upload = await uploadProductImage(imageFile);
      if (upload.error) {
        setError(upload.error);
        setSaving(false);
        return;
      }
      imageUrl = upload.url;
    }

    const slug = `${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const { error: insErr } = await supabase.from('products').insert({
      name: name.trim(),
      sku: sku.trim() || null,
      slug,
      category_id: categoryId || null,
      selling_price_ngn: price ? Number(price) : null,
      description: description.trim() || null,
      image_url: imageUrl,
      is_active: true,
    });

    setSaving(false);
    if (insErr) {
      setError(insErr.message);
      return;
    }

    setName('');
    setSku('');
    setPrice('');
    setDescription('');
    setImageFile(null);
    setShowForm(false);
    await load();
  };

  const toggleActive = async (product: DbProduct) => {
    if (!supabase) return;
    const { error: err } = await supabase
      .from('products')
      .update({ is_active: !product.is_active })
      .eq('id', product.id);
    if (err) {
      setError(err.message);
      return;
    }
    setError('');
    setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, is_active: !p.is_active } : p)));
  };

  return (
    <AdminLayout title="Product Management" subtitle="Manage HYCOTEX products, photographs, and confirmed pricing">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="rounded-sm border border-white/15 bg-graphite-900 py-2 pl-8 pr-3 text-xs text-white placeholder:text-charcoal-500 focus:border-teal-400 focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-sm bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-400"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          {showForm ? 'Close Form' : 'Add Product'}
        </button>
      </div>

      {error && !showForm && (
        <div className="mt-4 rounded-sm border border-ember-400/40 bg-ember-500/10 p-3 text-xs text-ember-200">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleCreate} className="mt-5 rounded-sm border border-white/10 bg-graphite-900/90 p-5 space-y-4">
          {error && <p className="text-xs text-ember-300">{error}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Product name *"
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            />
            <input
              type="text"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SKU / Internal ref (optional)"
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Confirmed price NGN (leave blank for Request Current Price)"
              className="rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
            />
          </div>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Technical description"
            className="w-full rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-white"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-white/15 bg-graphite-950 px-3 py-2 text-xs text-charcoal-300">
            <Upload className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
            <span>{imageFile ? imageFile.name : 'Upload product photograph'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] ?? null)} />
          </label>
          <div>
            <button type="submit" disabled={saving} className="rounded-sm bg-teal-500 px-4 py-2 text-xs font-semibold text-white">
              {saving ? 'Saving…' : 'Save Product'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="mt-6 text-sm text-charcoal-400">Loading products…</p>
      ) : filtered.length === 0 ? (
        <div className="mt-6 rounded-sm border border-dashed border-white/15 bg-graphite-900/60 p-10 text-center">
          <Package className="mx-auto h-8 w-8 text-charcoal-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-white">No database products yet</p>
          <p className="mt-1 text-xs text-charcoal-400">Click Add Product to create your first verified product record.</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-sm border border-white/10 bg-graphite-900/90">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-graphite-950 font-mono text-[0.58rem] uppercase tracking-[0.14em] text-charcoal-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">SKU</th>
                <th className="px-4 py-3">Selling Price</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-white/5">
                  <td className="px-4 py-3 font-semibold text-white">{p.name}</td>
                  <td className="px-4 py-3 font-mono text-charcoal-400">{p.sku ?? '—'}</td>
                  <td className="px-4 py-3 font-mono text-charcoal-200">
                    {p.selling_price_ngn ? formatNaira(Number(p.selling_price_ngn)) : 'Request Current Price'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void toggleActive(p)}
                      className={`rounded-sm border px-2 py-0.5 font-mono text-[0.55rem] uppercase ${
                        p.is_active
                          ? 'border-teal-400/30 bg-teal-500/15 text-teal-300'
                          : 'border-white/15 bg-graphite-950 text-charcoal-400'
                      }`}
                    >
                      {p.is_active ? 'Active' : 'Archived'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
