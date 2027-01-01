import {
  BuildingKind,
  ZoneKind,
  SectorKind,
  UnitKind,
  ResourceKind,
  ProductionKind,
  BuildingDefinition,
  WorkerDefinition,
  SectorConfig,
  ZoneConfig,
  UpgradeKind,
  MonumentKind,
  MonumentCostKey,
  MonumentDefinition,
  MonumentProgress,
  ProjectKind,
  ProjectDefinition,
  ProjectProgress,
} from '../types/game';

export const DAY_LENGTH_SECONDS = 4.5;
export const STARTING_GOLD_AMOUNT = 0;
export const STARTING_RATION_AMOUNT = 250;
export const MAX_RATIONS = 500;
export const RATION_PRICE = 2.85;

export const MAX_HARVEST_LEVEL = 9;
export const MAX_REFINING_LEVEL = 9;
export const MAX_STORAGE_LEVEL = 10;

// Residential & Financial constants (from LittleIndustryLib City.cs / Bank.cs / Apartment.cs / Hotel.cs)
export const MIN_TAX_RATE = 1;
export const MAX_TAX_RATE = 12;
export const TAX_COLLECTION_INTERVAL_DAYS = 7;
export const TAX_HAPPINESS_PERCENTAGE = 92;
export const TAX_PENALTY_EXPONENT = 1.5;
export const HUNGER_HAPPINESS_PERCENTAGE = 90;
export const PARK_HAPPINESS_BOOST = 1.85;
export const MARKET_HAPPINESS_BOOST = 4.5;
export const MAX_AMENITY_HAPPINESS_BOOST = 22;
export const PARK_ATTRACTION_BOOST = 8;
export const MARKET_ATTRACTION_BOOST = 4.5;
export const RESIDENT_NEEDED_FOOD = 0.6;
export const APARTMENT_RESIDENT_LIMIT = 11;
export const HOTEL_MAX_VISITORS = 35;
export const BANK_INTEREST_RATE = 0.0125;
export const BANK_INTEREST_CAP_PER_BANK = 30;
export const MARKET_SELL_BOOST_PER_BUILDING = 0.08;

// Research project effect constants (from LittleIndustryLib)
export const AUTOMATED_DISTRIBUTION_SELL_RATIO = 0.25;
export const BUDGET_EFFICIENCY_COST_MULTIPLIER = 0.85;
export const VERTICAL_URBANIZATION_LAND_MULTIPLIER = 0.75;
export const NUTRIENT_OPTIMIZATION_FOOD_MULTIPLIER = 0.88;
export const BUDGET_EFFICIENCY_GOLD_PREREQ = 1000;

// Alert system constants
export const MAX_STORED_ALERTS = 40;
export const ALERT_TOAST_COOLDOWN_DAYS = 3;
export const LOW_FOOD_RUNWAY_ALERT_DAYS = 5;
export const ALERT_TOAST_DURATION_MS = 5000;

export const PROJECT_ORDER: ProjectKind[] = [
  ProjectKind.TAXATION,
  ProjectKind.AUTOMATED_DISTRIBUTION,
  ProjectKind.FOOD_PRESERVATION,
  ProjectKind.BUDGET_EFFICIENCY,
  ProjectKind.VERTICAL_URBANIZATION,
  ProjectKind.NUTRIENT_OPTIMIZATION,
];

export const PROJECT_DEFINITIONS: Record<ProjectKind, ProjectDefinition> = {
  [ProjectKind.TAXATION]: {
    kind: ProjectKind.TAXATION,
    name: 'Taxation',
    summary: 'Unlocks the ability to collect weekly taxes from residents.',
    effectLabel: 'Unlocks Resident Taxes',
    prerequisiteLabel: 'Requires at least 1 City Bank',
    cost: 250,
    timeNeeded: 14,
    accentColor: '#F59E0B',
  },
  [ProjectKind.AUTOMATED_DISTRIBUTION]: {
    kind: ProjectKind.AUTOMATED_DISTRIBUTION,
    name: 'Automated Distribution',
    summary: 'Unlocks the ability for excess resources above storage limits to be automatically sold at 25% value.',
    effectLabel: 'Auto-Sell Excess (25% Value)',
    prerequisiteLabel: null,
    cost: 950,
    timeNeeded: 21,
    accentColor: '#38BDF8',
  },
  [ProjectKind.FOOD_PRESERVATION]: {
    kind: ProjectKind.FOOD_PRESERVATION,
    name: 'Food Preservation',
    summary: 'Unlocks the ability to automatically convert excess food above storage capacity into emergency rations.',
    effectLabel: 'Excess Food → Rations',
    prerequisiteLabel: null,
    cost: 300,
    timeNeeded: 10,
    accentColor: '#34D399',
  },
  [ProjectKind.BUDGET_EFFICIENCY]: {
    kind: ProjectKind.BUDGET_EFFICIENCY,
    name: 'Budget Efficiency',
    summary: 'Unlocks the ability to upgrade industrial sectors for 15% cheaper.',
    effectLabel: '-15% Sector Upgrade Costs',
    prerequisiteLabel: 'Requires 1,000 Gold in Treasury',
    cost: 500,
    timeNeeded: 30,
    accentColor: '#A78BFA',
  },
  [ProjectKind.VERTICAL_URBANIZATION]: {
    kind: ProjectKind.VERTICAL_URBANIZATION,
    name: 'Vertical Urbanization',
    summary: 'Unlocks the ability to allocate 25% less land for buildings across all sectors and districts.',
    effectLabel: '-25% Building Land Usage',
    prerequisiteLabel: 'Requires at least 1 Blacksmith Forge',
    cost: 600,
    timeNeeded: 10,
    accentColor: '#FB923C',
  },
  [ProjectKind.NUTRIENT_OPTIMIZATION]: {
    kind: ProjectKind.NUTRIENT_OPTIMIZATION,
    name: 'Nutrient Optimization',
    summary: 'Unlocks the ability for all workers to require 12% less food each day.',
    effectLabel: '-12% Worker Food Demand',
    prerequisiteLabel: null,
    cost: 400,
    timeNeeded: 15,
    accentColor: '#4ADE80',
  },
};

