import { createHash } from "node:crypto";
import { NextResponse } from "next/server";

const SHOPEE_API = "https://open-api.affiliate.shopee.co.id/graphql";
type ProductOffer = { productName?: string; productLink?: string; offerLink?: string; priceMin?: string | number; priceMax?: string | number };
type ShopeeResponse = { data?: { productOfferV2?: { nodes?: ProductOffer[] }; generateShortLink?: { shortLink?: string } }; errors?: { message?: string }[] };
type LinkResult = { name: string; url: string; priceMin?: number; priceMax?: number; source: "manual" | "api" | "search" };

function searchUrl(name: string) {
  const destination = `https://shopee.co.id/search?keyword=${encodeURIComponent(name)}`;
  const affiliateId = process.env.NEXT_PUBLIC_SHOPEE_AFFILIATE_ID?.trim();
  if (!affiliateId) return destination;
  return `https://s.shopee.co.id/an_redir?origin_link=${encodeURIComponent(destination)}?&affiliate_id=${encodeURIComponent(affiliateId)}`;
}

async function affiliateRequest(query: string, variables: Record<string, unknown>): Promise<ShopeeResponse> {
  const appId = process.env.SHOPEE_AFFILIATE_APP_ID?.trim();
  const secret = process.env.SHOPEE_AFFILIATE_SECRET?.trim();
  if (!appId || !secret) throw new Error("Shopee Affiliate Open API credentials are not configured.");
  const payload = JSON.stringify({ query, variables });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = createHash("sha256").update(`${appId}${timestamp}${payload}${secret}`).digest("hex");
  const response = await fetch(SHOPEE_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
    },
    body: payload,
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Shopee Affiliate API returned ${response.status}.`);
  const data = await response.json() as ShopeeResponse;
  if (data.errors?.length) throw new Error(data.errors[0]?.message || "Shopee Affiliate API request failed.");
  return data;
}

async function createAffiliateLink(name: string): Promise<LinkResult> {
  const search = await affiliateRequest(
    "query ProductOfferV2($keyword: String, $page: Int, $limit: Int) { productOfferV2(keyword: $keyword, page: $page, limit: $limit) { nodes { productName productLink offerLink priceMin priceMax } } }",
    { keyword: name, page: 1, limit: 5 },
  );
  const products = search.data?.productOfferV2?.nodes || [];
  const product = products.find((item) => item.productLink && item.productName) || products[0];
  if (!product) throw new Error(`No Shopee offer found for ${name}.`);
  const existingAffiliateLink = product.offerLink;
  if (existingAffiliateLink) return { name, url: existingAffiliateLink, priceMin: Number(product.priceMin) || undefined, priceMax: Number(product.priceMax) || undefined, source: "api" };
  if (!product.productLink) throw new Error(`Shopee offer for ${name} has no product URL.`);

  const generated = await affiliateRequest(
    "mutation GenerateShortLink($originUrl: String!, $subIds: [String]) { generateShortLink(input: { originUrl: $originUrl, subIds: $subIds }) { shortLink } }",
    { originUrl: product.productLink, subIds: ["pc-builder"] },
  );
  const shortLink = generated.data?.generateShortLink?.shortLink;
  if (!shortLink) throw new Error(`Shopee did not return a short link for ${name}.`);
  return { name, url: shortLink, priceMin: Number(product.priceMin) || undefined, priceMax: Number(product.priceMax) || undefined, source: "api" };
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { items?: { name?: unknown; shopeeAffiliateUrl?: unknown }[] };
    const items = body.items;
    if (!Array.isArray(items) || items.length < 1 || items.length > 20) {
      return NextResponse.json({ error: "Kirim 1 sampai 20 komponen untuk membuat tautan Shopee." }, { status: 400 });
    }
    const credentialsConfigured = Boolean(process.env.SHOPEE_AFFILIATE_APP_ID?.trim() && process.env.SHOPEE_AFFILIATE_SECRET?.trim());
    const links = await Promise.all(items.map(async (item): Promise<LinkResult> => {
      const name = typeof item.name === "string" ? item.name.trim().slice(0, 180) : "";
      if (!name) return { name, url: searchUrl("komponen PC"), source: "search" };
      if (typeof item.shopeeAffiliateUrl === "string") {
        try {
          const manual = new URL(item.shopeeAffiliateUrl);
          if (manual.protocol === "https:" && (manual.hostname === "shopee.co.id" || manual.hostname.endsWith(".shopee.co.id"))) {
            return { name, url: manual.toString(), source: "manual" };
          }
        } catch { /* ignore invalid manual values and use automatic generation */ }
      }
      if (credentialsConfigured) {
        try { return await createAffiliateLink(name); }
        catch { /* API permissions, rate limits, or no match fall back to Shopee search */ }
      }
      return { name, url: searchUrl(name), source: "search" };
    }));
    return NextResponse.json({ links, mode: credentialsConfigured ? "affiliate-api-with-search-fallback" : "search-fallback" }, { headers: { "Cache-Control": "private, max-age=300" } });
  } catch {
    return NextResponse.json({ error: "Tautan Shopee belum bisa dibuat. Coba lagi sebentar." }, { status: 400 });
  }
}
