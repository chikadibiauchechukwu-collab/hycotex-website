import { supabase } from '@/lib/supabase';

export interface PublicOrderResult {
  order_id: string;
  order_number: string;
  total_amount_ngn: number;
}

export interface TrackedOrder {
  order_number: string;
  status: string;
  payment_status: string;
  total_amount_ngn: number;
  delivery_city: string | null;
  delivery_state: string | null;
  created_at: string;
  items: { product_name: string; quantity: number; unit_price_ngn: number }[];
}

export async function createPublicOrder(payload: {
  fullName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  companyName?: string;
  orderNotes?: string;
  items: { product_id?: string; product_name: string; quantity: number }[];
}): Promise<{ data: PublicOrderResult | null; error: string | null }> {
  if (!supabase) {
    return { data: null, error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase.rpc('create_public_order', {
    p_full_name: payload.fullName,
    p_email: payload.email,
    p_phone: payload.phone,
    p_delivery_address: payload.deliveryAddress,
    p_delivery_city: payload.deliveryCity,
    p_delivery_state: payload.deliveryState,
    p_company_name: payload.companyName ?? null,
    p_order_notes: payload.orderNotes ?? null,
    p_items: payload.items,
  });

  if (error) {
    return { data: null, error: error.message };
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    return { data: null, error: 'Order could not be created.' };
  }

  return { data: row as PublicOrderResult, error: null };
}

export async function trackPublicOrder(
  orderNumber: string,
  email: string,
): Promise<{ data: TrackedOrder | null; error: string | null }> {
  if (!supabase) {
    return { data: null, error: 'Order tracking requires a live Supabase connection.' };
  }

  const { data, error } = await supabase.rpc('track_public_order', {
    p_order_number: orderNumber.trim(),
    p_email: email.trim(),
  });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: (data as TrackedOrder | null) ?? null, error: null };
}