export const HAS_RESEARCHED_PROJECT = (
  projects: Partial<Record<ProjectKind, ProjectProgress>> | undefined,
  projectKind: ProjectKind
): boolean => {
  return Boolean(projects?.[projectKind]?.completed);
};

export const CAN_START_PROJECT = (
  projectKind: ProjectKind,
  buildings: Record<BuildingKind, number>,
  gold: number
): boolean => {
  if (projectKind === ProjectKind.TAXATION) {
    return (buildings[BuildingKind.BANK] || 0) > 0;
  }
  if (projectKind === ProjectKind.BUDGET_EFFICIENCY) {
    return gold >= BUDGET_EFFICIENCY_GOLD_PREREQ;
  }
  if (projectKind === ProjectKind.VERTICAL_URBANIZATION) {
    return (buildings[BuildingKind.FORGE] || 0) > 0;
  }
  return true;
};

export const GET_PROJECT_DAYS_REMAINING = (
  projectKind: ProjectKind,
  progress: ProjectProgress | undefined,
  currentDay: number
): number => {
  if (!progress || !progress.started || progress.completed || progress.dayStarted === null) {
    return 0;
  }
  const timeNeeded = PROJECT_DEFINITIONS[projectKind].timeNeeded;
  return Math.max(0, timeNeeded - (currentDay - progress.dayStarted));
};

export const RESOURCE_PRICES: Record<ResourceKind, number> = {
  [ResourceKind.WOOD]: 1,
  [ResourceKind.PLANKS]: 5,
  [ResourceKind.STONE]: 4,
  [ResourceKind.BRICKS]: 9,
  [ResourceKind.METAL]: 7,
  [ResourceKind.BEAMS]: 14,
  [ResourceKind.CROPS]: 3,
  [ResourceKind.FOOD]: 8,
  [ResourceKind.GOLD]: 1,
  [ResourceKind.RATIONS]: 2.85,
};

export const ZONE_CONFIGS: Record<ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL, ZoneConfig> = {
  [ZoneKind.RESIDENTIAL]: {
    kind: ZoneKind.RESIDENTIAL,
    name: 'Residential',
    landPrice: 55,
    initialLandAllocated: 8,
  },
  [ZoneKind.FINANCIAL]: {
    kind: ZoneKind.FINANCIAL,
    name: 'Financial',
    landPrice: 95,
    initialLandAllocated: 0,
  },
};

