export enum ResourceKind {
  WOOD = 'wood',
  PLANKS = 'planks',
  STONE = 'stone',
  BRICKS = 'bricks',
  METAL = 'metal',
  BEAMS = 'beams',
  CROPS = 'crops',
  FOOD = 'food',
  GOLD = 'gold',
  RATIONS = 'rations',
}

export enum ZoneKind {
  INDUSTRIAL = 'industrial',
  RESIDENTIAL = 'residential',
  FINANCIAL = 'financial',
}

export enum SectorKind {
  LOGGING = 'logging',
  MASONRY = 'masonry',
  SMITHING = 'smithing',
  FARMING = 'farming',
}

export enum BuildingKind {
  HUT = 'hut',
  SAWMILL = 'sawmill',
  QUARRY = 'quarry',
  WORKSHOP = 'workshop',
  MINE = 'mine',
  FORGE = 'forge',
  FARM = 'farm',
  KITCHEN = 'kitchen',
  HOUSE = 'house',
  APARTMENT = 'apartment',
  PARK = 'park',
  HOTEL = 'hotel',
  BANK = 'bank',
  MARKET = 'market',
  RESTAURANT = 'restaurant',
}

export enum UnitKind {
  LUMBERJACK = 'lumberjack',
  CARPENTER = 'carpenter',
  HEWER = 'hewer',
  STONEMASON = 'stonemason',
  MINER = 'miner',
  BLACKSMITH = 'blacksmith',
  FARMER = 'farmer',
  COOK = 'cook',
  LANDLORD = 'landlord',
  CHEF = 'chef',
}

export enum UpgradeKind {
  HARVESTING_SPEED = 'harvesting_speed',
  REFINING_SPEED = 'refining_speed',
  STORAGE = 'storage',
}

export enum ProductionKind {
  HARVEST = 'harvest',
  REFINE = 'refine',
}

export enum MonumentKind {
  WOODEN_PLAQUE = 'wooden_plaque',
  STONE_PILE = 'stone_pile',
  STONE_ARCH = 'stone_arch',
  SCRAP_METAL_SCULPTURE = 'scrap_metal_sculpture',
  BRONZE_STATUE = 'bronze_statue',
  GILDED_PYRAMID = 'gilded_pyramid',
  GRAND_CLOCKTOWER = 'grand_clocktower',
}

export enum ProjectKind {
  TAXATION = 'taxation',
  AUTOMATED_DISTRIBUTION = 'automated_distribution',
  FOOD_PRESERVATION = 'food_preservation',
  BUDGET_EFFICIENCY = 'budget_efficiency',
  VERTICAL_URBANIZATION = 'vertical_urbanization',
  NUTRIENT_OPTIMIZATION = 'nutrient_optimization',
}

export enum NotificationUrgency {
  LOW = 'low',
  NORMAL = 'normal',
  URGENT = 'urgent',
  SEVERE = 'severe',
}

export type AlertActionTarget = 'rations' | 'research' | 'residential';

export interface GameAlert {
  id: string;
  title: string;
  message: string;
  urgency: NotificationUrgency;
  day: number;
  tag: string;
  read: boolean;
  actionTarget?: AlertActionTarget;
  lastToastDay?: number;
}

export interface ProjectDefinition {
  kind: ProjectKind;
  name: string;
  summary: string;
  effectLabel: string;
  prerequisiteLabel: string | null;
  cost: number;
  timeNeeded: number;
  accentColor: string;
}

export interface ProjectProgress {
  started: boolean;
  completed: boolean;
  dayStarted: number | null;
}

export interface BuildCost {
  wood?: number;
  planks?: number;
  stone?: number;
  bricks?: number;
  metal?: number;
  beams?: number;
  gold?: number;
}

export type MonumentCostKey = keyof BuildCost;

export interface MonumentDefinition {
  kind: MonumentKind;
  name: string;
  description: string;
  attractivenessBoost: number;
  cost: BuildCost;
  accentColor: string;
}

