import { supabase } from '@/lib/supabase';
import type { AdminRole } from '@/context/AdminAuthContext';

export interface DbCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
}

export interface DbProduct {
  id: string;
  sku: string | null;
  slug: string;
  name: string;
  category_id: string | null;
  brand: string | null;
  model_number: string | null;
  description: string | null;
  image_url: string | null;
  selling_price_ngn: number | null;
  procurement_cost_ngn: number | null;
  is_active: boolean;
  created_at: string;
}

export interface DbInventoryRow {
  id: string;
  product_id: string;
  availability_status: 'IN_STOCK' | 'AVAILABLE_ON_REQUEST' | 'SOURCING_REQUIRED';
  available_quantity: number;
  minimum_threshold: number;
  last_updated_at: string;
  products?: { name: string; sku: string | null } | null;
}

export interface DbStockMovement {
  id: string;
  product_id: string;
  movement_type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity_delta: number;
  reason: string | null;
  reference: string | null;
  created_at: string;
  products?: { name: string } | null;
}

export interface DbCustomer {
  id: string;
  full_name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  location: string | null;
  category: string | null;
  follow_up_status: string;
  notes: string | null;
  created_at: string;
}

export interface DbSupplier {
  id: string;
  company_name: string;
  contact_person: string | null;
  phone: string | null;
  email: string | null;
  location: string | null;
  equipment_categories: string[];
  verification_status: 'verified' | 'pending' | 'unverified';
  notes: string | null;
  created_at: string;
}

export interface DbEnquiryItem {
  id: string;
  product_name: string;
  category_name: string | null;
  quantity: number;
}

export interface DbEnquiry {
  id: string;
  /** Present after migration 007; the UI derives a reference from id otherwise. */
  reference?: string | null;
  full_name: string;
  company_name: string | null;
  email: string;
  phone: string;
  delivery_location: string;
  preferred_contact: string;
  additional_requirements: string | null;
  source?: string | null;
  status: string;
  notification_status: 'pending' | 'sent' | 'failed' | 'not_configured' | null;
  notification_error: string | null;
  notification_attempted_at: string | null;
  notification_sent_at: string | null;
  /** Present after migration 007. */
  whatsapp_follow_up?: string | null;
  created_at: string;
  enquiry_items?: DbEnquiryItem[];
}

export interface DbQuotation {
  id: string;
  quote_number: string;
  customer_id: string | null;
  delivery_charge_ngn: number;
  installation_charge_ngn: number;
  total_amount_ngn: number;
  validity_days: number;
  terms_and_conditions: string | null;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Expired' | 'Declined';
  created_at: string;
  customers?: { full_name: string; company_name: string | null } | null;
}

export interface DbOrder {
  id: string;
  order_number: string;
  customer_id: string | null;
  total_amount_ngn: number;
  status: 'Confirmed' | 'Procurement' | 'In Transit' | 'Delivered' | 'Cancelled';
  created_at: string;
  customers?: { full_name: string; company_name: string | null } | null;
}

export interface DbProfile {
  id: string;
  full_name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}

export async function submitPublicEnquiry(payload: {
  fullName: string;
  email: string;
  phone: string;
  deliveryLocation: string;
  companyName?: string;
  preferredContact: string;
  additionalRequirements?: string;
  items: { product_name: string; category_name?: string; quantity: number }[];
}): Promise<{ id: string | null; error: string | null }> {
  if (!supabase) return { id: null, error: 'Supabase not configured' };
  const { data, error } = await supabase.rpc('submit_public_enquiry', {
    p_full_name: payload.fullName,
    p_email: payload.email,
    p_phone: payload.phone,
    p_delivery_location: payload.deliveryLocation,
    p_company_name: payload.companyName ?? null,
    p_preferred_contact: payload.preferredContact,
    p_additional_requirements: payload.additionalRequirements ?? null,
    p_items: payload.items,
  });
  if (error) return { id: null, error: error.message };
  return { id: (data as string) ?? null, error: null };
}

export async function uploadProductImage(file: File): Promise<{ url: string | null; error: string | null }> {
  if (!supabase) return { url: null, error: 'Supabase not configured' };
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp';
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  });
  if (error) return { url: null, error: error.message };
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return { url: data.publicUrl, error: null };
}

export async function fetchOverviewMetrics() {
  if (!supabase) return null;
  const [products, categories, inventory, enquiries, quotations, orders] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('inventory').select('availability_status, available_quantity, minimum_threshold'),
    supabase.from('enquiries').select('id, status, created_at, full_name, notification_status').order('created_at', { ascending: false }).limit(10),
    supabase.from('quotations').select('id, status, total_amount_ngn'),
    supabase.from('orders').select('id, status, total_amount_ngn, created_at').order('created_at', { ascending: false }).limit(10),
  ]);

  const invRows = inventory.data ?? [];
  const inStockCount = invRows.filter((r) => r.availability_status === 'IN_STOCK').length;
  const lowStockCount = invRows.filter((r) => r.available_quantity <= r.minimum_threshold).length;
  const sourcingCount = invRows.filter((r) => r.availability_status === 'SOURCING_REQUIRED').length;

  const deliveredRevenue = (orders.data ?? [])
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + Number(o.total_amount_ngn || 0), 0);

  return {
    totalProducts: products.count ?? 0,
    totalCategories: categories.count ?? 0,
    inStockCount,
    lowStockCount,
    sourcingCount,
    pendingEnquiries: (enquiries.data ?? []).filter((e) => e.status === 'New' || e.status === 'Under Review').length,
    outstandingQuotations: (quotations.data ?? []).filter((q) => q.status === 'Draft' || q.status === 'Sent').length,
    confirmedOrders: (orders.data ?? []).filter((o) => o.status !== 'Cancelled').length,
    confirmedRevenueNgn: deliveredRevenue,
    recentEnquiries: enquiries.data ?? [],
    recentOrders: orders.data ?? [],
  };
}