export const SECTOR_CONFIGS: Record<SectorKind, SectorConfig> = {
  [SectorKind.LOGGING]: {
    kind: SectorKind.LOGGING,
    name: 'Logging',
    landPrice: 15,
    upgradeCostMultiplier: 1.0,
    baseHarvestSpeed: 0.95,
    harvestSpeedMultiplier: 1.25,
    baseRefiningSpeed: 0.8,
    refiningSpeedMultiplier: 1.25,
    rawInputPerRefiner: 1,
    baseRawStorage: 50,
    rawStorageMultiplier: 1.725,
    baseRefinedStorage: 40,
    refinedStorageMultiplier: 1.38,
    initialLandAllocated: 5,
    rawResource: ResourceKind.WOOD,
    refinedResource: ResourceKind.PLANKS,
    harvesterBuilding: BuildingKind.HUT,
    refinerBuilding: BuildingKind.SAWMILL,
    harvesterWorker: UnitKind.LUMBERJACK,
    refinerWorker: UnitKind.CARPENTER,
  },
  [SectorKind.MASONRY]: {
    kind: SectorKind.MASONRY,
    name: 'Masonry',
    landPrice: 45,
    upgradeCostMultiplier: 1.35,
    baseHarvestSpeed: 0.85,
    harvestSpeedMultiplier: 1.2,
    baseRefiningSpeed: 0.65,
    refiningSpeedMultiplier: 1.2,
    rawInputPerRefiner: 2,
    baseRawStorage: 40,
    rawStorageMultiplier: 1.6,
    baseRefinedStorage: 32,
    refinedStorageMultiplier: 1.38,
    initialLandAllocated: 8,
    rawResource: ResourceKind.STONE,
    refinedResource: ResourceKind.BRICKS,
    harvesterBuilding: BuildingKind.QUARRY,
    refinerBuilding: BuildingKind.WORKSHOP,
    harvesterWorker: UnitKind.HEWER,
    refinerWorker: UnitKind.STONEMASON,
  },
  [SectorKind.SMITHING]: {
    kind: SectorKind.SMITHING,
    name: 'Smithing',
    landPrice: 75,
    upgradeCostMultiplier: 1.75,
    baseHarvestSpeed: 0.75,
    harvestSpeedMultiplier: 1.15,
    baseRefiningSpeed: 0.5,
    refiningSpeedMultiplier: 1.15,
    rawInputPerRefiner: 2.25,
    baseRawStorage: 25,
    rawStorageMultiplier: 1.5,
    baseRefinedStorage: 18,
    refinedStorageMultiplier: 1.38,
    initialLandAllocated: 10,
    rawResource: ResourceKind.METAL,
    refinedResource: ResourceKind.BEAMS,
    harvesterBuilding: BuildingKind.MINE,
    refinerBuilding: BuildingKind.FORGE,
    harvesterWorker: UnitKind.MINER,
    refinerWorker: UnitKind.BLACKSMITH,
  },
  [SectorKind.FARMING]: {
    kind: SectorKind.FARMING,
    name: 'Farming',
    landPrice: 65,
    upgradeCostMultiplier: 1.15,
    baseHarvestSpeed: 0.8,
    harvestSpeedMultiplier: 1.25,
    baseRefiningSpeed: 0.45,
    refiningSpeedMultiplier: 1.25,
    rawInputPerRefiner: 1.5,
    baseRawStorage: 55,
    rawStorageMultiplier: 1.625,
    baseRefinedStorage: 24,
    refinedStorageMultiplier: 1.45,
    initialLandAllocated: 12,
    rawResource: ResourceKind.CROPS,
    refinedResource: ResourceKind.FOOD,
    harvesterBuilding: BuildingKind.FARM,
    refinerBuilding: BuildingKind.KITCHEN,
    harvesterWorker: UnitKind.FARMER,
    refinerWorker: UnitKind.COOK,
  },
};