export interface MonumentProgress {
  built: boolean;
  contributed: Partial<Record<MonumentCostKey, number>>;
}

export interface BuildingDefinition {
  kind: BuildingKind;
  name: string;
  description: string;
  zoneKind: ZoneKind;
  sectorKind?: SectorKind;
  productionKind?: ProductionKind;
  unitType?: UnitKind;
  unitLimit: number;
  landRequired: number;
  cost: BuildCost;
}

export interface WorkerDefinition {
  kind: UnitKind;
  name: string;
  description: string;
  zoneKind: ZoneKind;
  sectorKind?: SectorKind;
  hireCost: number;
  foodNeeded: number;
  dailyResources: number;
  resourceCreated?: ResourceKind;
}

export interface SectorConfig {
  kind: SectorKind;
  name: string;
  landPrice: number;
  upgradeCostMultiplier: number;
  baseHarvestSpeed: number;
  harvestSpeedMultiplier: number;
  baseRefiningSpeed: number;
  refiningSpeedMultiplier: number;
  rawInputPerRefiner: number;
  baseRawStorage: number;
  rawStorageMultiplier: number;
  baseRefinedStorage: number;
  refinedStorageMultiplier: number;
  initialLandAllocated: number;
  rawResource: ResourceKind;
  refinedResource: ResourceKind;
  harvesterBuilding: BuildingKind;
  refinerBuilding: BuildingKind;
  harvesterWorker: UnitKind;
  refinerWorker: UnitKind;
}

export interface ZoneConfig {
  kind: ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL;
  name: string;
  landPrice: number;
  initialLandAllocated: number;
}

export interface SectorState {
  kind: SectorKind;
  landAllocated: number;
  harvestingLevel: number;
  refiningLevel: number;
  storageLevel: number;
}

export interface ZoneState {
  kind: ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL;
  landAllocated: number;
}

export interface ResidentialState {
  residentCount: number;
  residentHunger: number; // 0 to 100 percentage
  taxRate: number; // 1 to 40 gold per resident/day
  taxationUnlocked: boolean;
}

export interface DayResult {
  day: number;
  woodHarvested: number;
  planksCreated: number;
  stoneHarvested: number;
  bricksCreated: number;
  metalHarvested: number;
  beamsCreated: number;
  cropsGrown: number;
  foodProduced: number;
  foodConsumed: number;
  starvingWorkersCount: number;
  deadWorkersCount: number;
  newResidents: number;
  interestReceived: number;
  tourismEarnings: number;
  restaurantEarnings: number;
  taxCollected: number;
  autoSellEarnings?: number;
}

export interface GameResources {
  gold: number;
  rations: number;
  wood: number;
  planks: number;
  stone: number;
  bricks: number;
  metal: number;
  beams: number;
  crops: number;
  food: number;
}

export interface LifetimeStats {
  totalGoldEarned: number;
  totalRawProduced: number;
  totalRefinedProduced: number;
  totalBuildingsConstructed: number;
  totalWorkersHired: number;
  totalWorkerDeaths: number;
  peakWorkforce: number;
  peakGold: number;
  peakResidents: number;
  totalInterestEarned: number;
  totalTaxesCollected: number;
}

export interface GameState {
  day: number;
  timeSpeed: number; // 0 = paused, 1 = 1x, 2 = 2x, 3 = 3x
  resources: GameResources;
  sectors: Record<SectorKind, SectorState>;
  zones: Record<ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL, ZoneState>;
  residential: ResidentialState;
  buildings: Record<BuildingKind, number>;
  workers: Record<UnitKind, number>;
  workerHunger: Record<UnitKind, number>; // current hunger level
  monuments: Record<MonumentKind, MonumentProgress>;
  projects: Record<ProjectKind, ProjectProgress>;
  alerts: GameAlert[];
  unlockedProjectAlerts: Partial<Record<ProjectKind, boolean>>;
  dayHistory: DayResult[];
  lifetimeStats: LifetimeStats;
}
