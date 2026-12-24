import { components, type Build, type Tier } from "@/data/pc-components";

export function recommendBuild(budget: number, tier: Tier): Build | null {
  const cpus = [...components.cpu].sort((a,b)=>b.price-a.price);
  const gpus = [...components.gpu].sort((a,b)=>b.price-a.price);
  const boards = [...components.motherboard].sort((a,b)=>b.price-a.price);
  const rams = [...components.ram].sort((a,b)=>b.price-a.price);
  const psus = [...components.psu].sort((a,b)=>b.price-a.price);
  const storages = [...components.storage].sort((a,b)=>b.price-a.price);
  const cases = [...components.casing].sort((a,b)=>b.price-a.price);
  for (const cpu of cpus) for (const motherboard of boards) {
    if (cpu.socket !== motherboard.socket) continue;
    for (const gpu of gpus) {
      if (tier === "high" && (cpu.tier === "low" || gpu.tier === "low")) continue;
      for (const ram of rams) {
        if (ram.type !== motherboard.ramType) continue;
        for (const psu of psus) {
          if (psu.wattage < cpu.tdp + gpu.tdp + 50) continue;
          for (const storage of storages) for (const casing of cases) {
            if (gpu.length > casing.maxGpuLength || !casing.formSupport.includes(motherboard.formFactor)) continue;
            const build = {cpu,motherboard,gpu,ram,psu,storage,casing};
            if (Object.values(build).reduce((sum,item)=>sum+item.price,0) <= budget) return build;
          }
        }
      }
    }
  }
  return null;
}

export const totalPrice = (build: Build) => Object.values(build).reduce((sum,item)=>sum+item.price,0);
export const estimatedWatts = (build: Build) => build.cpu.tdp + build.gpu.tdp;
export type CompatibilityCheck = { label: string; value: string; ok: boolean };
export const compatibility = (build: Build): CompatibilityCheck[] => [
  { label: "Socket", value: `${build.cpu.socket} cocok dengan motherboard`, ok: build.cpu.socket === build.motherboard.socket },
  { label: "Memori", value: `${build.ram.type} · ${build.ram.size} GB`, ok: build.ram.type === build.motherboard.ramType },
  { label: "Daya PSU", value: `${build.psu.wattage}W PSU · kebutuhan ${estimatedWatts(build)+50}W`, ok: build.psu.wattage >= estimatedWatts(build)+50 },
  { label: "Ukuran GPU", value: `${build.gpu.length} mm · casing hingga ${build.casing.maxGpuLength} mm`, ok: build.gpu.length <= build.casing.maxGpuLength },
];