export const BUILDING_DEFINITIONS: Record<BuildingKind, BuildingDefinition> = {
  [BuildingKind.HUT]: {
    kind: BuildingKind.HUT,
    name: 'Lumberjack Hut',
    description: 'Provides shelter and tools for Lumberjacks to harvest raw wood.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.LOGGING,
    productionKind: ProductionKind.HARVEST,
    unitType: UnitKind.LUMBERJACK,
    unitLimit: 4,
    landRequired: 2,
    cost: { wood: 25, gold: 30 },
  },
  [BuildingKind.SAWMILL]: {
    kind: BuildingKind.SAWMILL,
    name: 'Sawmill',
    description: 'Cuts harvested wood logs into refined wooden planks.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.LOGGING,
    productionKind: ProductionKind.REFINE,
    unitType: UnitKind.CARPENTER,
    unitLimit: 3,
    landRequired: 3,
    cost: { wood: 35, gold: 70 },
  },
  [BuildingKind.QUARRY]: {
    kind: BuildingKind.QUARRY,
    name: 'Stone Quarry',
    description: 'Excavates raw stone from deep open deposits.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.MASONRY,
    productionKind: ProductionKind.HARVEST,
    unitType: UnitKind.HEWER,
    unitLimit: 5,
    landRequired: 5,
    cost: { planks: 30, gold: 150 },
  },
  [BuildingKind.WORKSHOP]: {
    kind: BuildingKind.WORKSHOP,
    name: 'Masonry Workshop',
    description: 'Shapes raw stone into durable building bricks.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.MASONRY,
    productionKind: ProductionKind.REFINE,
    unitType: UnitKind.STONEMASON,
    unitLimit: 3,
    landRequired: 3,
    cost: { planks: 72, stone: 22, gold: 200 },
  },
  [BuildingKind.MINE]: {
    kind: BuildingKind.MINE,
    name: 'Deep Mine',
    description: 'Tunnels underground to extract heavy metal ore.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.SMITHING,
    productionKind: ProductionKind.HARVEST,
    unitType: UnitKind.MINER,
    unitLimit: 6,
    landRequired: 6,
    cost: { planks: 100, stone: 70, bricks: 25, gold: 275 },
  },
  [BuildingKind.FORGE]: {
    kind: BuildingKind.FORGE,
    name: 'Blacksmith Forge',
    description: 'Smelts metal ore into sturdy structural beams.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.SMITHING,
    productionKind: ProductionKind.REFINE,
    unitType: UnitKind.BLACKSMITH,
    unitLimit: 2,
    landRequired: 3,
    cost: { planks: 135, bricks: 80, metal: 15, gold: 350 },
  },
  [BuildingKind.FARM]: {
    kind: BuildingKind.FARM,
    name: 'Crop Farm',
    description: 'Cultivates crops essential for feeding your city workforce.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.FARMING,
    productionKind: ProductionKind.HARVEST,
    unitType: UnitKind.FARMER,
    unitLimit: 4,
    landRequired: 6,
    cost: { wood: 120, planks: 30, bricks: 12, gold: 125 },
  },
  [BuildingKind.KITCHEN]: {
    kind: BuildingKind.KITCHEN,
    name: 'Community Kitchen',
    description: 'Prepares delicious meals from raw crops to nourish workers.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.FARMING,
    productionKind: ProductionKind.REFINE,
    unitType: UnitKind.COOK,
    unitLimit: 3,
    landRequired: 2,
    cost: { planks: 55, bricks: 30, gold: 225 },
  },

  // Residential Zone Buildings
  [BuildingKind.HOUSE]: {
    kind: BuildingKind.HOUSE,
    name: 'House',
    description: 'Cozy neighborhood housing providing room for 4 residents.',
    zoneKind: ZoneKind.RESIDENTIAL,
    unitLimit: 4,
    landRequired: 4,
    cost: { planks: 45, bricks: 20, gold: 175 },
  },
  [BuildingKind.APARTMENT]: {
    kind: BuildingKind.APARTMENT,
    name: 'Apartment',
    description: 'High-density housing. Hire 1 Landlord to house 11 residents.',
    zoneKind: ZoneKind.RESIDENTIAL,
    unitType: UnitKind.LANDLORD,
    unitLimit: 1,
    landRequired: 7,
    cost: { planks: 125, bricks: 70, beams: 30, gold: 325 },
  },
  [BuildingKind.PARK]: {
    kind: BuildingKind.PARK,
    name: 'City Park',
    description: 'Green public space boosting Happiness (+1.85%) and Attractiveness (+8).',
    zoneKind: ZoneKind.RESIDENTIAL,
    unitLimit: 0,
    landRequired: 1,
    cost: { wood: 55, stone: 25, gold: 150 },
  },
  [BuildingKind.HOTEL]: {
    kind: BuildingKind.HOTEL,
    name: 'Grand Hotel',
    description: 'Hosts visiting tourists to generate daily tourism Gold.',
    zoneKind: ZoneKind.RESIDENTIAL,
    unitLimit: 0,
    landRequired: 10,
    cost: { planks: 150, bricks: 85, beams: 60, gold: 500 },
  },

  // Financial Zone Buildings
  [BuildingKind.BANK]: {
    kind: BuildingKind.BANK,
    name: 'City Bank',
    description: 'Earns 1.25% daily interest (max 30G/bank) and unlocks Taxation research.',
    zoneKind: ZoneKind.FINANCIAL,
    unitLimit: 0,
    landRequired: 3,
    cost: { planks: 150, bricks: 70, beams: 22, gold: 575 },
  },
  [BuildingKind.MARKET]: {
    kind: BuildingKind.MARKET,
    name: 'Grand Market',
    description: 'Boosts all resource sell prices by +8% and raises Happiness (+4.5%).',
    zoneKind: ZoneKind.FINANCIAL,
    unitLimit: 0,
    landRequired: 6,
    cost: { planks: 100, bricks: 85, beams: 30, gold: 750 },
  },
  [BuildingKind.RESTAURANT]: {
    kind: BuildingKind.RESTAURANT,
    name: 'Restaurant',
    description: 'Employs up to 2 Chefs to earn daily Gold from residents and tourists.',
    zoneKind: ZoneKind.FINANCIAL,
    unitType: UnitKind.CHEF,
    unitLimit: 2,
    landRequired: 3,
    cost: { planks: 38, metal: 25, bricks: 30, gold: 220 },
  },
};

