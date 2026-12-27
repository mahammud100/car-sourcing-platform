export type SourceKind = "auction" | "classified";
export type SellerType = "private" | "trade" | "dealer";
export type TitleCategory = "clean" | "S" | "N" | "unknown";
export type Fuel = "Petrol" | "Diesel" | "Hybrid" | "Electric" | "Plug-in hybrid";
export type Transmission = "Manual" | "Automatic";
export type BodyType = "Hatchback" | "Saloon" | "Estate" | "SUV" | "Coupe" | "Convertible" | "MPV";
export type AuctionStatus = "live" | "ending-soon" | "upcoming" | "buy-now" | "classified";
export type RiskLevel = "low" | "medium" | "high";
export type DataOrigin = "simulated" | "authorised";
export type RecordKind = "verified" | "unavailable" | "ai-assessment" | "sample";
export type ConnectionMode =
  | "official-api"
  | "oauth"
  | "commercial-agreement"
  | "unsupported";
export type ConnectionStatus = "disconnected" | "demo" | "pending-agreement" | "error";
export type PlanId = "free" | "premium" | "professional" | "enterprise";
export type Role = "owner" | "buyer" | "analyst" | "viewer";
export type PurchaseStage =
  | "discovery"
  | "assessment"
  | "financial-approval"
  | "bidding-preparation"
  | "purchase-route"
  | "collection"
  | "repairs"
  | "resale";

export interface Marketplace {
  id: string;
  name: string;
  kind: SourceKind;
  mode: ConnectionMode;
  capabilities: string[];
  permissions: string[];
  notes: string;
  feeSchedule: FeeSchedule | null;
}

export interface FeeSchedule {
  label: string;
  buyerPremiumRate: number;
  lotFee: number;
  internetFee: number;
  adminFee: number;
  vatOnFees: boolean;
  source: "demo-assumption" | "user-supplied" | "marketplace-published";
}

export interface MotEvent {
  date: string;
  result: "PASS" | "FAIL";
  mileage: number;
  advisories: string[];
  failures: string[];
  kind: RecordKind;
}

export interface MileagePoint {
  date: string;
  mileage: number;
  source: string;
  kind: RecordKind;
}

export interface DamageItem {
  component: string;
  suspectedDamage: string;
  action: "repair" | "replace" | "inspect";
  parts: number;
  labour: number;
  paint: number;
  hours: number;
  confidence: number;
  hiddenDamageRisk: string;
}

export interface RepairEstimate {
  items: DamageItem[];
  optimistic: number;
  expected: number;
  worstCase: number;
  notes: string;
  kind: RecordKind;
}

export interface Listing {
  id: string;
  sourceId: string;
  sourceName: string;
  sourceKind: SourceKind;
  origin: DataOrigin;
  originLabel: string;
  originalUrl: string;
  registration: string;
  vin: string | null;
  make: string;
  model: string;
  derivative: string;
  year: number;
  mileage: number;
  engineSize: number;
  engineLabel: string;
  transmission: Transmission;
  fuel: Fuel;
  bodyType: BodyType;
  colour: string;
  location: string;
  region: string;
  lat: number;
  lng: number;
  category: TitleCategory;
  mechanicalFaults: boolean;
  accidentDamage: boolean;
  sellerType: SellerType;
  sellerName: string | null;
  auctionStatus: AuctionStatus;
  currentBid: number | null;
  buyNow: number | null;
  askingPrice: number | null;
  closesInHours: number | null;
  damageSummary: string;
  description: string;
  photos: string[];
  motExpiry: string | null;
  taxStatus: string;
  motHistory: MotEvent[];
  mileageHistory: MileagePoint[];
  writeOff: { recorded: boolean; category: TitleCategory; kind: RecordKind; detail: string };
  financeCheck: { status: "unavailable"; reason: string };
  stolenCheck: { status: "unavailable"; reason: string };
  recalls: { status: RecordKind; items: string[] };
  warningSigns: string[];
  marketValue: number;
  comparables: Comparable[];
  repair: RepairEstimate;
  duplicateGroup: string | null;
  listedAt: string;
  listingStatus?: "active" | "newly-listed" | "price-changed" | "sold" | "removed" | "expired" | "unavailable" | "pending-verification";
  lastVerifiedAt?: string;
  doors?: number | null;
  historyStatus?: "not-checked" | "sample" | "verified" | "unavailable";
}

export interface Comparable {
  id: string;
  sourceName: string;
  year: number;
  mileage: number;
  price: number;
  category: TitleCategory;
  location: string;
  origin: DataOrigin;
}

