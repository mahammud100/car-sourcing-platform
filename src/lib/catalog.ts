import { locations } from "./geo";
import { marketplaces } from "./marketplaces";
import { photosFor } from "./photos";
import type {
  AuctionStatus,
  BodyType,
  Comparable,
  Fuel,
  Listing,
  MotEvent,
  RepairEstimate,
  SellerType,
  TitleCategory,
  Transmission,
} from "./types";

function mulberry32(seed: number) {
  return function rand() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261223);

function pick<T>(items: T[]): T {
  return items[Math.floor(rand() * items.length)]!;
}

function irand(min: number, max: number) {
  return Math.floor(rand() * (max - min + 1)) + min;
}

const catalogue: {
  make: string;
  model: string;
  derivatives: string[];
  body: BodyType;
  fuel: Fuel[];
  engines: { size: number; label: string }[];
  baseValue: number;
}[] = [
  { make: "BMW", model: "3 Series", derivatives: ["320d M Sport", "330e M Sport", "320i Sport"], body: "Saloon", fuel: ["Diesel", "Petrol", "Plug-in hybrid"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 14500 },
  { make: "BMW", model: "5 Series", derivatives: ["520d M Sport", "530e SE"], body: "Saloon", fuel: ["Diesel", "Plug-in hybrid"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 16800 },
  { make: "BMW", model: "1 Series", derivatives: ["118i M Sport", "116d Sport"], body: "Hatchback", fuel: ["Petrol", "Diesel"], engines: [{ size: 1.5, label: "1.5L" }], baseValue: 9800 },
  { make: "Mercedes-Benz", model: "C-Class", derivatives: ["C220d AMG Line", "C200 Sport"], body: "Saloon", fuel: ["Diesel", "Petrol"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 15200 },
  { make: "Mercedes-Benz", model: "A-Class", derivatives: ["A180 AMG Line", "A200 Sport"], body: "Hatchback", fuel: ["Petrol", "Diesel"], engines: [{ size: 1.3, label: "1.3L" }], baseValue: 12100 },
  { make: "Mercedes-Benz", model: "E-Class", derivatives: ["E220d AMG Line"], body: "Saloon", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 17400 },
  { make: "Audi", model: "A4", derivatives: ["40 TDI S line", "35 TFSI Sport"], body: "Saloon", fuel: ["Diesel", "Petrol"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 13800 },
  { make: "Audi", model: "A3", derivatives: ["35 TFSI S line", "30 TDI Sport"], body: "Hatchback", fuel: ["Petrol", "Diesel"], engines: [{ size: 1.5, label: "1.5L" }], baseValue: 11200 },
  { make: "Audi", model: "Q5", derivatives: ["40 TDI quattro S line"], body: "SUV", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 18900 },
  { make: "Land Rover", model: "Discovery Sport", derivatives: ["2.0 D180 R-Dynamic"], body: "SUV", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 17600 },
  { make: "Land Rover", model: "Range Rover Evoque", derivatives: ["2.0 D180 HSE"], body: "SUV", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 19800 },
  { make: "Volkswagen", model: "Golf", derivatives: ["1.5 TSI Match", "2.0 TDI Style"], body: "Hatchback", fuel: ["Petrol", "Diesel"], engines: [{ size: 1.5, label: "1.5L" }, { size: 2.0, label: "2.0L" }], baseValue: 10400 },
  { make: "Volkswagen", model: "Tiguan", derivatives: ["2.0 TDI Match"], body: "SUV", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 14200 },
  { make: "Ford", model: "Focus", derivatives: ["1.0 EcoBoost ST-Line", "1.5 EcoBlue Titanium"], body: "Hatchback", fuel: ["Petrol", "Diesel"], engines: [{ size: 1.0, label: "1.0L" }], baseValue: 8200 },
  { make: "Ford", model: "Kuga", derivatives: ["2.0 EcoBlue ST-Line"], body: "SUV", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 12800 },
  { make: "Toyota", model: "Corolla", derivatives: ["1.8 VVT-i Hybrid Design"], body: "Hatchback", fuel: ["Hybrid"], engines: [{ size: 1.8, label: "1.8L" }], baseValue: 13600 },
  { make: "Toyota", model: "Yaris", derivatives: ["1.5 Hybrid Icon"], body: "Hatchback", fuel: ["Hybrid"], engines: [{ size: 1.5, label: "1.5L" }], baseValue: 11200 },
  { make: "Vauxhall", model: "Corsa", derivatives: ["1.2 Turbo SRi", "1.2 SE"], body: "Hatchback", fuel: ["Petrol"], engines: [{ size: 1.2, label: "1.2L" }], baseValue: 7400 },
  { make: "Nissan", model: "Qashqai", derivatives: ["1.3 DIG-T N-Connecta"], body: "SUV", fuel: ["Petrol"], engines: [{ size: 1.3, label: "1.3L" }], baseValue: 11800 },
  { make: "Kia", model: "Sportage", derivatives: ["1.6 T-GDi GT-Line"], body: "SUV", fuel: ["Petrol", "Hybrid"], engines: [{ size: 1.6, label: "1.6L" }], baseValue: 14900 },
  { make: "Hyundai", model: "Tucson", derivatives: ["1.6 T-GDi Premium"], body: "SUV", fuel: ["Petrol", "Hybrid"], engines: [{ size: 1.6, label: "1.6L" }], baseValue: 14600 },
  { make: "Tesla", model: "Model 3", derivatives: ["Long Range AWD", "Standard Range Plus"], body: "Saloon", fuel: ["Electric"], engines: [{ size: 0, label: "Electric" }], baseValue: 19800 },
  { make: "Porsche", model: "Macan", derivatives: ["S PDK"], body: "SUV", fuel: ["Petrol"], engines: [{ size: 3.0, label: "3.0L" }], baseValue: 28600 },
  { make: "Jaguar", model: "XE", derivatives: ["2.0d R-Sport"], body: "Saloon", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 10900 },
  { make: "MINI", model: "Hatch", derivatives: ["Cooper Classic", "Cooper S Sport"], body: "Hatchback", fuel: ["Petrol"], engines: [{ size: 1.5, label: "1.5L" }], baseValue: 9900 },
  { make: "Volvo", model: "XC40", derivatives: ["B4 Momentum"], body: "SUV", fuel: ["Petrol", "Hybrid"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 16800 },
  { make: "Mazda", model: "CX-5", derivatives: ["2.0 Sport"], body: "SUV", fuel: ["Petrol"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 12400 },
  { make: "Honda", model: "Civic", derivatives: ["1.0 VTEC Turbo SR"], body: "Hatchback", fuel: ["Petrol"], engines: [{ size: 1.0, label: "1.0L" }], baseValue: 10800 },
  { make: "Skoda", model: "Octavia", derivatives: ["2.0 TDI SE L"], body: "Estate", fuel: ["Diesel"], engines: [{ size: 2.0, label: "2.0L" }], baseValue: 11600 },
  { make: "SEAT", model: "Leon", derivatives: ["1.5 TSI FR"], body: "Hatchback", fuel: ["Petrol"], engines: [{ size: 1.5, label: "1.5L" }], baseValue: 10100 },
];

const colours = ["Black", "White", "Grey", "Blue", "Silver", "Red"];
const plates = ["LN", "MA", "BD", "YK", "SG", "BL", "CF", "NK", "NG", "SF"];

function registration(index: number) {
  const plate = plates[index % plates.length];
  const yearCode = 18 + (index % 8);
  const letters = String.fromCharCode(65 + (index % 26)) + String.fromCharCode(65 + ((index * 3) % 26)) + String.fromCharCode(65 + ((index * 7) % 26));
  return `${plate}${yearCode} ${letters}`;
}

function vinFor(make: string, index: number) {
  const prefix =
    make.startsWith("BMW") ? "WBA" :
    make.startsWith("Mercedes") ? "WDD" :
    make.startsWith("Audi") ? "WAU" :
    make.startsWith("Volkswagen") ? "WVW" :
    make.startsWith("Ford") ? "WF0" :
    make.startsWith("Toyota") ? "JTD" :
    "SAD";
  return `${prefix}DEMO${String(100000 + index).slice(1)}${String(index).padStart(4, "0")}`;
}

function refreshDerived(listing: Listing): Listing {
  const repair = repairFor(listing.category, listing.mechanicalFaults, listing.accidentDamage);
  return {
    ...listing,
    vin: listing.vin ? vinFor(listing.make, Number(listing.id.replace(/\D/g, "") || "1")) : listing.vin,
    sellerName: listing.sellerType === "private" ? null : `${listing.sourceName} DEMO seller`,
    description: `${listing.year} ${listing.make} ${listing.model} ${listing.derivative} sample listing for the Vantage demo. Figures are seeded, not live marketplace data.`,
    photos: photosFor(listing.make, listing.bodyType, listing.accidentDamage),
    repair,
    comparables: comparablesFor(listing.make, listing.model, listing.year, listing.mileage, listing.marketValue),
    damageSummary: listing.accidentDamage ? repair.items[0]!.suspectedDamage : "No accident damage declared on the sample listing",
    writeOff: {
      recorded: listing.category !== "clean",
      category: listing.category,
      kind: "sample",
      detail:
        listing.category === "clean"
          ? "No write-off marker in the sample history pack."
          : `Sample history pack records Category ${listing.category}. Licensed HPI/MotorCheck checks are unavailable in this demo.`,
    },
    warningSigns: [
      ...(listing.category !== "clean" ? [`Category ${listing.category} marker in sample history`] : []),
      ...(listing.mechanicalFaults ? ["Mechanical fault declared"] : []),
      ...(listing.mileage > 100000 ? ["High mileage relative to age"] : []),
    ],
  };
}

function motHistory(year: number, mileage: number, fail: boolean): MotEvent[] {
  const events: MotEvent[] = [];
  let miles = Math.max(8000, mileage - 28000);
  for (let i = 0; i < 4; i += 1) {
    const date = `${year + 3 + i}-0${(i % 8) + 1}-12`;
    const failed = fail && i === 3;
    events.push({
      date,
      result: failed ? "FAIL" : "PASS",
      mileage: miles,
      advisories: failed ? [] : i === 2 ? ["Nearside front tyre worn close to legal limit"] : [],
      failures: failed ? ["Offside headlamp aim too high"] : [],
      kind: "sample",
    });
    miles += irand(6000, 9000);
  }
  return events;
}

function repairFor(category: TitleCategory, mechanical: boolean, accident: boolean): RepairEstimate {
  const items = [];
  if (accident || category === "S" || category === "N") {
    items.push({
      component: category === "S" ? "Front longitudinal / slam panel" : "Front bumper and wing",
      suspectedDamage: category === "S" ? "Structural repair evidence" : "Cosmetic accident damage",
      action: category === "S" ? "repair" as const : "replace" as const,
      parts: category === "S" ? 420 : 280,
      labour: category === "S" ? 640 : 260,
      paint: 310,
      hours: category === "S" ? 14 : 7,
      confidence: 0.62,
      hiddenDamageRisk: category === "S" ? "Possible chassis measurement required" : "Check crash bar and sensors",
    });
  }
  if (mechanical) {
    items.push({
      component: "Engine ancillaries",
      suspectedDamage: "Known mechanical fault reported on listing",
      action: "inspect" as const,
      parts: 180,
      labour: 240,
      paint: 0,
      hours: 4,
      confidence: 0.48,
      hiddenDamageRisk: "Fault code scan required before bidding",
    });
  }
  if (items.length === 0) {
    items.push({
      component: "Cosmetic preparation",
      suspectedDamage: "Light wear consistent with age and mileage",
      action: "repair" as const,
      parts: 40,
      labour: 80,
      paint: 90,
      hours: 3,
      confidence: 0.7,
      hiddenDamageRisk: "Low, subject to inspection",
    });
  }
  const expected = items.reduce((sum, item) => sum + item.parts + item.labour + item.paint, 0);
  return {
    items,
    optimistic: Math.round(expected * 0.75),
    expected,
    worstCase: Math.round(expected * 1.55),
    notes: "AI photo and listing assessment only. This is not a professional inspection.",
    kind: "ai-assessment",
  };
}

function comparablesFor(make: string, model: string, year: number, mileage: number, value: number): Comparable[] {
  return [0, 1, 2, 3, 4].map((i) => ({
    id: `${make}-${model}-${i}`,
    sourceName: pick(["AutoTrader", "Motors.co.uk", "CarGurus", "PistonHeads"]),
    year: year + (i % 2 === 0 ? 0 : -1),
    mileage: mileage + (i - 2) * 4000,
    price: Math.round(value + (i - 2) * 450),
    category: "clean",
    location: pick(locations).name,
    origin: "simulated" as const,
  }));
}

function priceFor(base: number, year: number, mileage: number, category: TitleCategory, auction: boolean) {
  const ageAdj = (2024 - year) * 700;
  const mileAdj = Math.max(0, mileage - 40000) * 0.04;
  let value = Math.max(1800, base - ageAdj - mileAdj);
  if (category === "N") value *= 0.78;
  if (category === "S") value *= 0.68;
  const market = Math.round(value / 50) * 50;
  const ask = auction ? Math.round(market * (0.52 + rand() * 0.22) / 50) * 50 : Math.round(market * (0.86 + rand() * 0.12) / 50) * 50;
  return { market, ask };
}

function buildListing(index: number, overrides: Partial<Listing> = {}): Listing {
  const spec = catalogue[index % catalogue.length]!;
  const source = marketplaces[index % marketplaces.length]!;
  const loc = locations[index % locations.length]!;
  const year = 2014 + (index % 10);
  const mileage = 18000 + (index * 1733) % 110000;
  const category: TitleCategory = index % 11 === 0 ? "S" : index % 7 === 0 ? "N" : "clean";
  const mechanical = index % 9 === 0;
  const accident = category !== "clean" || index % 8 === 0;
  const auction = source.kind === "auction";
  const { market, ask } = priceFor(spec.baseValue, year, mileage, category, auction);
  const engine = spec.engines[index % spec.engines.length]!;
  const transmission: Transmission = index % 3 === 0 ? "Manual" : "Automatic";
  const seller: SellerType = auction ? "trade" : index % 5 === 0 ? "private" : index % 2 === 0 ? "dealer" : "trade";
  const closes = auction ? [2.5, 6, 11, 18, 30, 46, 70][index % 7]! : null;
  const status: AuctionStatus = !auction
    ? "classified"
    : closes !== null && closes <= 8
      ? "ending-soon"
      : index % 6 === 0
        ? "buy-now"
        : "live";
  const repair = repairFor(category, mechanical, accident);
  const listing: Listing = {
    id: `veh-${String(index + 1).padStart(3, "0")}`,
    sourceId: source.id,
    sourceName: source.name,
    sourceKind: source.kind,
    origin: "simulated",
    originLabel: "Simulated listing",
    originalUrl: `https://example.invalid/${source.id}/${index + 1}`,
    registration: registration(index),
    vin: index % 4 === 0 ? vinFor(spec.make, index) : null,
    make: spec.make,
    model: spec.model,
    derivative: spec.derivatives[index % spec.derivatives.length]!,
    year,
    mileage,
    engineSize: engine.size,
    engineLabel: engine.label,
    transmission,
    fuel: spec.fuel[index % spec.fuel.length]!,
    bodyType: spec.body,
    colour: colours[index % colours.length]!,
    location: loc.name,
    region: loc.region,
    lat: loc.lat,
    lng: loc.lng,
    category,
    mechanicalFaults: mechanical,
    accidentDamage: accident,
    sellerType: seller,
    sellerName: seller === "private" ? null : `${source.name} DEMO seller`,
    auctionStatus: status,
    currentBid: auction ? ask : null,
    buyNow: auction && status === "buy-now" ? ask + 600 : null,
    askingPrice: auction ? null : ask,
    closesInHours: closes,
    damageSummary: accident ? repair.items[0]!.suspectedDamage : "No accident damage declared on the sample listing",
    description: `${year} ${spec.make} ${spec.model} ${spec.derivatives[0]} sample listing for the Vantage demo. Figures are seeded, not live marketplace data.`,
    photos: photosFor(spec.make, spec.body, accident),
    motExpiry: mechanical ? "2026-04-12" : "2027-03-18",
    taxStatus: "Sample: taxed",
    motHistory: motHistory(year, mileage, mechanical),
    mileageHistory: motHistory(year, mileage, mechanical).map((event) => ({
      date: event.date,
      mileage: event.mileage,
      source: "Sample MOT extract",
      kind: "sample" as const,
    })),
    writeOff: {
      recorded: category !== "clean",
      category,
      kind: "sample",
      detail:
        category === "clean"
          ? "No write-off marker in the sample history pack."
          : `Sample history pack records Category ${category}. Licensed HPI/MotorCheck checks are unavailable in this demo.`,
    },
    financeCheck: {
      status: "unavailable",
      reason: "Finance checks need a licensed provider such as HPI or MotorCheck.",
    },
    stolenCheck: {
      status: "unavailable",
      reason: "Stolen vehicle checks need a licensed provider.",
    },
    recalls: {
      status: "sample",
      items: index % 13 === 0 ? ["Sample recall: passenger airbag inflator inspection"] : [],
    },
    warningSigns: [
      ...(category !== "clean" ? [`Category ${category} marker in sample history`] : []),
      ...(mechanical ? ["Mechanical fault declared"] : []),
      ...(mileage > 100000 ? ["High mileage relative to age"] : []),
    ],
    marketValue: market,
    comparables: comparablesFor(spec.make, spec.model, year, mileage, market),
    repair,
    duplicateGroup: null,
    listedAt: `2026-12-${String(10 + (index % 13)).padStart(2, "0")}T09:00:00.000Z`,
  };
  return { ...listing, ...overrides };
}

function featured(): Listing[] {
  const bmwTrader: Partial<Listing>[] = [
    { make: "BMW", model: "3 Series", derivative: "320d M Sport", year: 2019, mileage: 72000, transmission: "Automatic", fuel: "Diesel", currentBid: 3850, askingPrice: null, category: "N", accidentDamage: true, mechanicalFaults: false, marketValue: 11200, sourceId: "copart", sourceName: "Copart", sourceKind: "auction", auctionStatus: "ending-soon", closesInHours: 3.2, bodyType: "Saloon", engineSize: 2, engineLabel: "2.0L" },
    { make: "BMW", model: "3 Series", derivative: "320i Sport", year: 2018, mileage: 64000, transmission: "Automatic", fuel: "Petrol", currentBid: 4200, askingPrice: null, category: "S", accidentDamage: true, mechanicalFaults: false, marketValue: 9800, sourceId: "bca", sourceName: "BCA", sourceKind: "auction", auctionStatus: "live", closesInHours: 14, bodyType: "Saloon", engineSize: 2, engineLabel: "2.0L" },
    { make: "BMW", model: "3 Series", derivative: "330e M Sport", year: 2020, mileage: 51000, transmission: "Automatic", fuel: "Plug-in hybrid", currentBid: 4650, askingPrice: null, category: "N", accidentDamage: true, mechanicalFaults: false, marketValue: 13800, sourceId: "iaa", sourceName: "IAA", sourceKind: "auction", auctionStatus: "ending-soon", closesInHours: 5.5, bodyType: "Saloon", engineSize: 2, engineLabel: "2.0L" },
    { make: "BMW", model: "3 Series", derivative: "320d M Sport", year: 2021, mileage: 48000, transmission: "Automatic", fuel: "Diesel", currentBid: 4900, askingPrice: null, category: "clean", accidentDamage: false, mechanicalFaults: false, marketValue: 15200, sourceId: "synetiq", sourceName: "SYNETIQ", sourceKind: "auction", auctionStatus: "buy-now", buyNow: 5400, closesInHours: 20, bodyType: "Saloon", engineSize: 2, engineLabel: "2.0L" },
    { make: "BMW", model: "3 Series", derivative: "320d M Sport", year: 2019, mileage: 81000, transmission: "Automatic", fuel: "Diesel", askingPrice: 4750, currentBid: null, category: "N", accidentDamage: true, mechanicalFaults: false, marketValue: 10900, sourceId: "ebay-motors", sourceName: "eBay Motors", sourceKind: "classified", auctionStatus: "classified", closesInHours: null, sellerType: "trade", bodyType: "Saloon", engineSize: 2, engineLabel: "2.0L" },
  ];

  const premium: Partial<Listing>[] = [
    { make: "Mercedes-Benz", model: "C-Class", derivative: "C220d AMG Line", year: 2019, mileage: 58000, transmission: "Automatic", askingPrice: 7900, currentBid: null, category: "clean", marketValue: 14200, sourceId: "autotrader", sourceName: "AutoTrader", sourceKind: "classified", auctionStatus: "classified", closesInHours: null, sellerType: "dealer", bodyType: "Saloon", fuel: "Diesel", engineSize: 2, engineLabel: "2.0L" },
    { make: "Audi", model: "A4", derivative: "40 TDI S line", year: 2018, mileage: 69000, transmission: "Automatic", currentBid: 6100, askingPrice: null, category: "N", accidentDamage: true, marketValue: 12800, sourceId: "copart", sourceName: "Copart", sourceKind: "auction", auctionStatus: "live", closesInHours: 9, bodyType: "Saloon", fuel: "Diesel", engineSize: 2, engineLabel: "2.0L" },
    { make: "Land Rover", model: "Discovery Sport", derivative: "2.0 D180 R-Dynamic", year: 2018, mileage: 74000, transmission: "Automatic", currentBid: 6400, askingPrice: null, category: "S", accidentDamage: true, marketValue: 13900, sourceId: "bca", sourceName: "BCA", sourceKind: "auction", auctionStatus: "ending-soon", closesInHours: 4.1, bodyType: "SUV", fuel: "Diesel", engineSize: 2, engineLabel: "2.0L" },
    { make: "BMW", model: "5 Series", derivative: "520d M Sport", year: 2018, mileage: 77000, transmission: "Automatic", askingPrice: 8200, currentBid: null, category: "clean", marketValue: 13600, sourceId: "pistonheads", sourceName: "PistonHeads", sourceKind: "classified", auctionStatus: "classified", closesInHours: null, sellerType: "private", bodyType: "Saloon", fuel: "Diesel", engineSize: 2, engineLabel: "2.0L" },
  ];

  const rows = [...bmwTrader, ...premium].map((override, i) => {
    const listing = refreshDerived({
      ...buildListing(200 + i, override),
      registration: registration(200 + i),
      id: `feat-${String(i + 1).padStart(2, "0")}`,
    });
    return listing;
  });

  // Duplicate pair across Copart and eBay for dedupe demo
  rows[0]!.duplicateGroup = "dup-bmw-ln19";
  rows[0]!.registration = "LN19 KXH";
  const dup = refreshDerived({
    ...rows[0]!,
    id: "dup-ebay-01",
    sourceId: "ebay-motors",
    sourceName: "eBay Motors",
    sourceKind: "classified",
    auctionStatus: "classified",
    currentBid: null,
    askingPrice: 4100,
    closesInHours: null,
    duplicateGroup: "dup-bmw-ln19",
    registration: "LN19 KXH",
    sellerType: "trade",
  });
  rows.push(dup);
  return rows;
}

export const seededListings: Listing[] = [
  ...featured(),
  ...Array.from({ length: 120 }, (_, index) => buildListing(index)),
];

export function listingById(id: string, extra: Listing[] = []): Listing | undefined {
  return [...seededListings, ...extra].find((item) => item.id === id);
}

export function allListings(extra: Listing[] = []): Listing[] {
  return [...seededListings, ...extra];
}