export const WORKER_DEFINITIONS: Record<UnitKind, WorkerDefinition> = {
  [UnitKind.LUMBERJACK]: {
    kind: UnitKind.LUMBERJACK,
    name: 'Lumberjack',
    description: 'Harvests raw timber from the forests.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.LOGGING,
    hireCost: 20,
    foodNeeded: 0.3,
    dailyResources: 2.25,
    resourceCreated: ResourceKind.WOOD,
  },
  [UnitKind.CARPENTER]: {
    kind: UnitKind.CARPENTER,
    name: 'Carpenter',
    description: 'Refines wood into smooth construction planks.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.LOGGING,
    hireCost: 32,
    foodNeeded: 0.35,
    dailyResources: 2.0,
    resourceCreated: ResourceKind.PLANKS,
  },
  [UnitKind.HEWER]: {
    kind: UnitKind.HEWER,
    name: 'Hewer',
    description: 'Cuts raw stone blocks from the rock quarry.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.MASONRY,
    hireCost: 45,
    foodNeeded: 0.45,
    dailyResources: 1.75,
    resourceCreated: ResourceKind.STONE,
  },
  [UnitKind.STONEMASON]: {
    kind: UnitKind.STONEMASON,
    name: 'Stonemason',
    description: 'Refines rough stone into strong bricks.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.MASONRY,
    hireCost: 60,
    foodNeeded: 0.5,
    dailyResources: 1.5,
    resourceCreated: ResourceKind.BRICKS,
  },
  [UnitKind.MINER]: {
    kind: UnitKind.MINER,
    name: 'Miner',
    description: 'Excavates valuable metal ore from the mine.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.SMITHING,
    hireCost: 100,
    foodNeeded: 0.8,
    dailyResources: 1.25,
    resourceCreated: ResourceKind.METAL,
  },
  [UnitKind.BLACKSMITH]: {
    kind: UnitKind.BLACKSMITH,
    name: 'Blacksmith',
    description: 'Forges heavy metal ore into structural steel beams.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.SMITHING,
    hireCost: 135,
    foodNeeded: 0.85,
    dailyResources: 0.85,
    resourceCreated: ResourceKind.BEAMS,
  },
  [UnitKind.FARMER]: {
    kind: UnitKind.FARMER,
    name: 'Farmer',
    description: 'Plants and harvests fresh agricultural crops.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.FARMING,
    hireCost: 35,
    foodNeeded: 0.25,
    dailyResources: 2.5,
    resourceCreated: ResourceKind.CROPS,
  },
  [UnitKind.COOK]: {
    kind: UnitKind.COOK,
    name: 'Cook',
    description: 'Cooks raw crops into wholesome ready-to-eat meals.',
    zoneKind: ZoneKind.INDUSTRIAL,
    sectorKind: SectorKind.FARMING,
    hireCost: 50,
    foodNeeded: 0.0,
    dailyResources: 3.45,
    resourceCreated: ResourceKind.FOOD,
  },
  [UnitKind.LANDLORD]: {
    kind: UnitKind.LANDLORD,
    name: 'Landlord',
    description: 'Manages an Apartment building, opening 11 rooms for residents.',
    zoneKind: ZoneKind.RESIDENTIAL,
    hireCost: 105,
    foodNeeded: 0.95,
    dailyResources: 0,
  },
  [UnitKind.CHEF]: {
    kind: UnitKind.CHEF,
    name: 'Chef',
    description: 'Runs Restaurant dining service, generating Gold from residents and tourists.',
    zoneKind: ZoneKind.FINANCIAL,
    hireCost: 85,
    foodNeeded: 0.0,
    dailyResources: 0,
  },
};

export const CALCULATE_UPGRADE_COST = (
  sector: SectorKind,
  upgradeKind: UpgradeKind,
  level: number,
  hasBudgetEfficiency: boolean = false
): number => {
  const sectorMultiplier = SECTOR_CONFIGS[sector].upgradeCostMultiplier;
  let cost = 0;
  if (upgradeKind === UpgradeKind.HARVESTING_SPEED) {
    cost = Math.floor(60 * Math.pow(1.85, level - 1) * sectorMultiplier);
  } else if (upgradeKind === UpgradeKind.REFINING_SPEED) {
    cost = Math.floor(75 * Math.pow(1.85, level - 1) * sectorMultiplier);
  } else if (upgradeKind === UpgradeKind.STORAGE) {
    cost = Math.floor(50 * Math.pow(1.76, level - 1) * sectorMultiplier);
  }
  if (hasBudgetEfficiency) {
    return Math.round(cost * BUDGET_EFFICIENCY_COST_MULTIPLIER);
  }
  return cost;
};

export const CALCULATE_BUILDING_LAND_REQUIRED = (
  buildingKind: BuildingKind,
  hasVerticalUrbanization: boolean = false
): number => {
  const baseLand = BUILDING_DEFINITIONS[buildingKind].landRequired;
  if (hasVerticalUrbanization) {
    return Math.max(1, Math.round(baseLand * VERTICAL_URBANIZATION_LAND_MULTIPLIER));
  }
  return baseLand;
};

