// Seluruh harga adalah estimasi statis dalam IDR untuk referensi, bukan harga live.
// score/gameScore/multiScore/computeScore adalah skor performa relatif (perkiraan), bukan hasil benchmark.
export type Tier = "low" | "mid" | "high" | "enthusiast" | "workstation";
export type Socket = "AM4" | "AM5" | "LGA1200" | "LGA1700" | "LGA1851" | "sTR5" | "LGA4677";
export type MemoryType = "DDR4" | "DDR5" | "DDR5_ECC";
export type FormFactor = "ITX" | "mATX" | "ATX" | "E-ATX" | "SSI-EEB";
type Base = { id: string; name: string; price: number; model?: string; shopeeAffiliateUrl?: string };
export type Cpu = Base & { socket: Socket; tdp: number; tier: Tier; gameScore: number; multiScore: number; hasIntegratedGraphics: boolean };
export type Gpu = Base & { tdp: number; length: number; tier: Tier; score: number; computeScore: number; integrated?: boolean };
export type Motherboard = Base & { socket: Socket; ramType: MemoryType; formFactor: FormFactor };
export type Ram = Base & { type: MemoryType; size: number };
export type Psu = Base & { wattage: number };
export type Storage = Base & { interface: "SATA" | "NVMe"; capacity: number };
export type Case = Base & { maxGpuLength: number; formSupport: FormFactor[] };
export type Component = Cpu | Gpu | Motherboard | Ram | Psu | Storage | Case;
export type Build = { cpu: Cpu; motherboard: Motherboard; gpu: Gpu; ram: Ram; psu: Psu; storage: Storage; casing: Case };

const brands = {
  gpu: ["Asus", "MSI", "Gigabyte", "Zotac", "Palit", "Galax"], motherboard: ["Asus", "MSI", "Gigabyte", "Asrock"],
  ram: ["Corsair", "Kingston", "G.Skill", "TeamGroup", "Adata", "V-Gen"], psu: ["Corsair", "FSP", "CoolerMaster", "Seasonic", "BeQuiet", "MSI"],
  casing: ["Cube Gaming", "Paradox", "NZXT", "Lian Li", "Tecware", "Corsair"], storage: ["Samsung", "WD", "Seagate", "Adata", "Kingston", "TeamGroup"],
};
const expand = <T extends { base: string; price: number }, R extends Component>(items: T[], makers: string[], offset: number, extra: (item: T, id: string, name: string, price: number) => R): R[] =>
  items.flatMap((item, index) => makers.map((brand, makerIndex) => {
    const id = `${offset}-${index}-${makerIndex}`;
    return { ...extra(item, id, `${brand} ${item.base}`, item.price + (makerIndex % 3) * 50000), model: item.base };
  }));

