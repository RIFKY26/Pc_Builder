import { components, type Build, type Component, type Cpu, type Gpu } from "@/data/pc-components";

export type Use = "Gaming" | "Editing" | "Coding" | "Office";
type Slot = keyof Build;
type State = { build: Partial<Build>; spent: number; score: number };
type Weights = Record<Slot, number> & { ramCap: number; storageCap: number; cpuCap: number; gpuCap: number };

// Porsi maksimal budget untuk RAM, agar tidak boros kapasitas.
const RAM_SHARE: Partial<Record<Use, number>> = { Editing: .15, Coding: .15 };
const SLOT_ORDER: Slot[] = ["cpu", "gpu", "motherboard", "ram", "storage", "psu", "casing"];
// Jumlah titik harga yang dipertahankan per profil kompatibilitas.
const POINTS_PER_PROFILE = 8;
const WEIGHTS: Record<Use, Weights> = {
  // Cap = titik jenuh: di atasnya, komponen lebih mahal tidak menambah skor.
  Gaming: { cpu: .30, gpu: .48, ram: .09, storage: .07, motherboard: .02, psu: .02, casing: .02, ramCap: 64, storageCap: 4000, cpuCap: 102, gpuCap: 190 },
  Editing: { cpu: .36, gpu: .38, ram: .12, storage: .09, motherboard: .02, psu: .02, casing: .01, ramCap: 256, storageCap: 8000, cpuCap: 500, gpuCap: 460 },
  Coding: { cpu: .52, gpu: .10, ram: .18, storage: .12, motherboard: .04, psu: .02, casing: .02, ramCap: 256, storageCap: 4000, cpuCap: 380, gpuCap: 110 },
  Office: { cpu: .42, gpu: .02, ram: .22, storage: .22, motherboard: .05, psu: .03, casing: .04, ramCap: 32, storageCap: 2000, cpuCap: 45, gpuCap: 3 },
};

export const INTEGRATED_GPU: Gpu = { id: "igpu", name: "Grafis Terintegrasi (iGPU)", price: 0, tdp: 0, length: 0, tier: "low", score: 3, computeScore: 3, integrated: true };

export const estimatedWatts = (cpu: Cpu, gpu: Gpu) => cpu.tdp + gpu.tdp;
/** (CPU + GPU + overhead) x 1,25. Overhead lebih besar untuk kelas atas dan workstation. */
export function requiredPsuWatts(cpu: Cpu, gpu: Gpu): number {
  const overhead = cpu.tier === "workstation" || gpu.tier === "workstation" ? 200 : estimatedWatts(cpu, gpu) >= 350 ? 120 : 75;
  return Math.ceil((estimatedWatts(cpu, gpu) + overhead) * 1.25);
}

// Varian merek dari model yang sama digabung, diambil yang termurah. Tidak ada pemotongan kandidat.
function candidates(slot: Slot): Component[] {
  const unique = new Map<string, Component>();
  for (const item of components[slot] as Component[]) {
    const key = item.model ?? item.name;
    const current = unique.get(key);
    if (!current || item.price < current.price) unique.set(key, item);
  }
  const list = [...unique.values()];
  return slot === "gpu" ? [INTEGRATED_GPU, ...list] : list;
}
const DOMAINS = SLOT_ORDER.map(candidates);
const PSU_SIZES = [...new Set(components.psu.map((psu) => psu.wattage))].sort((a, b) => a - b);

function compatible(build: Partial<Build>): boolean {
  const { cpu, gpu, motherboard, ram, psu, casing } = build;
  if (cpu && gpu?.integrated && !cpu.hasIntegratedGraphics) return false;
  // Aturan keseimbangan: CPU entry tidak dipasangkan dengan RAM berlebihan.
  if (cpu && ram && ram.size > (cpu.multiScore < 25 ? 16 : cpu.multiScore < 35 ? 32 : Infinity)) return false;
  if (cpu && gpu && cpu.tier !== "workstation" && gpu.score > cpu.gameScore * 2.2) return false;
  if (cpu && motherboard && cpu.socket !== motherboard.socket) return false;
  if (ram && motherboard && ram.type !== motherboard.ramType) return false;
  if (psu && cpu && gpu) {
    const need = requiredPsuWatts(cpu, gpu);
    // Batas atas mencegah PSU jumbo pada rakitan hemat daya.
    if (psu.wattage < need || psu.wattage > Math.max(650, need * 1.6)) return false;
  }
  if (casing && gpu && gpu.length > casing.maxGpuLength) return false;
  if (casing && motherboard && !casing.formSupport.includes(motherboard.formFactor)) return false;
  return true;
}

// Skor cekung (akar) supaya budget tersebar seimbang, tidak habis di satu komponen.
function itemScore(slot: Slot, item: Component, use: Use): number {
  const w = WEIGHTS[use];
  let value = item.price / (use === "Office" ? 800_000 : 25_000_000);
  if ("gameScore" in item) value = use === "Gaming" ? item.gameScore / w.cpuCap : Math.min(item.multiScore, w.cpuCap) / w.cpuCap;
  else if ("computeScore" in item) value = Math.min(use === "Gaming" ? item.score : item.computeScore, w.gpuCap) / w.gpuCap;
  else if ("size" in item) value = Math.min(item.size, w.ramCap) / w.ramCap;
  else if ("capacity" in item) value = (Math.min(item.capacity, w.storageCap) / w.storageCap) * (item.interface === "NVMe" ? 1 : .8);
  return w[slot] * Math.sqrt(Math.min(1, value));
}