export const CALCULATE_WORKER_FOOD_NEEDED = (
  unitKind: UnitKind,
  hasNutrientOptimization: boolean = false
): number => {
  const baseFood = WORKER_DEFINITIONS[unitKind].foodNeeded;
  if (hasNutrientOptimization) {
    return baseFood * NUTRIENT_OPTIMIZATION_FOOD_MULTIPLIER;
  }
  return baseFood;
};

export const CALCULATE_HARVEST_SPEED = (
  sector: SectorKind,
  level: number
): number => {
  const config = SECTOR_CONFIGS[sector];
  return config.baseHarvestSpeed * Math.pow(config.harvestSpeedMultiplier, level);
};

export const CALCULATE_REFINING_SPEED = (
  sector: SectorKind,
  level: number
): number => {
  const config = SECTOR_CONFIGS[sector];
  return config.baseRefiningSpeed * Math.pow(config.refiningSpeedMultiplier, level);
};

export const CALCULATE_RAW_STORAGE = (
  sector: SectorKind,
  level: number
): number => {
  const config = SECTOR_CONFIGS[sector];
  return config.baseRawStorage * Math.pow(config.rawStorageMultiplier, level);
};

export const CALCULATE_REFINED_STORAGE = (
  sector: SectorKind,
  level: number
): number => {
  const config = SECTOR_CONFIGS[sector];
  return config.baseRefinedStorage * Math.pow(config.refinedStorageMultiplier, level);
};

export const CALCULATE_SECTOR_USED_LAND = (
  buildings: Record<BuildingKind, number>,
  sectorKind: SectorKind,
  hasVerticalUrbanization: boolean = false
): number => {
  let total = 0;
  const allBuildings = Object.values(BUILDING_DEFINITIONS);
  for (const def of allBuildings) {
    if (def.sectorKind === sectorKind) {
      total +=
        (buildings[def.kind] || 0) *
        CALCULATE_BUILDING_LAND_REQUIRED(def.kind, hasVerticalUrbanization);
    }
  }
  return total;
};

export const CALCULATE_ZONE_USED_LAND = (
  buildings: Record<BuildingKind, number>,
  zoneKind: ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL,
  hasVerticalUrbanization: boolean = false
): number => {
  let total = 0;
  const allBuildings = Object.values(BUILDING_DEFINITIONS);
  for (const def of allBuildings) {
    if (def.zoneKind === zoneKind) {
      total +=
        (buildings[def.kind] || 0) *
        CALCULATE_BUILDING_LAND_REQUIRED(def.kind, hasVerticalUrbanization);
    }
  }
  return total;
};

export const CALCULATE_WORKER_CAPACITY = (
  buildings: Record<BuildingKind, number>,
  unitKind: UnitKind
): number => {
  const allBuildings = Object.values(BUILDING_DEFINITIONS);
  const hostBuilding = allBuildings.find((b) => b.unitType === unitKind);
  if (!hostBuilding) {
    return 0;
  }
  return (buildings[hostBuilding.kind] || 0) * hostBuilding.unitLimit;
};

export const CALCULATE_RESIDENT_CAPACITY = (
  buildings: Record<BuildingKind, number>,
  workers: Record<UnitKind, number>
): number => {
  const houseRooms = (buildings[BuildingKind.HOUSE] || 0) * BUILDING_DEFINITIONS[BuildingKind.HOUSE].unitLimit;
  const apartmentRooms = (workers[UnitKind.LANDLORD] || 0) * APARTMENT_RESIDENT_LIMIT;
  return houseRooms + apartmentRooms;
};

export const CALCULATE_AMENITY_HAPPINESS_BOOST = (
  buildings: Record<BuildingKind, number>
): number => {
  const rawBoost =
    PARK_HAPPINESS_BOOST * (buildings[BuildingKind.PARK] || 0) +
    MARKET_HAPPINESS_BOOST * (buildings[BuildingKind.MARKET] || 0);
  return Math.min(MAX_AMENITY_HAPPINESS_BOOST, rawBoost);
};

export const CALCULATE_TAX_HAPPINESS_PENALTY = (taxRate: number): number => {
  const clamped = Math.max(MIN_TAX_RATE, Math.min(MAX_TAX_RATE, taxRate));
  const range = MAX_TAX_RATE - MIN_TAX_RATE;
  if (range <= 0) {
    return 0;
  }
  const normalized = (clamped - MIN_TAX_RATE) / range;
  return Math.pow(normalized, TAX_PENALTY_EXPONENT) * TAX_HAPPINESS_PERCENTAGE;
};

