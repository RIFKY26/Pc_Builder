export type Tier = "low" | "mid" | "high";
export type Cpu = { id: string; name: string; price: number; socket: string; tdp: number; tier: Tier; shopeeAffiliateUrl?: string };
export type Gpu = { id: string; name: string; price: number; tdp: number; length: number; tier: Tier; shopeeAffiliateUrl?: string };
export type Motherboard = { id: string; name: string; price: number; socket: string; ramType: string; formFactor: string; shopeeAffiliateUrl?: string };
export type Ram = { id: string; name: string; price: number; type: string; size: number; shopeeAffiliateUrl?: string };
export type Psu = { id: string; name: string; price: number; wattage: number; shopeeAffiliateUrl?: string };
export type Storage = { id: string; name: string; price: number; interface: string; shopeeAffiliateUrl?: string };
export type Case = { id: string; name: string; price: number; maxGpuLength: number; formSupport: string[]; shopeeAffiliateUrl?: string };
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
    return extra(item, id, `${brand} ${item.base}`, item.price + (makerIndex % 3) * 50000);
  }));

export const components = {
  cpu: [
    ["Intel Core i3-12100F",1350000,"LGA1700",58,"mid"],["Intel Core i3-12100",1900000,"LGA1700",60,"mid"],["Intel Core i5-12400F",2200000,"LGA1700",65,"mid"],["Intel Core i5-12400",2800000,"LGA1700",65,"mid"],["Intel Core i7-12700F",4500000,"LGA1700",125,"high"],["Intel Core i3-13100F",1800000,"LGA1700",58,"mid"],["Intel Core i5-13400F",3300000,"LGA1700",65,"mid"],["Intel Core i5-13500",3900000,"LGA1700",65,"high"],["Intel Core i5-13600K",5100000,"LGA1700",125,"high"],["Intel Core i5-14400F",3500000,"LGA1700",65,"mid"],["Intel Core i7-14700K",6800000,"LGA1700",125,"high"],["AMD Ryzen 3 4100",1100000,"AM4",65,"low"],["AMD Ryzen 5 4500",1300000,"AM4",65,"low"],["AMD Ryzen 5 5500",1500000,"AM4",65,"mid"],["AMD Ryzen 5 5600G",1900000,"AM4",65,"mid"],["AMD Ryzen 5 5600",1950000,"AM4",65,"mid"],["AMD Ryzen 7 5700X",2800000,"AM4",65,"mid"],["AMD Ryzen 7 5800X3D",5200000,"AM4",105,"high"],["AMD Ryzen 5 7500F",2700000,"AM5",65,"mid"],["AMD Ryzen 5 7600",3300000,"AM5",65,"high"],["AMD Ryzen 7 7700",5200000,"AM5",65,"high"],["AMD Ryzen 7 7800X3D",6500000,"AM5",120,"high"],
  ].map(([name,price,socket,tdp,tier],i) => ({ id:`cpu-${i}`, name:String(name), price:Number(price), socket:String(socket), tdp:Number(tdp), tier:tier as Tier })),
  gpu: expand([{base:"GTX 1650",price:2100000,tdp:75,length:190,tier:"low" as Tier},{base:"RX 6500 XT",price:2300000,tdp:107,length:190,tier:"low" as Tier},{base:"RX 6600",price:3100000,tdp:132,length:220,tier:"mid" as Tier},{base:"RTX 3050",price:3300000,tdp:130,length:220,tier:"mid" as Tier},{base:"RTX 3060 12GB",price:4400000,tdp:170,length:240,tier:"mid" as Tier},{base:"RTX 4060",price:4800000,tdp:115,length:240,tier:"mid" as Tier},{base:"RX 7600",price:4500000,tdp:165,length:240,tier:"mid" as Tier},{base:"RTX 4060 Ti",price:6500000,tdp:160,length:250,tier:"high" as Tier},{base:"RX 7700 XT",price:7500000,tdp:245,length:270,tier:"high" as Tier},{base:"RTX 4070 Super",price:10500000,tdp:220,length:280,tier:"high" as Tier}],brands.gpu,1,(x,id,name,price)=>({id,name,price,tdp:x.tdp,length:x.length,tier:x.tier} as Gpu)),
  motherboard: expand([{base:"H610M",price:1100000,socket:"LGA1700",ram:"DDR4",ff:"mATX"},{base:"B760M",price:2100000,socket:"LGA1700",ram:"DDR4",ff:"mATX"},{base:"B760M D5",price:2500000,socket:"LGA1700",ram:"DDR5",ff:"mATX"},{base:"Z790",price:4500000,socket:"LGA1700",ram:"DDR5",ff:"ATX"},{base:"A520M",price:950000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"B450M",price:1200000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"B550M",price:1600000,socket:"AM4",ram:"DDR4",ff:"mATX"},{base:"A620M",price:1800000,socket:"AM5",ram:"DDR5",ff:"mATX"},{base:"B650M",price:2400000,socket:"AM5",ram:"DDR5",ff:"mATX"},{base:"X670",price:4800000,socket:"AM5",ram:"DDR5",ff:"ATX"}],brands.motherboard,2,(x,id,name,price)=>({id,name,price,socket:x.socket,ramType:x.ram,formFactor:x.ff} as Motherboard)),
  ram: expand([{base:"8GB DDR4 3200MHz",price:350000,type:"DDR4",size:8},{base:"16GB (2x8) DDR4 3200MHz",price:650000,type:"DDR4",size:16},{base:"32GB (2x16) DDR4 3600MHz",price:1200000,type:"DDR4",size:32},{base:"16GB (2x8) DDR5 5200MHz",price:1000000,type:"DDR5",size:16},{base:"32GB (2x16) DDR5 6000MHz",price:1900000,type:"DDR5",size:32}],brands.ram,3,(x,id,name,price)=>({id,name,price,type:x.type,size:x.size} as Ram)),
  psu: expand([{base:"450W 80+",price:500000,wattage:450},{base:"550W 80+ Bronze",price:700000,wattage:550},{base:"650W 80+ Bronze",price:900000,wattage:650},{base:"750W 80+ Gold",price:1500000,wattage:750},{base:"850W 80+ Gold",price:2100000,wattage:850}],brands.psu,4,(x,id,name,price)=>({id,name,price,wattage:x.wattage} as Psu)),
  storage: expand([{base:"SATA SSD 256GB",price:300000,interface:"SATA"},{base:"SATA SSD 512GB",price:550000,interface:"SATA"},{base:"NVMe Gen3 512GB",price:600000,interface:"NVMe"},{base:"NVMe Gen4 1TB",price:1100000,interface:"NVMe"},{base:"NVMe Gen4 2TB",price:2100000,interface:"NVMe"}],brands.storage,5,(x,id,name,price)=>({id,name,price,interface:x.interface} as Storage)),
  casing: expand([{base:"Office mATX Case",price:350000,max:260,sup:["mATX","ITX"]},{base:"Gaming mATX Mesh",price:550000,max:320,sup:["mATX","ITX"]},{base:"Mid Tower Glass",price:800000,max:340,sup:["ATX","mATX","ITX"]},{base:"Premium Airflow Case",price:1500000,max:400,sup:["ATX","mATX","ITX"]}],brands.casing,6,(x,id,name,price)=>({id,name,price,maxGpuLength:x.max,formSupport:x.sup} as Case)),
};
