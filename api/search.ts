/**
 * Serverless Nigerian Industrial Equipment Search Proxy (Vercel / Node-compatible).
 *
 * Environment variables (server-side ONLY — never prefix with VITE_):
 *   SERPER_API_KEY  — optional Serper.dev Google Search API key
 *
 * Accepts POST { category: string, country?: string, currency?: string }
 * Returns { products: ResearchedProduct[] }
 */

interface SearchRequest {
  category?: string;
}

interface SerperOrganic {
  title?: string;
  link?: string;
  snippet?: string;
  imageUrl?: string;
}

function extractNgnPrice(text: string): number | null {
  const match = text.match(/(?:₦|NGN)\s*([\d,]+(?:\.\d{1,2})?)/i);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(num) && num > 0 ? num : null;
}

export default async function handler(
  req: { method?: string; body?: SearchRequest },
  res: { status: (code: number) => { json: (body: unknown) => void } },
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const category = (req.body?.category || '').trim().slice(0, 120);
  if (!category) {
    return res.status(400).json({ error: 'Category is required' });
  }

  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'SERPER_API_KEY is not configured on the server.',
      products: [],
    });
  }

  const query = `${category} price Nigeria NGN supplier`;
  const upstream = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: query, gl: 'ng', num: 8 }),
  });

  if (!upstream.ok) {
    return res.status(502).json({ error: `Upstream search failed (${upstream.status})` });
  }

  const data = (await upstream.json()) as { organic?: SerperOrganic[] };
  const today = new Date().toISOString().slice(0, 10);

  const products = (data.organic ?? []).map((item, idx) => {
    const snippet = item.snippet || '';
    const price = extractNgnPrice(`${item.title || ''} ${snippet}`);
    const hostname = item.link ? new URL(item.link).hostname.replace(/^www\./, '') : 'Unknown';

    return {
      id: `live-${Date.now()}-${idx}`,
      name: item.title || category,
      brand: '',
      model: '',
      category,
      placedCategory: category,
      description: snippet,
      image: item.imageUrl || '',
      specifications: {},
      price,
      currency: 'NGN' as const,
      priceType: price ? 'Supplier Listed Price' : 'Request a Quote',
      supplier: hostname,
      supplierUrl: item.link || '',
      sourceUrl: item.link || '',
      sourceName: hostname,
      location: 'Nigeria',
      availabilityStatus: 'Confirm with supplier',
      verificationStatus: price ? 'pending' : 'needs_verification',
      lastVerified: today,
      dateAdded: today,
    };
  });

  return res.status(200).json({ products });
}