export const CALCULATE_HAPPINESS = (
  buildings: Record<BuildingKind, number>,
  residentHunger: number,
  taxRate: number,
  taxationUnlocked: boolean
): number => {
  let happiness = 100;
  happiness += CALCULATE_AMENITY_HAPPINESS_BOOST(buildings);
  happiness -= (residentHunger / 100) * HUNGER_HAPPINESS_PERCENTAGE;

  if (taxationUnlocked) {
    happiness -= CALCULATE_TAX_HAPPINESS_PENALTY(taxRate);
  }

  return Math.min(100, Math.max(0, happiness));
};

export const CALCULATE_ATTRACTIVENESS = (
  buildings: Record<BuildingKind, number>,
  residentCount: number,
  lastRestaurantGold: number,
  gold: number,
  monuments?: Partial<Record<MonumentKind, MonumentProgress>>
): number => {
  let attraction = 0;
  attraction += (buildings[BuildingKind.PARK] || 0) * PARK_ATTRACTION_BOOST;
  attraction += (buildings[BuildingKind.MARKET] || 0) * MARKET_ATTRACTION_BOOST;
  attraction += residentCount * 1.5;
  attraction += (lastRestaurantGold / 150) * 20;
  attraction += (gold / 10000) * 50;
  attraction += CALCULATE_MONUMENT_ATTRACTIVENESS(monuments);
  return attraction;
};

export const MONUMENT_ORDER: MonumentKind[] = [
  MonumentKind.WOODEN_PLAQUE,
  MonumentKind.STONE_PILE,
  MonumentKind.STONE_ARCH,
  MonumentKind.SCRAP_METAL_SCULPTURE,
  MonumentKind.BRONZE_STATUE,
  MonumentKind.GILDED_PYRAMID,
  MonumentKind.GRAND_CLOCKTOWER,
];

export const MONUMENT_DEFINITIONS: Record<MonumentKind, MonumentDefinition> = {
  [MonumentKind.WOODEN_PLAQUE]: {
    kind: MonumentKind.WOODEN_PLAQUE,
    name: 'Wooden Plaque',
    description: 'A carved timber dedication honoring the founders of the settlement.',
    attractivenessBoost: 2,
    cost: { wood: 60, gold: 150 },
    accentColor: '#B45309',
  },
  [MonumentKind.STONE_PILE]: {
    kind: MonumentKind.STONE_PILE,
    name: 'Stone Pile',
    description: 'A towering cairn of quarried stones marking the town square.',
    attractivenessBoost: 4,
    cost: { stone: 125, gold: 450 },
    accentColor: '#64748B',
  },
  [MonumentKind.STONE_ARCH]: {
    kind: MonumentKind.STONE_ARCH,
    name: 'Stone Arch',
    description: 'A carved stone and brick archway welcoming travelers into the city.',
    attractivenessBoost: 7,
    cost: { stone: 150, bricks: 75, gold: 750 },
    accentColor: '#94A3B8',
  },
  [MonumentKind.SCRAP_METAL_SCULPTURE]: {
    kind: MonumentKind.SCRAP_METAL_SCULPTURE,
    name: 'Scrap Metal Sculpture',
    description: 'An avant-garde industrial centerpiece welded from raw ore and scrap.',
    attractivenessBoost: 11,
    cost: { metal: 150, gold: 1125 },
    accentColor: '#38BDF8',
  },
  [MonumentKind.BRONZE_STATUE]: {
    kind: MonumentKind.BRONZE_STATUE,
    name: 'Bronze Statue',
    description: 'A cast-metal monument standing atop a carved masonry pedestal.',
    attractivenessBoost: 17,
    cost: { metal: 325, stone: 200, gold: 2700 },
    accentColor: '#D97706',
  },
  [MonumentKind.GILDED_PYRAMID]: {
    kind: MonumentKind.GILDED_PYRAMID,
    name: 'Gilded Pyramid',
    description: 'A grand architectural marvel of brick, stone, and steel beams.',
    attractivenessBoost: 26,
    cost: { bricks: 500, stone: 600, beams: 300, gold: 7500 },
    accentColor: '#F59E0B',
  },
  [MonumentKind.GRAND_CLOCKTOWER]: {
    kind: MonumentKind.GRAND_CLOCKTOWER,
    name: 'Grand Clocktower',
    description: 'A towering civic timepiece uniting every industrial craft—timber, masonry, steel, and gold.',
    attractivenessBoost: 40,
    cost: {
      wood: 800,
      planks: 650,
      stone: 750,
      bricks: 650,
      metal: 450,
      beams: 400,
      gold: 15000,
    },
    accentColor: '#C084FC',
  },
};

export const CALCULATE_MONUMENT_ATTRACTIVENESS = (
  monuments?: Partial<Record<MonumentKind, MonumentProgress>>
): number => {
  if (!monuments) {
    return 0;
  }
  let total = 0;
  for (const kind of MONUMENT_ORDER) {
    if (monuments[kind]?.built) {
      total += MONUMENT_DEFINITIONS[kind].attractivenessBoost;
    }
  }
  return total;
};

