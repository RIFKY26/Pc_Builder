import { components, type Build, type Component, type Tier } from "@/data/pc-components";

type BuildSlot = keyof Build;
type BuildState = { build: Partial<Build>; spent: number };

const SLOT_ORDER: BuildSlot[] = ["cpu", "motherboard", "gpu", "ram", "psu", "storage", "casing"];
const MAX_CANDIDATES_PER_CATEGORY = 24;
const MAX_BEAM_WIDTH = 48;
const BRANDS = ["CoolerMaster", "TeamGroup", "Cube Gaming", "Gigabyte", "Kingston", "Seagate", "Corsair", "Samsung", "Seasonic", "Paradox", "Tecware", "Adata", "Asrock", "Galax", "Zotac", "Palit", "NZXT", "Lian Li", "BeQuiet", "Asus", "MSI", "FSP", "WD", "G.Skill"];

function candidateKey(item: Component): string {
  let model = item.name;
  for (const brand of BRANDS) {
    if (model.startsWith(`${brand} `)) { model = model.slice(brand.length + 1); break; }
  }
  return `${model}|${"socket" in item ? item.socket : ""}|${"type" in item ? item.type : ""}|${"ramType" in item ? item.ramType : ""}|${"wattage" in item ? item.wattage : ""}|${"maxGpuLength" in item ? item.maxGpuLength : ""}`;
}

function getCandidates(slot: BuildSlot): Component[] {
  const source = components[slot] as Component[];
  const unique = new Map<string, Component>();
  for (const item of source) {
    const key = candidateKey(item);
    const current = unique.get(key);
    // Keep the least expensive brand for each otherwise identical model/spec.
    if (!current || item.price < current.price) unique.set(key, item);
  }
  return [...unique.values()].sort((a, b) => b.price - a.price).slice(0, MAX_CANDIDATES_PER_CATEGORY);
}

function isCompatible(build: Partial<Build>, slot: BuildSlot, item: Component): boolean {
  if (slot === "cpu" && "socket" in item && build.motherboard && item.socket !== build.motherboard.socket) return false;
  if (slot === "motherboard" && "ramType" in item) {
    if (build.cpu && item.socket !== build.cpu.socket) return false;
    if (build.ram && item.ramType !== build.ram.type) return false;
  }
  if (slot === "gpu" && "length" in item) {
    if (build.casing && item.length > build.casing.maxGpuLength) return false;
    if (build.cpu && build.psu && build.psu.wattage < build.cpu.tdp + item.tdp + 50) return false;
  }
  if (slot === "ram" && "type" in item && build.motherboard && item.type !== build.motherboard.ramType) return false;
  if (slot === "psu" && "wattage" in item && build.cpu && build.gpu && item.wattage < build.cpu.tdp + build.gpu.tdp + 50) return false;
  if (slot === "casing" && "maxGpuLength" in item) {
    if (build.gpu && build.gpu.length > item.maxGpuLength) return false;
    if (build.motherboard && !item.formSupport.includes(build.motherboard.formFactor)) return false;
  }
  return true;
}

function profileKey(state: BuildState): string {
  const { cpu, motherboard, gpu } = state.build;
  return `${cpu?.socket || "any"}|${motherboard?.ramType || "any"}|${gpu?.tier || "any"}`;
}

function pruneBeam(states: BuildState[]): BuildState[] {
  states.sort((a, b) => b.spent - a.spent);
  const selected: BuildState[] = [];
  const profileCounts = new Map<string, number>();
  const cheapestByProfile = new Map<string, BuildState>();
  for (const state of states) {
    const key = profileKey(state);
    const current = cheapestByProfile.get(key);
    if (!current || state.spent < current.spent) cheapestByProfile.set(key, state);
  }
  // Keep a low-cost representative of every compatibility profile so low budgets
  // cannot be crowded out by otherwise stronger (but unaffordable) partial builds.
  for (const state of cheapestByProfile.values()) {
    if (selected.length >= MAX_BEAM_WIDTH) break;
    selected.push(state);
    profileCounts.set(profileKey(state), 1);
  }
  for (const state of states) {
    if (selected.includes(state)) continue;
    const key = profileKey(state);
    const count = profileCounts.get(key) || 0;
    if (count < 8 && selected.length < MAX_BEAM_WIDTH) {
      selected.push(state);
      profileCounts.set(key, count + 1);
    }
  }
  return selected;
}

/**
 * Bounded beam search. Catalog brands with identical specs are collapsed, each
 * category is capped at 24 models, and at most 48 partial builds continue per
 * step (8,064 expansions maximum over this seven-component build).
 */
export function recommendBuild(budget: number, tier: Tier): Build | null {
  if (!Number.isFinite(budget) || budget <= 0) return null;

  const domains = SLOT_ORDER.map((slot) => getCandidates(slot));
  if (domains.some((domain) => domain.length === 0)) return null;
  const minimumPrices = domains.map((domain) => Math.min(...domain.map((item) => item.price)));
  let beam: BuildState[] = [{ build: {}, spent: 0 }];

  for (let index = 0; index < SLOT_ORDER.length; index += 1) {
    const slot = SLOT_ORDER[index];
    const candidates = domains[index];
    const minimumRemaining = minimumPrices.slice(index + 1).reduce((sum, price) => sum + price, 0);
    const next: BuildState[] = [];

    for (const state of beam) {
      for (const item of candidates) {
        if (tier === "high" && (slot === "cpu" || slot === "gpu") && "tier" in item && item.tier === "low") continue;
        const spent = state.spent + item.price;
        // Budget lower bound prevents expanding a partial build that cannot fit the cheapest remaining parts.
        if (spent + minimumRemaining > budget) continue;
        if (!isCompatible(state.build, slot, item)) continue;
        next.push({ build: { ...state.build, [slot]: item }, spent });
      }
    }

    if (next.length === 0) return null;
    beam = pruneBeam(next);
  }

  const best = beam.find((state) => state.spent <= budget);
  if (!best) return null;
  return best.build as Build;
}

export const totalPrice = (build: Build) => Object.values(build).reduce((sum, item) => sum + item.price, 0);
export const estimatedWatts = (build: Build) => build.cpu.tdp + build.gpu.tdp;
export type CompatibilityCheck = { label: string; value: string; ok: boolean };
export const compatibility = (build: Build): CompatibilityCheck[] => [
  { label: "Socket", value: `${build.cpu.socket} cocok dengan motherboard`, ok: build.cpu.socket === build.motherboard.socket },
  { label: "Memori", value: `${build.ram.type} · ${build.ram.size} GB`, ok: build.ram.type === build.motherboard.ramType },
  { label: "Daya PSU", value: `${build.psu.wattage}W PSU · kebutuhan ${estimatedWatts(build) + 50}W`, ok: build.psu.wattage >= estimatedWatts(build) + 50 },
  { label: "Ukuran GPU", value: `${build.gpu.length} mm · casing hingga ${build.casing.maxGpuLength} mm`, ok: build.gpu.length <= build.casing.maxGpuLength },
];