export interface SearchFilters {
  query: string;
  sources: string[];
  make: string;
  model: string;
  yearMin: number | null;
  yearMax: number | null;
  mileageMax: number | null;
  priceMin: number | null;
  priceMax: number | null;
  fuel: string;
  transmission: string;
  engineMin: number | null;
  engineMax: number | null;
  bodyType: string;
  location: string;
  distanceMiles: number | null;
  categoryS: boolean;
  categoryN: boolean;
  cleanTitle: boolean;
  mechanicalFaults: "any" | "yes" | "no";
  accidentDamage: "any" | "yes" | "no";
  auctionStatus: string;
  privateSeller: boolean;
  tradeSeller: boolean;
  dealerListing: boolean;
  maxRepairBudget: number | null;
  minEstimatedProfit: number | null;
  risk: "any" | RiskLevel;
  sort: "price" | "profit" | "value" | "newest";
  dedupe: boolean;
}

export interface ProfitAssumptions {
  purchasePrice: number;
  buyerPremiumRate: number | null;
  lotFee: number | null;
  internetFee: number | null;
  adminFee: number | null;
  vatApplicable: boolean | null;
  vatRate: number | null;
  transport: number | null;
  collection: number | null;
  storage: number | null;
  parts: number | null;
  labour: number | null;
  bodywork: number | null;
  paint: number | null;
  mot: number | null;
  valeting: number | null;
  insurance: number | null;
  other: number | null;
  expectedResale: number | null;
  operatingCosts: number | null;
  taxRate: number | null;
  targetProfit: number | null;
  contingency: number | null;
}

export interface ProfitResult {
  purchasePrice: number;
  buyerPremium: number | null;
  vatOnFees: number | null;
  knownCosts: { label: string; amount: number }[];
  missingAssumptions: string[];
  totalAcquisition: number | null;
  expectedResale: number | null;
  grossProfit: number | null;
  netProfit: number | null;
  margin: number | null;
  roi: number | null;
  breakEven: number | null;
  maxRecommendedBid: number | null;
  formulas: string[];
}

export interface AgentRules {
  id: string;
  name: string;
  makes: string[];
  models: string[];
  yearMin: number | null;
  yearMax: number | null;
  transmission: Transmission | "any";
  maxMileage: number | null;
  maxAcquisition: number | null;
  maxTotalInvestment: number | null;
  acceptCategoryS: boolean;
  acceptCategoryN: boolean;
  acceptClean: boolean;
  maxRepair: number | null;
  minProfit: number | null;
  preferredMarketplaces: string[];
  conditionPreference: string;
  notifications: boolean;
  searchFrequency: "manual" | "hourly-demo" | "daily-demo";
  status: "active" | "paused";
  targetResaleNote: string;
}

export interface Opportunity {
  listing: Listing;
  score: number;
  reasons: string[];
  profit: ProfitResult;
  risk: RiskLevel;
}

export interface WatchItem {
  listingId: string;
  notes: string;
  maxBid: number | null;
  favourite: boolean;
  savedAt: string;
  status: "watching" | "purchased" | "unsuccessful" | "archived";
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: SearchFilters;
  createdAt: string;
}

export interface ConnectionState {
  marketplaceId: string;
  status: ConnectionStatus;
  demoAccountLabel: string | null;
  lastSync: string | null;
  health: "unknown" | "demo-ok" | "needs-agreement" | "unsupported";
  syncEnabled: boolean;
  authorisedDetails: string | null;
}

export interface NotificationItem {
  id: string;
  type:
    | "ending-soon"
    | "new-bid"
    | "price-change"
    | "new-match"
    | "profitability"
    | "unavailable"
    | "system";
  title: string;
  body: string;
  listingId?: string;
  read: boolean;
  createdAt: string;
}

export interface PurchaseRecord {
  id: string;
  listingId: string;
  stage: PurchaseStage;
  simulatedBid: number | null;
  actualAcquisition: number | null;
  timeline: { at: string; stage: PurchaseStage; note: string }[];
}

export interface InventoryItem {
  id: string;
  listingId: string;
  status: "in-stock" | "in-repair" | "listed" | "sold";
  acquisitionCost: number;
  repairBudget: number;
  repairSpent: number;
  supplier: string;
  salePrice: number | null;
  purchasedAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  action: string;
  detail: string;
  at: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface AlertPrefs {
  endingSoon: boolean;
  newBids: boolean;
  priceChanges: boolean;
  newMatches: boolean;
  profitability: boolean;
  unavailable: boolean;
  emailPrepared: boolean;
  pushPrepared: boolean;
}

export interface DemoUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  plan: PlanId;
}

export interface WorkspaceState {
  userId: string;
  watchlist: WatchItem[];
  agents: AgentRules[];
  connections: ConnectionState[];
  savedSearches: SavedSearch[];
  purchases: PurchaseRecord[];
  inventory: InventoryItem[];
  notifications: NotificationItem[];
  activity: ActivityLog[];
  team: TeamMember[];
  compareIds: string[];
  alertPrefs: AlertPrefs;
  repairOverrides: Record<string, Partial<RepairEstimate> & { expected?: number }>;
  profitOverrides: Record<string, Partial<ProfitAssumptions>>;
  importedListings: Listing[];
  plan: PlanId;
}