export const IS_MONUMENT_UNLOCKED = (
  monumentKind: MonumentKind,
  monuments?: Partial<Record<MonumentKind, MonumentProgress>>
): boolean => {
  const index = MONUMENT_ORDER.indexOf(monumentKind);
  if (index <= 0) {
    return true;
  }
  const previousKind = MONUMENT_ORDER[index - 1];
  return Boolean(monuments?.[previousKind]?.built);
};

export const IS_MONUMENT_READY_TO_UNVEIL = (
  monumentKind: MonumentKind,
  progress?: MonumentProgress
): boolean => {
  if (!progress || progress.built) {
    return false;
  }
  const cost = MONUMENT_DEFINITIONS[monumentKind].cost;
  const keys = Object.keys(cost) as MonumentCostKey[];
  for (const key of keys) {
    const required = cost[key] || 0;
    const contributed = progress.contributed[key] || 0;
    if (contributed < required) {
      return false;
    }
  }
  return true;
};

export const CALCULATE_TOURIST_COUNT = (attractiveness: number): number => {
  return Math.round(attractiveness / 4);
};

export const CALCULATE_DAILY_INTEREST = (gold: number, bankCount: number): number => {
  if (bankCount <= 0 || gold <= 0) {
    return 0;
  }
  return Math.min(BANK_INTEREST_CAP_PER_BANK, gold * BANK_INTEREST_RATE) * bankCount;
};

export const CALCULATE_MARKET_MULTIPLIER = (marketCount: number): number => {
  return 1 + Math.max(0, marketCount) * MARKET_SELL_BOOST_PER_BUILDING;
};

export const CALCULATE_RESTAURANT_INCOME = (
  chefCount: number,
  residentCount: number,
  touristCount: number
): number => {
  if (chefCount <= 0) {
    return 0;
  }
  // Scales by hired Chefs (2 Chefs = 1 fully staffed Restaurant matching C# rate)
  return chefCount * 0.5 * (residentCount + touristCount / 10);
};

export const CALCULATE_HOTEL_INCOME = (
  hotelCount: number,
  touristCount: number
): number => {
  if (hotelCount <= 0 || touristCount <= 0) {
    return 0;
  }
  const effectiveTourists = Math.min(touristCount, hotelCount * HOTEL_MAX_VISITORS);
  return hotelCount * effectiveTourists;
};

export const CALCULATE_RESIDENT_DELTA = (
  happiness: number,
  currentResidents: number,
  totalRooms: number
): number => {
  let delta = 0;

  if (happiness <= 12) {
    delta = -5;
  } else if (happiness <= 20) {
    delta = -3;
  } else if (happiness <= 40) {
    delta = -2;
  } else if (happiness <= 70) {
    delta = -1;
  } else if (happiness > 95) {
    delta = 3;
  } else if (happiness > 85) {
    delta = 2;
  } else if (happiness > 75) {
    delta = 1;
  }

  const maxAdd = totalRooms - currentResidents;
  const clamped = Math.min(maxAdd, delta);
  if (currentResidents + clamped < 0) {
    return -currentResidents;
  }
  return clamped;
};

export const FORMAT_COMPACT_DECIMAL = (value: number): string => {
  return Number(value.toFixed(1)).toString();
};

export interface RefiningProjection {
  isIdle: boolean;
  rawNeeded: number;
  rawConsumed: number;
  efficiency: number;
  efficiencyPercent: number;
  potentialRefined: number;
  refinedProduced: number;
}

export const CALCULATE_REFINING_OUTPUT = (
  sector: SectorKind,
  refiningLevel: number,
  refinerCount: number,
  availableRaw: number
): RefiningProjection => {
  if (refinerCount <= 0) {
    return {
      isIdle: true,
      rawNeeded: 0,
      rawConsumed: 0,
      efficiency: 0,
      efficiencyPercent: 0,
      potentialRefined: 0,
      refinedProduced: 0,
    };
  }

  const config = SECTOR_CONFIGS[sector];
  const workerDef = WORKER_DEFINITIONS[config.refinerWorker];
  const refineSpeed = CALCULATE_REFINING_SPEED(sector, refiningLevel);

  const rawNeeded = refinerCount * config.rawInputPerRefiner;
  const rawConsumed = Math.min(Math.max(0, availableRaw), rawNeeded);
  const efficiency = rawNeeded > 0 ? rawConsumed / rawNeeded : 0;
  const efficiencyPercent = efficiency * 100;
  const potentialRefined = refinerCount * workerDef.dailyResources * refineSpeed;
  const refinedProduced = potentialRefined * efficiency;

  return {
    isIdle: false,
    rawNeeded,
    rawConsumed,
    efficiency,
    efficiencyPercent,
    potentialRefined,
    refinedProduced,
  };
};