export const components = {
  cpu: ([
    ["Intel Core i3-12100F",1350000,"LGA1700",89,"mid",45,22,0],
    ["Intel Core i3-12100",1900000,"LGA1700",89,"mid",45,22,1],
    ["Intel Core i5-12400F",2200000,"LGA1700",117,"mid",55,33,0],
    ["Intel Core i5-12400",2800000,"LGA1700",117,"mid",55,33,1],
    ["Intel Core i7-12700F",4500000,"LGA1700",180,"high",67,52,0],
    ["Intel Core i3-13100F",1800000,"LGA1700",89,"mid",47,24,0],
    ["Intel Core i5-13400F",3300000,"LGA1700",148,"mid",60,42,0],
    ["Intel Core i5-13500",3900000,"LGA1700",154,"high",63,52,1],
    ["Intel Core i5-13600K",5100000,"LGA1700",181,"high",72,63,1],
    ["Intel Core i5-14400F",3500000,"LGA1700",148,"mid",61,44,0],
    ["Intel Core i7-14700K",6800000,"LGA1700",253,"high",82,90,1],
    ["AMD Ryzen 3 4100",1100000,"AM4",65,"low",28,18,0],
    ["AMD Ryzen 5 4500",1300000,"AM4",65,"low",36,28,0],
    ["AMD Ryzen 5 5500",1500000,"AM4",76,"mid",43,30,0],
    ["AMD Ryzen 5 5600G",1900000,"AM4",76,"mid",42,30,1],
    ["AMD Ryzen 5 5600",1950000,"AM4",76,"mid",52,31,0],
    ["AMD Ryzen 7 5700X",2800000,"AM4",76,"mid",57,40,0],
    ["AMD Ryzen 7 5800X3D",5200000,"AM4",142,"high",75,40,0],
    ["AMD Ryzen 5 7500F",2700000,"AM5",88,"mid",66,40,0],
    ["AMD Ryzen 5 7600",3300000,"AM5",88,"high",68,41,1],
    ["AMD Ryzen 7 7700",5200000,"AM5",88,"high",71,53,1],
    ["AMD Ryzen 7 7800X3D",6500000,"AM5",120,"high",93,51,1],
    ["Intel Pentium Gold G6400",800000,"LGA1200",58,"low",18,10,1],
    ["Intel Core i3-10100",1400000,"LGA1200",89,"low",30,17,1],
    ["Intel Celeron G6900",800000,"LGA1700",46,"low",19,9,1],
    ["Intel Core i3-14100",2100000,"LGA1700",110,"mid",49,25,1],
    ["AMD Athlon 3000G",750000,"AM4",35,"low",12,8,1],
    ["AMD Ryzen 5 5600GT",1800000,"AM4",76,"mid",43,31,1],
    ["AMD Ryzen 5 8600G",3500000,"AM5",88,"mid",60,40,1],
    ["AMD Ryzen 7 8700G",5000000,"AM5",88,"high",65,52,1],
    ["AMD Ryzen 9 7950X",9000000,"AM5",230,"enthusiast",85,110,1],
    ["AMD Ryzen 7 9800X3D",8500000,"AM5",162,"enthusiast",100,65,1],
    ["AMD Ryzen 9 9950X",11000000,"AM5",230,"enthusiast",90,125,1],
    ["AMD Ryzen 9 9950X3D",13000000,"AM5",230,"enthusiast",102,125,1],
    ["Intel Core Ultra 7 265K",6800000,"LGA1851",250,"enthusiast",78,100,1],
    ["Intel Core Ultra 9 285K",10500000,"LGA1851",250,"enthusiast",83,122,1],
    ["Intel Xeon w7-3465X",55000000,"LGA4677",360,"workstation",60,175,0],
    ["AMD Ryzen Threadripper 7960X",26000000,"sTR5",350,"workstation",75,190,0],
    ["AMD Ryzen Threadripper 7970X",45000000,"sTR5",350,"workstation",75,250,0],
    ["AMD Ryzen Threadripper 7980X",90000000,"sTR5",350,"workstation",73,380,0],
    ["AMD Ryzen Threadripper PRO 7995WX",180000000,"sTR5",350,"workstation",70,500,0],
  ] as [string,number,Socket,number,Tier,number,number,number][]).map(([name,price,socket,tdp,tier,gameScore,multiScore,igpu],i): Cpu => ({ id:`cpu-${i}`, name, price, socket, tdp, tier, gameScore, multiScore, hasIntegratedGraphics: igpu === 1 })),
  gpu: [...expand([{base:"GTX 1650",score:18,price:2100000,tdp:75,length:190,tier:"low" as Tier},{base:"RX 6500 XT",score:19,price:2300000,tdp:107,length:190,tier:"low" as Tier},{base:"RX 6600",score:33,price:3100000,tdp:132,length:220,tier:"mid" as Tier},{base:"RTX 3050",score:28,price:3300000,tdp:130,length:220,tier:"mid" as Tier},{base:"RTX 3060 12GB",score:37,price:4400000,tdp:170,length:240,tier:"mid" as Tier},{base:"RTX 4060",score:44,price:4800000,tdp:115,length:240,tier:"mid" as Tier},{base:"RX 7600",score:43,price:4500000,tdp:165,length:240,tier:"mid" as Tier},{base:"RTX 4060 Ti",score:53,price:6500000,tdp:160,length:250,tier:"high" as Tier},{base:"RX 7700 XT",score:62,price:7500000,tdp:245,length:270,tier:"high" as Tier},{base:"RTX 4070 Super",score:78,price:10500000,tdp:220,length:280,tier:"high" as Tier}],brands.gpu,1,(x,id,name,price)=>({id,name,price,tdp:x.tdp,length:x.length,tier:x.tier,score:x.score,computeScore:x.score} as Gpu)),
    { id:"gpu-x0", name:"GeForce GT 1030", price:1100000, tdp:30, length:170, tier:"low", score:6, computeScore:6 },
    { id:"gpu-x1", name:"RTX 4070 Ti Super 16GB", price:15000000, tdp:285, length:310, tier:"high", score:100, computeScore:105 },
    { id:"gpu-x2", name:"RTX 5070 Ti 16GB", price:17000000, tdp:300, length:310, tier:"high", score:110, computeScore:120 },
    { id:"gpu-x3", name:"RTX 5080 16GB", price:24000000, tdp:360, length:340, tier:"enthusiast", score:130, computeScore:140 },
    { id:"gpu-x4", name:"RTX 5090 32GB", price:55000000, tdp:575, length:360, tier:"enthusiast", score:190, computeScore:230 },
    { id:"gpu-x5", name:"RTX 4500 Ada 24GB", price:45000000, tdp:210, length:267, tier:"workstation", score:75, computeScore:160 },
    { id:"gpu-x6", name:"RTX 6000 Ada 48GB", price:130000000, tdp:300, length:267, tier:"workstation", score:125, computeScore:300 },
    { id:"gpu-x7", name:"RTX PRO 6000 Blackwell 96GB", price:175000000, tdp:600, length:304, tier:"workstation", score:180, computeScore:460 },
  ],
  motherboard: [...expand([{base:"H610M",price:1100000,socket:"LGA1700" as const,ram:"DDR4",ff:"mATX"},{base:"B760M",price:2100000,socket:"LGA1700" as const,ram:"DDR4",ff:"mATX"},{base:"B760M D5",price:2500000,socket:"LGA1700" as const,ram:"DDR5",ff:"mATX"},{base:"Z790",price:4500000,socket:"LGA1700" as const,ram:"DDR5",ff:"ATX"},{base:"A520M",price:950000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"B450M",price:1200000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"B550M",price:1600000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"A620M",price:1800000,socket:"AM5",ram:"DDR5",ff:"mATX"},{base:"B650M",price:2400000,socket:"AM5",ram:"DDR5",ff:"mATX"},{base:"X670",price:4800000,socket:"AM5",ram:"DDR5",ff:"ATX"}],brands.motherboard,2,(x,id,name,price)=>({id,name,price,socket:x.socket,ramType:x.ram,formFactor:x.ff} as Motherboard)),
    { id:"motherboard-x0", name:"H510M", price:800000, socket:"LGA1200", ramType:"DDR4", formFactor:"mATX" },
    { id:"motherboard-x1", name:"B860M WiFi", price:3200000, socket:"LGA1851", ramType:"DDR5", formFactor:"mATX" },
    { id:"motherboard-x2", name:"Z890 Flagship", price:9000000, socket:"LGA1851", ramType:"DDR5", formFactor:"ATX" },
    { id:"motherboard-x3", name:"X870E Flagship", price:9500000, socket:"AM5", ramType:"DDR5", formFactor:"ATX" },
    { id:"motherboard-x4", name:"X870E Extreme", price:17000000, socket:"AM5", ramType:"DDR5", formFactor:"E-ATX" },
    { id:"motherboard-x5", name:"TRX50 Workstation", price:15000000, socket:"sTR5", ramType:"DDR5_ECC", formFactor:"E-ATX" },
    { id:"motherboard-x6", name:"WRX90 Workstation", price:24000000, socket:"sTR5", ramType:"DDR5_ECC", formFactor:"SSI-EEB" },
    { id:"motherboard-x7", name:"W790 Workstation", price:21000000, socket:"LGA4677", ramType:"DDR5_ECC", formFactor:"SSI-EEB" },
  ],
  ram: [...expand([{base:"8GB DDR4 3200MHz",price:350000,type:"DDR4",size:8},{base:"16GB (2x8) DDR4 3200MHz",price:650000,type:"DDR4",size:16},{base:"32GB (2x16) DDR4 3600MHz",price:1200000,type:"DDR4",size:32},{base:"16GB (2x8) DDR5 5200MHz",price:1000000,type:"DDR5",size:16},{base:"32GB (2x16) DDR5 6000MHz",price:1900000,type:"DDR5",size:32}],brands.ram,3,(x,id,name,price)=>({id,name,price,type:x.type,size:x.size} as Ram)),
    { id:"ram-x0", name:"64GB (2x32) DDR5 6000MHz", price:3800000, type:"DDR5", size:64 },
    { id:"ram-x1", name:"96GB (2x48) DDR5 6000MHz", price:6000000, type:"DDR5", size:96 },
    { id:"ram-x2", name:"128GB (4x32) DDR5 5600MHz", price:8500000, type:"DDR5", size:128 },
    { id:"ram-x3", name:"128GB (4x32) DDR5 ECC RDIMM", price:16000000, type:"DDR5_ECC", size:128 },
    { id:"ram-x4", name:"256GB (8x32) DDR5 ECC RDIMM", price:32000000, type:"DDR5_ECC", size:256 },
    { id:"ram-x5", name:"512GB (8x64) DDR5 ECC RDIMM", price:70000000, type:"DDR5_ECC", size:512 },
  ],
  psu: [...expand([{base:"450W 80+",price:500000,wattage:450},{base:"550W 80+ Bronze",price:700000,wattage:550},{base:"650W 80+ Bronze",price:900000,wattage:650},{base:"750W 80+ Gold",price:1500000,wattage:750},{base:"850W 80+ Gold",price:2100000,wattage:850}],brands.psu,4,(x,id,name,price)=>({id,name,price,wattage:x.wattage} as Psu)),
    { id:"psu-x0", name:"400W 80+", price:350000, wattage:400 },
    { id:"psu-x1", name:"1000W 80+ Platinum ATX 3.1", price:3500000, wattage:1000 },
    { id:"psu-x2", name:"1200W 80+ Platinum ATX 3.1", price:4500000, wattage:1200 },
    { id:"psu-x3", name:"1300W 80+ Titanium ATX 3.1", price:6000000, wattage:1300 },
    { id:"psu-x4", name:"1600W 80+ Titanium ATX 3.1", price:8500000, wattage:1600 },
    { id:"psu-x5", name:"2000W 80+ Titanium", price:12000000, wattage:2000 },
  ],
  storage: [...expand([{base:"SATA SSD 256GB",capacity:256,price:300000,interface:"SATA"},{base:"SATA SSD 512GB",capacity:512,price:550000,interface:"SATA"},{base:"NVMe Gen3 512GB",capacity:512,price:600000,interface:"NVMe"},{base:"NVMe Gen4 1TB",capacity:1000,price:1100000,interface:"NVMe"},{base:"NVMe Gen4 2TB",capacity:2000,price:2100000,interface:"NVMe"}],brands.storage,5,(x,id,name,price)=>({id,name,price,interface:x.interface,capacity:x.capacity} as Storage)),
    { id:"storage-x0", name:"NVMe Gen5 2TB", price:4200000, interface:"NVMe", capacity:2000 },
    { id:"storage-x1", name:"NVMe Gen4 4TB", price:5000000, interface:"NVMe", capacity:4000 },
    { id:"storage-x2", name:"NVMe Gen5 4TB", price:8500000, interface:"NVMe", capacity:4000 },
    { id:"storage-x3", name:"NVMe Gen4 8TB", price:14000000, interface:"NVMe", capacity:8000 },
  ],
  casing: [...expand([{base:"Office mATX Case",price:350000,max:260,sup:["mATX","ITX"]},{base:"Gaming mATX Mesh",price:550000,max:320,sup:["mATX","ITX"]},{base:"Mid Tower Glass",price:800000,max:340,sup:["ATX","mATX","ITX"]},{base:"Premium Airflow Case",price:1500000,max:400,sup:["ATX","mATX","ITX"]}],brands.casing,6,(x,id,name,price)=>({id,name,price,maxGpuLength:x.max,formSupport:x.sup} as Case)),
    { id:"casing-x0", name:"Full-Tower Airflow Case", price:3500000, maxGpuLength:440, formSupport:["E-ATX","ATX","mATX","ITX"] },
    { id:"casing-x1", name:"Workstation Super-Tower Case", price:7000000, maxGpuLength:500, formSupport:["SSI-EEB","E-ATX","ATX","mATX","ITX"] },
  ],
};
