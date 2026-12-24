"use client";

import { useEffect, useMemo, useState } from "react";
import type { Build, Tier } from "@/data/pc-components";
import { compatibility, recommendBuild, totalPrice, type CompatibilityCheck } from "@/lib/builder";
import { getShopeeLinks, type ShopeeLink } from "@/lib/marketplace";

const idrFormat = new Intl.NumberFormat("id-ID", { style:"currency",currency:"IDR",maximumFractionDigits:0 });
const idr = (value: number) => idrFormat.format(value);
const slots = ["cpu","gpu","motherboard","ram","storage","psu","casing"] as const;
const labels = { cpu:"Processor",gpu:"Kartu grafis",motherboard:"Motherboard",ram:"Memori",storage:"Penyimpanan",psu:"Power supply",casing:"Casing" };
const descriptions = { cpu:"Otak utama sistem",gpu:"Performa grafis",motherboard:"Fondasi komponen",ram:"Memori multitasking",storage:"Ruang untuk file",psu:"Pasokan daya",casing:"Ruang dan airflow" };
const uses: {label:string;key:Tier;icon:string}[] = [{label:"Gaming",key:"mid",icon:"◈"},{label:"Editing",key:"high",icon:"◫"},{label:"Coding",key:"mid",icon:"⌘"},{label:"Office",key:"low",icon:"▤"}];

// State input disimpan di sini agar mengetik budget hanya me-render ulang form, bukan seluruh halaman.
function PreferenceForm({onSubmit}:{onSubmit:(budget:number,use:string)=>void}) {
  const [budgetText,setBudgetText] = useState("15000000");
  const [use,setUse] = useState("Gaming");
  return <>
        <label className="mb-2 block text-sm font-medium text-slate-300" htmlFor="budget">Budget maksimal</label><div className="flex items-center rounded-xl border border-white/10 bg-[#0b1020] px-4 focus-within:border-indigo-400/70"><span className="text-sm text-slate-500">Rp</span><input id="budget" inputMode="numeric" value={budgetText} onChange={event=>setBudgetText(event.target.value.replace(/[^0-9]/g,""))} className="w-full bg-transparent px-3 py-3.5 text-lg font-semibold outline-none"/><span className="text-xs text-slate-500">IDR</span></div><p className="mt-2 text-xs text-slate-500">Ketik angka tanpa titik atau koma</p>
        <p className="mb-3 mt-6 text-sm font-medium text-slate-300">PC ini akan dipakai untuk</p><div className="grid grid-cols-2 gap-2">{uses.map(item=><button key={item.label} onClick={()=>setUse(item.label)} className={`flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left text-sm transition ${use===item.label?"border-indigo-400/50 bg-indigo-500/10 text-white":"border-white/[.08] bg-white/[.025] text-slate-400 hover:border-white/20"}`}><span className="text-indigo-300">{item.icon}</span><span className="font-medium">{item.label}</span>{use===item.label&&<span className="ml-auto text-indigo-300">✓</span>}</button>)}</div>
        <button onClick={()=>onSubmit(Number(budgetText) || 0,use)} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:bg-indigo-400">✦ <span>Temukan rakitan</span><span className="ml-auto">→</span></button><p className="mt-3 text-center text-xs text-slate-500">Pencarian dan validasi berjalan langsung di browser</p>
  </>;
}

