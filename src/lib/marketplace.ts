import type { Component } from "@/data/pc-components";

export type ShopeeLink = { name: string; url: string; priceMin?: number; priceMax?: number; source: "manual" | "api" | "search" };

export function getManualShopeeUrl(component: Pick<Component, "name" | "shopeeAffiliateUrl">): string | undefined {
  return component.shopeeAffiliateUrl?.trim() || undefined;
}

export function getShopeeSearchUrl(name: string): string {
  const destination = `https://shopee.co.id/search?keyword=${encodeURIComponent(name)}`;
  const affiliateId = process.env.NEXT_PUBLIC_SHOPEE_AFFILIATE_ID?.trim();
  return affiliateId
    ? `https://s.shopee.co.id/an_redir?origin_link=${encodeURIComponent(destination)}?&affiliate_id=${encodeURIComponent(affiliateId)}`
    : destination;
}

export async function getShopeeLinks(components: Pick<Component, "name" | "shopeeAffiliateUrl">[]): Promise<ShopeeLink[]> {
  const manual = components.map((component) => getManualShopeeUrl(component));
  const response = await fetch("/api/shopee-link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: components.map((component) => ({ name: component.name, shopeeAffiliateUrl: getManualShopeeUrl(component) })) }),
  });
  if (!response.ok) return components.map((component, index) => ({ name: component.name, url: manual[index] || getShopeeSearchUrl(component.name), source: manual[index] ? "manual" : "search" }));
  const result = await response.json() as { links?: ShopeeLink[] };
  return result.links || components.map((component, index) => ({ name: component.name, url: manual[index] || getShopeeSearchUrl(component.name), source: manual[index] ? "manual" : "search" }));
}