// Hanya batasan yang masih memengaruhi pilihan berikutnya.
function profile({ cpu, gpu, motherboard, ram, psu, casing }: Partial<Build>): string {
  const need = cpu && gpu && !psu ? PSU_SIZES.find((size) => size >= requiredPsuWatts(cpu, gpu)) : "";
  return [
    !motherboard && cpu?.socket, !gpu && cpu && `${cpu.gameScore >= 60}${cpu.gameScore >= 85}${cpu.hasIntegratedGraphics}${Math.ceil(cpu.tdp / 60)}`, !ram && cpu && cpu.multiScore < 35,
    !ram && motherboard?.ramType, !casing && motherboard?.formFactor, need, !casing && gpu?.length,
  ].join("|");
}

// Per profil: buang yang lebih mahal tetapi tidak lebih baik, lalu ambil titik merata dari termurah sampai terbaik.
function prune(states: State[]): State[] {
  const groups = new Map<string, State[]>();
  for (const state of states) {
    const key = profile(state.build);
    const group = groups.get(key);
    if (group) group.push(state); else groups.set(key, [state]);
  }
  return [...groups.values()].flatMap((group) => {
    group.sort((a, b) => a.spent - b.spent || b.score - a.score);
    const front: State[] = [];
    for (const state of group) if (!front.length || state.score > front[front.length - 1].score) front.push(state);
    if (front.length <= POINTS_PER_PROFILE) return front;
    return Array.from({ length: POINTS_PER_PROFILE }, (_, i) => front[Math.round(i * (front.length - 1) / (POINTS_PER_PROFILE - 1))]);
  });
}

function search(budget: number, score: (slot: Slot, item: Component) => number, ramLimit = Infinity, minRam = 0): Build | null {
  const minimums = DOMAINS.map((domain) => Math.min(...domain.map((item) => item.price)));
  let beam: State[] = [{ build: {}, spent: 0, score: 0 }];
  for (let index = 0; index < SLOT_ORDER.length; index += 1) {
    const slot = SLOT_ORDER[index];
    const remaining = minimums.slice(index + 1).reduce((sum, price) => sum + price, 0);
    const next: State[] = [];
    for (const item of DOMAINS[index]) {
      if ("size" in item && (item.price > ramLimit || item.size < minRam)) continue;
      const value = score(slot, item);
      for (const state of beam) {
        const spent = state.spent + item.price;
        if (spent + remaining > budget) continue;
        const build = { ...state.build, [slot]: item };
        if (compatible(build)) next.push({ build, spent, score: state.score + value });
      }
    }
    if (!next.length) return null;
    beam = prune(next);
  }
  // Skor tertinggi; bila seri, yang lebih murah.
  return beam.reduce((best, state) => state.score > best.score || (state.score === best.score && state.spent < best.spent) ? state : best).build as Build;
}

export function recommendBuild(budget: number, use: Use): Build | null {
  if (!Number.isFinite(budget) || budget <= 0) return null;
  return search(budget, (slot, item) => itemScore(slot, item, use), budget * (RAM_SHARE[use] ?? 1), RAM_SHARE[use] && budget >= 5_000_000 ? 16 : 0);
}

export const totalPrice = (build: Build) => Object.values(build).reduce((sum, item) => sum + item.price, 0);
export const minimumBuildPrice = () => totalPrice(search(Number.MAX_SAFE_INTEGER, () => 0) as Build);

export function buildClass(build: Build): string {
  const total = totalPrice(build);
  if (build.cpu.tier === "workstation" || total >= 130_000_000) return "Workstation";
  if (total >= 60_000_000) return "Enthusiast";
  if (total >= 25_000_000) return "High-End";
  return total >= 8_000_000 ? "Mid-Range" : "Entry";
}

export type CompatibilityCheck = { label: string; value: string; ok: boolean };
export const compatibility = (build: Build): CompatibilityCheck[] => {
  const { cpu, gpu, motherboard, ram, psu, casing } = build;
  const need = requiredPsuWatts(cpu, gpu);
  return [
    { label: "Socket", value: `${cpu.socket} cocok dengan motherboard`, ok: cpu.socket === motherboard.socket },
    { label: "Memori", value: `${ram.type.replace("_", " ")} · ${ram.size} GB`, ok: ram.type === motherboard.ramType },
    { label: "Daya PSU", value: `${psu.wattage}W PSU · minimal ${need}W`, ok: psu.wattage >= need },
    { label: "Grafis", value: gpu.integrated ? "iGPU dari prosesor" : `${gpu.length} mm · casing hingga ${casing.maxGpuLength} mm`, ok: gpu.integrated ? cpu.hasIntegratedGraphics : gpu.length <= casing.maxGpuLength },
    { label: "Casing", value: `Mendukung ${motherboard.formFactor}`, ok: casing.formSupport.includes(motherboard.formFactor) },
  ];
};