export default function Home() {
  // Budget dan kebutuhan yang dipakai saat tombol diklik, disimpan bersama hasilnya.
  const [result,setResult] = useState<{build:Build;budget:number;use:string}|null>(null);
  const [message,setMessage] = useState("");
  const [insight,setInsight] = useState("");
  const [loading,setLoading] = useState(false);
  const [theme,setTheme] = useState<"dark"|"light">("dark");
  const [linkResult,setLinkResult] = useState<{build:Build;links:ShopeeLink[]}|null>(null);
  const build = result?.build ?? null;
  const budget = result?.budget ?? 0;
  // Tautan hanya dipakai jika memang milik rakitan yang sedang tampil.
  const shopeeLinks = linkResult && linkResult.build===build ? linkResult.links : [];
  const checks: CompatibilityCheck[] = useMemo(()=>build?compatibility(build):[],[build]);
  useEffect(() => {
    let active = true;
    if (!build) return;
    void getShopeeLinks(slots.map((slot) => build[slot])).then((links) => { if (active) setLinkResult({build,links}); });
    return () => { active = false; };
  }, [build]);
  const createBuild = (budget:number,use:string) => {
    setInsight(""); setMessage("");
    if (budget < 1000000) { setResult(null); setMessage("Masukkan budget minimal Rp1.000.000 untuk mulai merakit."); return; }
    const tier = uses.find(item=>item.label===use)?.key || "mid";
    const found = recommendBuild(budget,tier);
    setResult(found ? {build:found,budget,use} : null);
    if (!found) setMessage("Belum ada kombinasi komponen yang sesuai. Coba tambah budget atau pilih kebutuhan Office.");
  };
  async function askAi() {
    if (!result) return;
    const {build,budget,use} = result;
    setLoading(true); setInsight("");
    try {
      const response=await fetch("/api/recommend",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({budget,use,total:totalPrice(build),components:Object.fromEntries(slots.map(slot=>[slot,{name:build[slot].name,price:build[slot].price}]))})});
      const data=await response.json(); if(!response.ok) throw new Error(data.error || "Analisis AI tidak tersedia."); setInsight(data.insight);
    } catch(error) { setInsight(error instanceof Error?error.message:"Analisis AI tidak tersedia."); }
    finally { setLoading(false); }
  }
  return <main className={`${theme === "light" ? "light " : ""}mx-auto min-h-screen max-w-[1240px] px-5 pb-14 pt-7 sm:px-8`}>
    <header className="flex items-center justify-between border-b border-white/10 pb-5">
      <a href="#" className="flex items-center gap-3 text-lg font-bold tracking-tight"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 text-white">R</span> rakit<span className="text-indigo-300">.</span></a>
      <div className="flex items-center gap-2"><button aria-label="Ganti tema" onClick={()=>setTheme(theme==="dark"?"light":"dark")} className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/[.04] text-sm">{theme==="dark"?"☼":"☾"}</button><div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-xs text-slate-300"><span className="h-2 w-2 rounded-full bg-emerald-400"/> Builder siap digunakan</div></div>
    </header>
    <section className="pb-8 pt-12 sm:pt-16"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-3 py-1.5 text-xs font-medium text-indigo-200"><span>✳</span> PC BUILDER · INDONESIA</div><h1 className="max-w-2xl text-4xl font-semibold leading-[1.12] tracking-[-.04em] sm:text-6xl">Rakit PC yang pas,<br/><span className="text-indigo-300">tanpa tebak-tebakan.</span></h1><p className="mt-4 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">Tentukan budget dan kebutuhanmu. Dapatkan kombinasi komponen yang cocok, lengkap dengan cek kompatibilitas.</p></section>
    <section className="grid gap-5 lg:grid-cols-[.88fr_1.12fr]">
      <div className="rounded-2xl border border-white/10 bg-[#11182a]/90 p-5 shadow-2xl shadow-black/20 sm:p-6">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">01 / Preferensi</p><h2 className="mt-2 text-xl font-semibold">Mulai dari kebutuhanmu</h2></div><span className="text-xl text-slate-500">⌁</span></div>
        <PreferenceForm onSubmit={createBuild}/>
      </div>
      <div className="rounded-2xl border border-white/10 bg-[#11182a]/90 p-5 shadow-2xl shadow-black/20 sm:p-6">
        <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">02 / Rekomendasi</p><h2 className="mt-2 text-xl font-semibold">Komponen pilihan</h2></div>{build&&<span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs text-emerald-300">● Kompatibel</span>}</div>
        {build?<><div className="grid gap-2 sm:grid-cols-2">{slots.map((slot,index)=><article key={slot} className="rounded-xl border border-white/[.075] bg-white/[.025] p-3.5"><div className="mb-2 flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{labels[slot]}</span><span className="text-[10px] text-slate-600">0{index+1}</span></div><p className="line-clamp-2 min-h-10 text-sm font-semibold leading-5">{build[slot].name}</p><div className="mt-2 flex items-end justify-between"><span className="text-[11px] text-slate-500">{descriptions[slot]}</span><span className="text-xs font-semibold text-indigo-200">{idr(build[slot].price)}</span></div>{shopeeLinks[index]&&<><a className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-orange-300 hover:text-orange-200" href={shopeeLinks[index].url} target="_blank" rel="noopener noreferrer sponsored">↗ Cek / Beli di Shopee</a>{(shopeeLinks[index].priceMin||shopeeLinks[index].priceMax)&&<p className="mt-1 text-[10px] text-slate-500">Harga Shopee: {idr(shopeeLinks[index].priceMin||shopeeLinks[index].priceMax||0)}{shopeeLinks[index].priceMax&&shopeeLinks[index].priceMin!==shopeeLinks[index].priceMax?` – ${idr(shopeeLinks[index].priceMax)}`:""}</p>}</>}</article>)}</div><div className="mt-4 rounded-xl border border-indigo-400/20 bg-indigo-500/[.08] p-4"><div className="flex items-center justify-between text-xs text-slate-400"><span>Total estimasi</span><span>{Math.round(totalPrice(build)/budget*100)}% dari budget</span></div><div className="mt-1 flex items-end justify-between"><strong className="text-2xl tracking-tight">{idr(totalPrice(build))}</strong><span className="text-xs text-emerald-300">Sisa {idr(Math.max(0,budget-totalPrice(build)))}</span></div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-indigo-400" style={{width:`${Math.min(100,totalPrice(build)/budget*100)}%`}}/></div><div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5">{shopeeLinks.map((item,index)=><a key={`${item.name}-${index}`} className="text-[10px] font-medium text-orange-300 hover:text-orange-200" href={item.url} target="_blank" rel="noopener noreferrer sponsored">Beli {labels[slots[index]]} ↗</a>)}</div></div></>:<div className="grid min-h-[350px] place-items-center rounded-xl border border-dashed border-white/10 bg-white/[.015] px-6 text-center"><div><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/[.04] text-xl text-indigo-300">⌘</div><p className="text-sm font-medium text-slate-300">Rakitanmu akan muncul di sini</p><p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-slate-500">Pilih budget dan kebutuhan, lalu tekan “Temukan rakitan”.</p></div></div>}
        {message&&<p className="mt-3 rounded-lg border border-amber-400/20 bg-amber-400/[.06] px-3 py-2.5 text-xs leading-5 text-amber-200">{message}</p>}
      </div>
    </section>
    {build&&<section className="mt-5 grid gap-5 lg:grid-cols-[1.12fr_.88fr]"><div className="rounded-2xl border border-white/10 bg-[#11182a]/90 p-5 sm:p-6"><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">03 / Cek sistem</p><h2 className="mt-2 text-lg font-semibold">Semua komponen nyambung</h2></div><div className="grid gap-2 sm:grid-cols-2">{checks.map(check=><div key={check.label} className="flex gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3"><span className="mt-0.5 text-emerald-300">✓</span><div><p className="text-xs font-medium">{check.label}</p><p className="mt-1 text-[11px] leading-4 text-slate-500">{check.value}</p></div></div>)}</div><div className="mt-3 text-xs text-slate-500">Estimasi daya sistem {build.cpu.tdp+build.gpu.tdp}W · PSU {build.psu.wattage}W</div></div><div className="rounded-2xl border border-white/10 bg-[#11182a]/90 p-5 sm:p-6"><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-indigo-300">04 / Insight</p><h2 className="mt-2 text-lg font-semibold">Analisis AI</h2></div><span className="text-lg">✧</span></div><p className="mb-4 text-xs leading-5 text-slate-400">Dapatkan ringkasan kekuatan dan saran untuk rakitan ini.</p><button onClick={askAi} disabled={loading} className="rounded-lg border border-indigo-400/30 bg-indigo-400/10 px-3 py-2 text-xs font-medium text-indigo-200 hover:bg-indigo-400/20 disabled:opacity-50">{loading?"Sedang menganalisis…":"✦ Minta analisis AI"}</button>{insight&&<><p className="mt-4 whitespace-pre-line text-xs leading-6 text-slate-300">{insight}</p><p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Produk yang disebut dalam rekomendasi</p><div className="mt-2 flex flex-wrap gap-2">{shopeeLinks.map((item,index)=><a key={`ai-${item.name}-${index}`} className="rounded-lg border border-orange-300/20 bg-orange-300/[.06] px-2.5 py-2 text-[10px] font-semibold text-orange-300 hover:bg-orange-300/10" href={item.url} target="_blank" rel="noopener noreferrer sponsored">Cek / Beli {labels[slots[index]]} ↗</a>)}</div></>}</div></section>}
    <footer className="mt-8 flex flex-col gap-2 border-t border-white/[.07] pt-4 text-[11px] text-slate-600 sm:flex-row sm:justify-between"><span>rakit. · PC planning made simple</span><span>Harga adalah estimasi dan dapat berubah sewaktu-waktu.</span></footer>
  </main>;
}
