import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  GameState,
  ZoneKind,
  SectorKind,
  BuildingKind,
  UnitKind,
  ResourceKind,
  UpgradeKind,
  DayResult,
  LifetimeStats,
  ResidentialState,
  MonumentKind,
  MonumentCostKey,
  MonumentProgress,
  ProjectKind,
  ProjectProgress,
  NotificationUrgency,
  AlertActionTarget,
  GameAlert,
} from '../types/game';
import {
  SECTOR_CONFIGS,
  ZONE_CONFIGS,
  BUILDING_DEFINITIONS,
  WORKER_DEFINITIONS,
  RESOURCE_PRICES,
  CALCULATE_UPGRADE_COST,
  CALCULATE_BUILDING_LAND_REQUIRED,
  CALCULATE_WORKER_FOOD_NEEDED,
  CALCULATE_HARVEST_SPEED,
  CALCULATE_RAW_STORAGE,
  CALCULATE_REFINED_STORAGE,
  CALCULATE_REFINING_OUTPUT,
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_ZONE_USED_LAND,
  CALCULATE_WORKER_CAPACITY,
  CALCULATE_RESIDENT_CAPACITY,
  CALCULATE_HAPPINESS,
  CALCULATE_ATTRACTIVENESS,
  CALCULATE_TOURIST_COUNT,
  CALCULATE_DAILY_INTEREST,
  CALCULATE_MARKET_MULTIPLIER,
  CALCULATE_RESTAURANT_INCOME,
  CALCULATE_HOTEL_INCOME,
  CALCULATE_RESIDENT_DELTA,
  MONUMENT_ORDER,
  MONUMENT_DEFINITIONS,
  IS_MONUMENT_UNLOCKED,
  IS_MONUMENT_READY_TO_UNVEIL,
  PROJECT_ORDER,
  PROJECT_DEFINITIONS,
  HAS_RESEARCHED_PROJECT,
  CAN_START_PROJECT,
  AUTOMATED_DISTRIBUTION_SELL_RATIO,
  BUDGET_EFFICIENCY_GOLD_PREREQ,
  MAX_STORED_ALERTS,
  ALERT_TOAST_COOLDOWN_DAYS,
  LOW_FOOD_RUNWAY_ALERT_DAYS,
  MAX_HARVEST_LEVEL,
  MAX_REFINING_LEVEL,
  MAX_STORAGE_LEVEL,
  MAX_RATIONS,
  RATION_PRICE,
  STARTING_RATION_AMOUNT,
  STARTING_GOLD_AMOUNT,
  MIN_TAX_RATE,
  MAX_TAX_RATE,
  TAX_COLLECTION_INTERVAL_DAYS,
  RESIDENT_NEEDED_FOOD,
} from '../constants/game';

interface GameActions {
  selectedSector: SectorKind;
  setSelectedSector: (sector: SectorKind) => void;
  showResourceLabels: boolean;
  toggleResourceLabels: () => void;
  activeToastAlertId: string | null;
  isAlertsModalOpen: boolean;
  openAlertsModal: () => void;
  closeAlertsModal: () => void;
  dismissToast: () => void;
  markAllAlertsRead: () => void;
  dismissAlert: (id: string) => void;
  clearAllAlerts: () => void;
  setTimeSpeed: (speed: number) => void;
  togglePause: () => void;
  cycleTimeSpeed: () => void;
  nextDayTick: () => DayResult;
  buildBuilding: (buildingKind: BuildingKind) => { success: boolean; reason?: string };
  hireWorker: (unitKind: UnitKind) => { success: boolean; reason?: string };
  fireWorker: (unitKind: UnitKind) => { success: boolean; reason?: string };
  allocateLand: (sectorKind: SectorKind, plots: number) => { success: boolean; reason?: string };
  allocateZoneLand: (
    zoneKind: ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL,
    plots: number
  ) => { success: boolean; reason?: string };
  setTaxRate: (rate: number) => void;
  upgradeSector: (sectorKind: SectorKind, upgradeKind: UpgradeKind) => { success: boolean; reason?: string };
  sellResource: (resourceKind: ResourceKind, amount: number) => { success: boolean; reason?: string };
  buyRations: (amount: number) => { success: boolean; reason?: string };
  contributeToMonument: (
    monumentKind: MonumentKind,
    resourceKey: MonumentCostKey,
    amount: number
  ) => { success: boolean; contributed?: number; reason?: string };
  unveilMonument: (monumentKind: MonumentKind) => { success: boolean; reason?: string };
  startProject: (projectKind: ProjectKind) => { success: boolean; reason?: string };
  resetGame: () => void;
  getSectorUsedLand: (sectorKind: SectorKind) => number;
  getWorkerCapacity: (unitKind: UnitKind) => number;
}

export type GameStore = GameState & GameActions;

const CREATE_INITIAL_LIFETIME_STATS = (): LifetimeStats => ({
  totalGoldEarned: 0,
  totalRawProduced: 0,
  totalRefinedProduced: 0,
  totalBuildingsConstructed: 0,
  totalWorkersHired: 0,
  totalWorkerDeaths: 0,
  peakWorkforce: 1,
  peakGold: STARTING_GOLD_AMOUNT,
  peakResidents: 0,
  totalInterestEarned: 0,
  totalTaxesCollected: 0,
});

const CREATE_INITIAL_RESIDENTIAL_STATE = (): ResidentialState => ({
  residentCount: 0,
  residentHunger: 0,
  taxRate: MIN_TAX_RATE,
  taxationUnlocked: false,
});

const CREATE_INITIAL_MONUMENTS_STATE = (): Record<MonumentKind, MonumentProgress> => ({
  [MonumentKind.WOODEN_PLAQUE]: { built: false, contributed: {} },
  [MonumentKind.STONE_PILE]: { built: false, contributed: {} },
  [MonumentKind.STONE_ARCH]: { built: false, contributed: {} },
  [MonumentKind.SCRAP_METAL_SCULPTURE]: { built: false, contributed: {} },
  [MonumentKind.BRONZE_STATUE]: { built: false, contributed: {} },
  [MonumentKind.GILDED_PYRAMID]: { built: false, contributed: {} },
  [MonumentKind.GRAND_CLOCKTOWER]: { built: false, contributed: {} },
});

const CREATE_INITIAL_PROJECTS_STATE = (): Record<ProjectKind, ProjectProgress> => ({
  [ProjectKind.TAXATION]: { started: false, completed: false, dayStarted: null },
  [ProjectKind.AUTOMATED_DISTRIBUTION]: { started: false, completed: false, dayStarted: null },
  [ProjectKind.FOOD_PRESERVATION]: { started: false, completed: false, dayStarted: null },
  [ProjectKind.BUDGET_EFFICIENCY]: { started: false, completed: false, dayStarted: null },
  [ProjectKind.VERTICAL_URBANIZATION]: { started: false, completed: false, dayStarted: null },
  [ProjectKind.NUTRIENT_OPTIMIZATION]: { started: false, completed: false, dayStarted: null },
});

const URGENCY_RANK: Record<NotificationUrgency, number> = {
  [NotificationUrgency.LOW]: 0,
  [NotificationUrgency.NORMAL]: 1,
  [NotificationUrgency.URGENT]: 2,
  [NotificationUrgency.SEVERE]: 3,
};

interface AlertDraft {
  title: string;
  message: string;
  urgency: NotificationUrgency;
  tag: string;
  actionTarget?: AlertActionTarget;
}

const APPLY_ALERTS = (
  existingAlerts: GameAlert[],
  drafts: AlertDraft[],
  day: number,
  currentTimeSpeed: number
): {
  alerts: GameAlert[];
  toastAlertId: string | null;
  nextTimeSpeed: number;
} => {
  let updatedAlerts = [...existingAlerts];
  let toastAlertId: string | null = null;
  let toastRank = -1;
  let shouldSlowTime = false;

  for (const draft of drafts) {
    const existingIdx = updatedAlerts.findIndex((a) => a.tag === draft.tag);
    if (existingIdx >= 0) {
      const existing = updatedAlerts[existingIdx];
      const escalated = URGENCY_RANK[draft.urgency] > URGENCY_RANK[existing.urgency];
      const daysSinceLastToast = day - (existing.lastToastDay ?? existing.day);
      const cooldownElapsed = daysSinceLastToast >= ALERT_TOAST_COOLDOWN_DAYS;

      if (escalated || cooldownElapsed) {
        const refreshed: GameAlert = {
          ...existing,
          title: draft.title,
          message: draft.message,
          urgency: draft.urgency,
          day,
          read: false,
          actionTarget: draft.actionTarget,
          lastToastDay: day,
        };
        updatedAlerts.splice(existingIdx, 1);
        updatedAlerts = [refreshed, ...updatedAlerts];

        if (URGENCY_RANK[draft.urgency] >= toastRank) {
          toastRank = URGENCY_RANK[draft.urgency];
          toastAlertId = refreshed.id;
        }
        if (
          draft.urgency === NotificationUrgency.URGENT ||
          draft.urgency === NotificationUrgency.SEVERE
        ) {
          shouldSlowTime = true;
        }
      } else {
        updatedAlerts[existingIdx] = {
          ...existing,
          title: draft.title,
          message: draft.message,
          day,
          actionTarget: draft.actionTarget,
        };
      }
    } else {
      const created: GameAlert = {
        id: `${draft.tag}_${day}_${Math.random().toString(36).slice(2, 7)}`,
        title: draft.title,
        message: draft.message,
        urgency: draft.urgency,
        day,
        tag: draft.tag,
        read: false,
        actionTarget: draft.actionTarget,
        lastToastDay: day,
      };
      updatedAlerts = [created, ...updatedAlerts];

      if (URGENCY_RANK[draft.urgency] >= toastRank) {
        toastRank = URGENCY_RANK[draft.urgency];
        toastAlertId = created.id;
      }
      if (
        draft.urgency === NotificationUrgency.URGENT ||
        draft.urgency === NotificationUrgency.SEVERE
      ) {
        shouldSlowTime = true;
      }
    }
  }

  updatedAlerts = updatedAlerts.slice(0, MAX_STORED_ALERTS);
  const nextTimeSpeed = shouldSlowTime && currentTimeSpeed > 1 ? 1 : currentTimeSpeed;

  return {
    alerts: updatedAlerts,
    toastAlertId,
    nextTimeSpeed,
  };
};

const CREATE_INITIAL_GAME_STATE = (): GameState => ({
  day: 1,
  timeSpeed: 1,
  resources: {
    gold: STARTING_GOLD_AMOUNT,
    rations: STARTING_RATION_AMOUNT,
    wood: 0,
    planks: 0,
    stone: 0,
    bricks: 0,
    metal: 0,
    beams: 0,
    crops: 0,
    food: 0,
  },
  sectors: {
    [SectorKind.LOGGING]: {
      kind: SectorKind.LOGGING,
      landAllocated: SECTOR_CONFIGS[SectorKind.LOGGING].initialLandAllocated,
      harvestingLevel: 1,
      refiningLevel: 1,
      storageLevel: 1,
    },
    [SectorKind.MASONRY]: {
      kind: SectorKind.MASONRY,
      landAllocated: SECTOR_CONFIGS[SectorKind.MASONRY].initialLandAllocated,
      harvestingLevel: 1,
      refiningLevel: 1,
      storageLevel: 1,
    },
    [SectorKind.SMITHING]: {
      kind: SectorKind.SMITHING,
      landAllocated: SECTOR_CONFIGS[SectorKind.SMITHING].initialLandAllocated,
      harvestingLevel: 1,
      refiningLevel: 1,
      storageLevel: 1,
    },
    [SectorKind.FARMING]: {
      kind: SectorKind.FARMING,
      landAllocated: SECTOR_CONFIGS[SectorKind.FARMING].initialLandAllocated,
      harvestingLevel: 1,
      refiningLevel: 1,
      storageLevel: 1,
    },
  },
  zones: {
    [ZoneKind.RESIDENTIAL]: {
      kind: ZoneKind.RESIDENTIAL,
      landAllocated: ZONE_CONFIGS[ZoneKind.RESIDENTIAL].initialLandAllocated,
    },
    [ZoneKind.FINANCIAL]: {
      kind: ZoneKind.FINANCIAL,
      landAllocated: ZONE_CONFIGS[ZoneKind.FINANCIAL].initialLandAllocated,
    },
  },
  residential: CREATE_INITIAL_RESIDENTIAL_STATE(),
  buildings: {
    [BuildingKind.HUT]: 1,
    [BuildingKind.SAWMILL]: 0,
    [BuildingKind.QUARRY]: 0,
    [BuildingKind.WORKSHOP]: 0,
    [BuildingKind.MINE]: 0,
    [BuildingKind.FORGE]: 0,
    [BuildingKind.FARM]: 0,
    [BuildingKind.KITCHEN]: 0,
    [BuildingKind.HOUSE]: 0,
    [BuildingKind.APARTMENT]: 0,
    [BuildingKind.PARK]: 0,
    [BuildingKind.HOTEL]: 0,
    [BuildingKind.BANK]: 0,
    [BuildingKind.MARKET]: 0,
    [BuildingKind.RESTAURANT]: 0,
  },
  workers: {
    [UnitKind.LUMBERJACK]: 1,
    [UnitKind.CARPENTER]: 0,
    [UnitKind.HEWER]: 0,
    [UnitKind.STONEMASON]: 0,
    [UnitKind.MINER]: 0,
    [UnitKind.BLACKSMITH]: 0,
    [UnitKind.FARMER]: 0,
    [UnitKind.COOK]: 0,
    [UnitKind.LANDLORD]: 0,
    [UnitKind.CHEF]: 0,
  },
  workerHunger: {
    [UnitKind.LUMBERJACK]: 0,
    [UnitKind.CARPENTER]: 0,
    [UnitKind.HEWER]: 0,
    [UnitKind.STONEMASON]: 0,
    [UnitKind.MINER]: 0,
    [UnitKind.BLACKSMITH]: 0,
    [UnitKind.FARMER]: 0,
    [UnitKind.COOK]: 0,
    [UnitKind.LANDLORD]: 0,
    [UnitKind.CHEF]: 0,
  },
  monuments: CREATE_INITIAL_MONUMENTS_STATE(),
  projects: CREATE_INITIAL_PROJECTS_STATE(),
  alerts: [],
  unlockedProjectAlerts: {},
  dayHistory: [],
  lifetimeStats: CREATE_INITIAL_LIFETIME_STATS(),
});

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...CREATE_INITIAL_GAME_STATE(),
      selectedSector: SectorKind.LOGGING,
      showResourceLabels: true,
      activeToastAlertId: null,
      isAlertsModalOpen: false,

      setSelectedSector: (sector: SectorKind) => {
        set({ selectedSector: sector });
      },

      toggleResourceLabels: () => {
        set((state) => ({ showResourceLabels: !state.showResourceLabels }));
      },

      openAlertsModal: () => {
        set((state) => ({
          isAlertsModalOpen: true,
          activeToastAlertId: null,
          alerts: (state.alerts ?? []).map((a) => (a.read ? a : { ...a, read: true })),
        }));
      },

      closeAlertsModal: () => {
        set({ isAlertsModalOpen: false });
      },

      dismissToast: () => {
        set({ activeToastAlertId: null });
      },

      markAllAlertsRead: () => {
        set((state) => ({
          alerts: (state.alerts ?? []).map((a) => (a.read ? a : { ...a, read: true })),
        }));
      },

      dismissAlert: (id: string) => {
        set((state) => ({
          alerts: (state.alerts ?? []).filter((a) => a.id !== id),
          activeToastAlertId: state.activeToastAlertId === id ? null : state.activeToastAlertId,
        }));
      },

      clearAllAlerts: () => {
        set({
          alerts: [],
          activeToastAlertId: null,
        });
      },

      setTimeSpeed: (speed: number) => {
        set({ timeSpeed: speed });
      },

      togglePause: () => {
        const current = get().timeSpeed;
        if (current === 0) {
          set({ timeSpeed: 1 });
        } else {
          set({ timeSpeed: 0 });
        }
      },

      cycleTimeSpeed: () => {
        const current = get().timeSpeed;
        if (current === 0) {
          set({ timeSpeed: 1 });
        } else if (current === 1) {
          set({ timeSpeed: 2 });
        } else if (current === 2) {
          set({ timeSpeed: 3 });
        } else {
          set({ timeSpeed: 1 });
        }
      },

      getSectorUsedLand: (sectorKind: SectorKind): number => {
        const state = get();
        const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
          state.projects,
          ProjectKind.VERTICAL_URBANIZATION
        );
        return CALCULATE_SECTOR_USED_LAND(state.buildings, sectorKind, hasVerticalUrbanization);
      },

      getWorkerCapacity: (unitKind: UnitKind): number => {
        return CALCULATE_WORKER_CAPACITY(get().buildings, unitKind);
      },

      nextDayTick: (): DayResult => {
        const state = get();
        const newResources = { ...state.resources };
        const newWorkers = { ...state.workers };
        const newWorkerHunger = { ...state.workerHunger };
        const prevResidential = state.residential ?? CREATE_INITIAL_RESIDENTIAL_STATE();
        const currentProjects = state.projects ?? CREATE_INITIAL_PROJECTS_STATE();

        const hasAutoDist = HAS_RESEARCHED_PROJECT(
          currentProjects,
          ProjectKind.AUTOMATED_DISTRIBUTION
        );
        const hasFoodPreservation = HAS_RESEARCHED_PROJECT(
          currentProjects,
          ProjectKind.FOOD_PRESERVATION
        );
        const hasNutrientOpt = HAS_RESEARCHED_PROJECT(
          currentProjects,
          ProjectKind.NUTRIENT_OPTIMIZATION
        );
        const marketMultiplier = CALCULATE_MARKET_MULTIPLIER(
          state.buildings[BuildingKind.MARKET] || 0
        );

        // 1. Calculate Harvesting (Raw resources, unclamped until after refining consumption)
        const loggingHarvestSpeed = CALCULATE_HARVEST_SPEED(SectorKind.LOGGING, state.sectors[SectorKind.LOGGING].harvestingLevel);
        const woodGained = (newWorkers[UnitKind.LUMBERJACK] || 0) * WORKER_DEFINITIONS[UnitKind.LUMBERJACK].dailyResources * loggingHarvestSpeed;
        const woodStorage = CALCULATE_RAW_STORAGE(SectorKind.LOGGING, state.sectors[SectorKind.LOGGING].storageLevel);
        const woodAfterHarvest = Math.max(0, newResources.wood + woodGained);

        const masonryHarvestSpeed = CALCULATE_HARVEST_SPEED(SectorKind.MASONRY, state.sectors[SectorKind.MASONRY].harvestingLevel);
        const stoneGained = (newWorkers[UnitKind.HEWER] || 0) * WORKER_DEFINITIONS[UnitKind.HEWER].dailyResources * masonryHarvestSpeed;
        const stoneStorage = CALCULATE_RAW_STORAGE(SectorKind.MASONRY, state.sectors[SectorKind.MASONRY].storageLevel);
        const stoneAfterHarvest = Math.max(0, newResources.stone + stoneGained);

        const smithingHarvestSpeed = CALCULATE_HARVEST_SPEED(SectorKind.SMITHING, state.sectors[SectorKind.SMITHING].harvestingLevel);
        const metalGained = (newWorkers[UnitKind.MINER] || 0) * WORKER_DEFINITIONS[UnitKind.MINER].dailyResources * smithingHarvestSpeed;
        const metalStorage = CALCULATE_RAW_STORAGE(SectorKind.SMITHING, state.sectors[SectorKind.SMITHING].storageLevel);
        const metalAfterHarvest = Math.max(0, newResources.metal + metalGained);

        const farmingHarvestSpeed = CALCULATE_HARVEST_SPEED(SectorKind.FARMING, state.sectors[SectorKind.FARMING].harvestingLevel);
        const cropsGained = (newWorkers[UnitKind.FARMER] || 0) * WORKER_DEFINITIONS[UnitKind.FARMER].dailyResources * farmingHarvestSpeed;
        const cropsStorage = CALCULATE_RAW_STORAGE(SectorKind.FARMING, state.sectors[SectorKind.FARMING].storageLevel);
        const cropsAfterHarvest = Math.max(0, newResources.crops + cropsGained);

        // 2. Calculate Refining (consume from post-harvest raw pool; auto-sell excess if Automated Distribution researched)
        let autoSellEarnings = 0;
        const applyStorageAndAutoSell = (
          amount: number,
          storageCap: number,
          resourceKind: ResourceKind
        ): number => {
          if (hasAutoDist && amount > storageCap) {
            const excess = amount - storageCap;
            autoSellEarnings +=
              excess *
              (RESOURCE_PRICES[resourceKind] || 1) *
              AUTOMATED_DISTRIBUTION_SELL_RATIO *
              marketMultiplier;
          }
          return Math.min(storageCap, Math.max(0, amount));
        };

        const planksStorage = CALCULATE_REFINED_STORAGE(SectorKind.LOGGING, state.sectors[SectorKind.LOGGING].storageLevel);
        const loggingFull = !hasAutoDist && newResources.planks >= planksStorage;
        const loggingRefine = loggingFull
          ? CALCULATE_REFINING_OUTPUT(SectorKind.LOGGING, state.sectors[SectorKind.LOGGING].refiningLevel, 0, woodAfterHarvest)
          : CALCULATE_REFINING_OUTPUT(
              SectorKind.LOGGING,
              state.sectors[SectorKind.LOGGING].refiningLevel,
              newWorkers[UnitKind.CARPENTER] || 0,
              woodAfterHarvest
            );
        const planksGained = loggingRefine.refinedProduced;
        if (!loggingFull && loggingRefine.rawConsumed > 0 && planksGained > 0) {
          newResources.wood = applyStorageAndAutoSell(
            woodAfterHarvest - loggingRefine.rawConsumed,
            woodStorage,
            ResourceKind.WOOD
          );
          newResources.planks = applyStorageAndAutoSell(
            newResources.planks + planksGained,
            planksStorage,
            ResourceKind.PLANKS
          );
        } else {
          newResources.wood = applyStorageAndAutoSell(
            woodAfterHarvest,
            woodStorage,
            ResourceKind.WOOD
          );
        }

        const bricksStorage = CALCULATE_REFINED_STORAGE(SectorKind.MASONRY, state.sectors[SectorKind.MASONRY].storageLevel);
        const masonryFull = !hasAutoDist && newResources.bricks >= bricksStorage;
        const masonryRefine = masonryFull
          ? CALCULATE_REFINING_OUTPUT(SectorKind.MASONRY, state.sectors[SectorKind.MASONRY].refiningLevel, 0, stoneAfterHarvest)
          : CALCULATE_REFINING_OUTPUT(
              SectorKind.MASONRY,
              state.sectors[SectorKind.MASONRY].refiningLevel,
              newWorkers[UnitKind.STONEMASON] || 0,
              stoneAfterHarvest
            );
        const bricksGained = masonryRefine.refinedProduced;
        if (!masonryFull && masonryRefine.rawConsumed > 0 && bricksGained > 0) {
          newResources.stone = applyStorageAndAutoSell(
            stoneAfterHarvest - masonryRefine.rawConsumed,
            stoneStorage,
            ResourceKind.STONE
          );
          newResources.bricks = applyStorageAndAutoSell(
            newResources.bricks + bricksGained,
            bricksStorage,
            ResourceKind.BRICKS
          );
        } else {
          newResources.stone = applyStorageAndAutoSell(
            stoneAfterHarvest,
            stoneStorage,
            ResourceKind.STONE
          );
        }

        const beamsStorage = CALCULATE_REFINED_STORAGE(SectorKind.SMITHING, state.sectors[SectorKind.SMITHING].storageLevel);
        const smithingFull = !hasAutoDist && newResources.beams >= beamsStorage;
        const smithingRefine = smithingFull
          ? CALCULATE_REFINING_OUTPUT(SectorKind.SMITHING, state.sectors[SectorKind.SMITHING].refiningLevel, 0, metalAfterHarvest)
          : CALCULATE_REFINING_OUTPUT(
              SectorKind.SMITHING,
              state.sectors[SectorKind.SMITHING].refiningLevel,
              newWorkers[UnitKind.BLACKSMITH] || 0,
              metalAfterHarvest
            );
        const beamsGained = smithingRefine.refinedProduced;
        if (!smithingFull && smithingRefine.rawConsumed > 0 && beamsGained > 0) {
          newResources.metal = applyStorageAndAutoSell(
            metalAfterHarvest - smithingRefine.rawConsumed,
            metalStorage,
            ResourceKind.METAL
          );
          newResources.beams = applyStorageAndAutoSell(
            newResources.beams + beamsGained,
            beamsStorage,
            ResourceKind.BEAMS
          );
        } else {
          newResources.metal = applyStorageAndAutoSell(
            metalAfterHarvest,
            metalStorage,
            ResourceKind.METAL
          );
        }

        const foodStorage = CALCULATE_REFINED_STORAGE(SectorKind.FARMING, state.sectors[SectorKind.FARMING].storageLevel);
        const totalDailyFoodDemand =
          (Object.keys(WORKER_DEFINITIONS) as UnitKind[]).reduce(
            (acc, kind) =>
              acc + (newWorkers[kind] || 0) * CALCULATE_WORKER_FOOD_NEEDED(kind, hasNutrientOpt),
            0
          ) +
          prevResidential.residentCount * RESIDENT_NEEDED_FOOD;
        const canConvertExcessFood = hasFoodPreservation && newResources.rations < MAX_RATIONS;
        const farmingFull =
          newResources.food >= foodStorage && totalDailyFoodDemand <= 0 && !canConvertExcessFood;
        const farmingRefine = farmingFull
          ? CALCULATE_REFINING_OUTPUT(SectorKind.FARMING, state.sectors[SectorKind.FARMING].refiningLevel, 0, cropsAfterHarvest)
          : CALCULATE_REFINING_OUTPUT(
              SectorKind.FARMING,
              state.sectors[SectorKind.FARMING].refiningLevel,
              newWorkers[UnitKind.COOK] || 0,
              cropsAfterHarvest
            );
        const foodGained = farmingRefine.refinedProduced;
        if (!farmingFull && farmingRefine.rawConsumed > 0 && foodGained > 0) {
          newResources.crops = applyStorageAndAutoSell(
            cropsAfterHarvest - farmingRefine.rawConsumed,
            cropsStorage,
            ResourceKind.CROPS
          );
          newResources.food = Math.max(0, newResources.food + foodGained);
        } else {
          newResources.crops = applyStorageAndAutoSell(
            cropsAfterHarvest,
            cropsStorage,
            ResourceKind.CROPS
          );
        }

        // 3. Financial & Tourism Passive Gold Income
        const lastRestaurantGold = state.dayHistory[0]?.restaurantEarnings ?? 0;
        const attractiveness = CALCULATE_ATTRACTIVENESS(
          state.buildings,
          prevResidential.residentCount,
          lastRestaurantGold,
          newResources.gold,
          state.monuments
        );
        const touristCount = CALCULATE_TOURIST_COUNT(attractiveness);

        const interestReceived = CALCULATE_DAILY_INTEREST(
          newResources.gold,
          state.buildings[BuildingKind.BANK] || 0
        );
        const tourismEarnings = CALCULATE_HOTEL_INCOME(
          state.buildings[BuildingKind.HOTEL] || 0,
          touristCount
        );
        const restaurantEarnings = CALCULATE_RESTAURANT_INCOME(
          newWorkers[UnitKind.CHEF] || 0,
          prevResidential.residentCount,
          touristCount
        );
        const effectiveTaxRate = Math.max(
          MIN_TAX_RATE,
          Math.min(MAX_TAX_RATE, prevResidential.taxRate)
        );
        const isTaxDay = state.day % TAX_COLLECTION_INTERVAL_DAYS === 0;
        const isTaxationUnlocked =
          prevResidential.taxationUnlocked ||
          HAS_RESEARCHED_PROJECT(currentProjects, ProjectKind.TAXATION);
        const taxCollected =
          isTaxationUnlocked && isTaxDay
            ? effectiveTaxRate * prevResidential.residentCount
            : 0;

        const passiveGoldEarned =
          interestReceived +
          tourismEarnings +
          restaurantEarnings +
          taxCollected +
          autoSellEarnings;
        newResources.gold += passiveGoldEarned;

        // 4. Worker Feeding & Starvation
        let foodConsumed = 0;
        let starvingWorkersCount = 0;
        let deadWorkersCount = 0;

        const workerTypes = Object.keys(WORKER_DEFINITIONS) as UnitKind[];
        for (const workerKind of workerTypes) {
          const count = newWorkers[workerKind] || 0;
          if (count > 0) {
            const neededPerWorker = CALCULATE_WORKER_FOOD_NEEDED(workerKind, hasNutrientOpt);
            let anyHungryInRole = false;

            for (let i = 0; i < count; i++) {
              if (neededPerWorker === 0) {
                continue;
              }

              if (newResources.food >= neededPerWorker) {
                newResources.food -= neededPerWorker;
                foodConsumed += neededPerWorker;
              } else if (newResources.rations >= neededPerWorker) {
                newResources.rations -= neededPerWorker;
                foodConsumed += neededPerWorker;
              } else {
                anyHungryInRole = true;
                starvingWorkersCount += 1;
                newWorkerHunger[workerKind] = (newWorkerHunger[workerKind] || 0) + 1;
                if (newWorkerHunger[workerKind] >= 3) {
                  newWorkers[workerKind] = Math.max(0, newWorkers[workerKind] - 1);
                  newWorkerHunger[workerKind] = 0;
                  deadWorkersCount += 1;
                }
              }
            }

            if (!anyHungryInRole) {
              newWorkerHunger[workerKind] = 0;
            }
          } else {
            newWorkerHunger[workerKind] = 0;
          }
        }

        // 5. Resident Feeding & Hunger
        let newResidentHunger = 0;
        if (prevResidential.residentCount > 0) {
          const residentFoodNeeded = prevResidential.residentCount * RESIDENT_NEEDED_FOOD;
          if (newResources.food >= residentFoodNeeded) {
            newResources.food -= residentFoodNeeded;
            foodConsumed += residentFoodNeeded;
            newResidentHunger = 0;
          } else if (newResources.food + newResources.rations >= residentFoodNeeded) {
            const fromFood = newResources.food;
            const fromRations = residentFoodNeeded - fromFood;
            newResources.food = 0;
            newResources.rations = Math.max(0, newResources.rations - fromRations);
            foodConsumed += residentFoodNeeded;
            newResidentHunger = 0;
          } else {
            const totalAvailable = newResources.food + newResources.rations;
            newResidentHunger = Math.max(
              0,
              Math.min(100, 100 * (1 - totalAvailable / residentFoodNeeded))
            );
            foodConsumed += totalAvailable;
            newResources.food = 0;
            newResources.rations = 0;
          }
        }

        // Enforce food storage cap after worker & resident consumption (Food Preservation converts excess to rations)
        if (hasFoodPreservation && newResources.food > foodStorage) {
          const excessFood = newResources.food - foodStorage;
          newResources.rations = Math.min(MAX_RATIONS, newResources.rations + excessFood);
        }
        newResources.food = Math.min(foodStorage, Math.max(0, newResources.food));

        // 6. Advance Research Projects & Collect Alerts
        const nextDay = state.day + 1;
        const updatedProjects: Record<ProjectKind, ProjectProgress> = { ...currentProjects };
        const updatedUnlockedAlerts: Partial<Record<ProjectKind, boolean>> = {
          ...(state.unlockedProjectAlerts ?? {}),
        };
        let updatedTaxationUnlocked = isTaxationUnlocked;
        const alertDrafts: AlertDraft[] = [];

        for (const projectKind of PROJECT_ORDER) {
          const prog = updatedProjects[projectKind];
          if (prog && prog.started && !prog.completed && prog.dayStarted !== null) {
            const elapsed = nextDay - prog.dayStarted;
            if (elapsed >= PROJECT_DEFINITIONS[projectKind].timeNeeded) {
              updatedProjects[projectKind] = {
                ...prog,
                completed: true,
              };
              if (projectKind === ProjectKind.TAXATION) {
                updatedTaxationUnlocked = true;
              }
              const def = PROJECT_DEFINITIONS[projectKind];
              alertDrafts.push({
                title: 'Research Complete',
                message: `${def.name} finished! ${def.effectLabel} is now active.`,
                urgency: NotificationUrgency.NORMAL,
                tag: `project_completed_${projectKind}`,
                actionTarget: 'research',
              });
            }
          }
        }

        // Budget Efficiency unlocked when treasury reaches 1,000G
        if (
          newResources.gold >= BUDGET_EFFICIENCY_GOLD_PREREQ &&
          !updatedUnlockedAlerts[ProjectKind.BUDGET_EFFICIENCY] &&
          !updatedProjects[ProjectKind.BUDGET_EFFICIENCY]?.started &&
          !updatedProjects[ProjectKind.BUDGET_EFFICIENCY]?.completed
        ) {
          updatedUnlockedAlerts[ProjectKind.BUDGET_EFFICIENCY] = true;
          alertDrafts.push({
            title: 'Research Unlocked',
            message: 'Budget Efficiency is now available to research in the Research tab.',
            urgency: NotificationUrgency.NORMAL,
            tag: `project_unlocked_${ProjectKind.BUDGET_EFFICIENCY}`,
            actionTarget: 'research',
          });
        }

        // Worker Starvation / Death Alerts
        if (deadWorkersCount > 0) {
          alertDrafts.push({
            title: 'Worker Perished',
            message: `${deadWorkersCount} ${deadWorkersCount === 1 ? 'worker' : 'workers'} died from starvation. Buy rations or expand Farming.`,
            urgency: NotificationUrgency.SEVERE,
            tag: 'worker_starvation',
            actionTarget: 'rations',
          });
        } else if (starvingWorkersCount > 0) {
          alertDrafts.push({
            title: 'Starvation Warning',
            message: `${starvingWorkersCount} ${starvingWorkersCount === 1 ? 'worker is' : 'workers are'} starving! Stockpile food or buy emergency rations.`,
            urgency: NotificationUrgency.URGENT,
            tag: 'worker_starvation',
            actionTarget: 'rations',
          });
        } else {
          // Low Food / Rations Runway Alert (< 5 days when net food is negative)
          const netFoodDeficit = totalDailyFoodDemand - foodGained;
          if (netFoodDeficit > 0.05) {
            const totalEdibles = newResources.food + newResources.rations;
            const runwayDays = totalEdibles / netFoodDeficit;
            if (runwayDays < LOW_FOOD_RUNWAY_ALERT_DAYS) {
              const displayDays = Math.max(0, Math.floor(runwayDays));
              alertDrafts.push({
                title: 'Low Food Supply',
                message:
                  displayDays === 0
                    ? 'Less than 1 day of food and rations left at current demand!'
                    : `Only ~${displayDays} ${displayDays === 1 ? 'day' : 'days'} of food and rations remaining at current demand.`,
                urgency: NotificationUrgency.URGENT,
                tag: 'low_food_runway',
                actionTarget: 'rations',
              });
            }
          }
        }

        // Resident Hunger Alert
        if (newResidentHunger > 0) {
          alertDrafts.push({
            title: 'Residents Going Hungry',
            message: `City residents lack enough food (${Math.round(newResidentHunger)}% hunger), lowering Happiness.`,
            urgency: NotificationUrgency.URGENT,
            tag: 'resident_hunger',
            actionTarget: 'residential',
          });
        }

        const alertOutcome =
          alertDrafts.length > 0
            ? APPLY_ALERTS(state.alerts ?? [], alertDrafts, state.day, state.timeSpeed)
            : {
                alerts: state.alerts ?? [],
                toastAlertId: null,
                nextTimeSpeed: state.timeSpeed,
              };

        // 7. Happiness & Resident Growth / Departure
        const happiness = CALCULATE_HAPPINESS(
          state.buildings,
          newResidentHunger,
          prevResidential.taxRate,
          updatedTaxationUnlocked
        );
        const totalRooms = CALCULATE_RESIDENT_CAPACITY(state.buildings, newWorkers);
        const newResidents = CALCULATE_RESIDENT_DELTA(
          happiness,
          prevResidential.residentCount,
          totalRooms
        );
        const updatedResidentCount = Math.max(0, prevResidential.residentCount + newResidents);

        const dayResult: DayResult = {
          day: state.day,
          woodHarvested: woodGained,
          planksCreated: planksGained,
          stoneHarvested: stoneGained,
          bricksCreated: bricksGained,
          metalHarvested: metalGained,
          beamsCreated: beamsGained,
          cropsGrown: cropsGained,
          foodProduced: foodGained,
          foodConsumed,
          starvingWorkersCount,
          deadWorkersCount,
          newResidents,
          interestReceived,
          tourismEarnings,
          restaurantEarnings,
          taxCollected,
          autoSellEarnings,
        };

        const updatedHistory = [dayResult, ...state.dayHistory].slice(0, 20);
        const totalRawToday = woodGained + stoneGained + metalGained + cropsGained;
        const totalRefinedToday = planksGained + bricksGained + beamsGained + foodGained;
        const currentWorkforce = Object.values(newWorkers).reduce((acc, c) => acc + c, 0);
        const prevStats = state.lifetimeStats ?? CREATE_INITIAL_LIFETIME_STATS();

        set({
          day: nextDay,
          timeSpeed: alertOutcome.nextTimeSpeed,
          resources: newResources,
          workers: newWorkers,
          workerHunger: newWorkerHunger,
          residential: {
            ...prevResidential,
            residentCount: updatedResidentCount,
            residentHunger: newResidentHunger,
            taxationUnlocked: updatedTaxationUnlocked,
          },
          projects: updatedProjects,
          alerts: alertOutcome.alerts,
          unlockedProjectAlerts: updatedUnlockedAlerts,
          activeToastAlertId: alertOutcome.toastAlertId ?? state.activeToastAlertId,
          dayHistory: updatedHistory,
          lifetimeStats: {
            ...prevStats,
            totalGoldEarned: prevStats.totalGoldEarned + passiveGoldEarned,
            totalRawProduced: prevStats.totalRawProduced + totalRawToday,
            totalRefinedProduced: prevStats.totalRefinedProduced + totalRefinedToday,
            totalWorkerDeaths: prevStats.totalWorkerDeaths + deadWorkersCount,
            peakWorkforce: Math.max(prevStats.peakWorkforce, currentWorkforce),
            peakGold: Math.max(prevStats.peakGold, newResources.gold),
            peakResidents: Math.max(prevStats.peakResidents, updatedResidentCount),
            totalInterestEarned: prevStats.totalInterestEarned + interestReceived,
            totalTaxesCollected: prevStats.totalTaxesCollected + taxCollected,
          },
        });

        return dayResult;
      },

      buildBuilding: (buildingKind: BuildingKind) => {
        const state = get();
        const def = BUILDING_DEFINITIONS[buildingKind];
        const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
          state.projects,
          ProjectKind.VERTICAL_URBANIZATION
        );
        const requiredLand = CALCULATE_BUILDING_LAND_REQUIRED(
          buildingKind,
          hasVerticalUrbanization
        );

        if (def.zoneKind === ZoneKind.INDUSTRIAL && def.sectorKind) {
          const currentUsedLand = CALCULATE_SECTOR_USED_LAND(
            state.buildings,
            def.sectorKind,
            hasVerticalUrbanization
          );
          const sector = state.sectors[def.sectorKind];
          if (currentUsedLand + requiredLand > sector.landAllocated) {
            return { success: false, reason: 'Not enough allocated land in this sector.' };
          }
        } else if (
          def.zoneKind === ZoneKind.RESIDENTIAL ||
          def.zoneKind === ZoneKind.FINANCIAL
        ) {
          const currentUsedLand = CALCULATE_ZONE_USED_LAND(
            state.buildings,
            def.zoneKind,
            hasVerticalUrbanization
          );
          const zone = state.zones[def.zoneKind];
          if (currentUsedLand + requiredLand > zone.landAllocated) {
            return { success: false, reason: 'Not enough allocated land in this district.' };
          }
        }

        const cost = def.cost;
        const res = state.resources;

        if ((cost.gold || 0) > res.gold) {
          return { success: false, reason: 'Insufficient Gold.' };
        }
        if ((cost.wood || 0) > res.wood) {
          return { success: false, reason: 'Insufficient Wood.' };
        }
        if ((cost.planks || 0) > res.planks) {
          return { success: false, reason: 'Insufficient Planks.' };
        }
        if ((cost.stone || 0) > res.stone) {
          return { success: false, reason: 'Insufficient Stone.' };
        }
        if ((cost.bricks || 0) > res.bricks) {
          return { success: false, reason: 'Insufficient Bricks.' };
        }
        if ((cost.metal || 0) > res.metal) {
          return { success: false, reason: 'Insufficient Metal.' };
        }
        if ((cost.beams || 0) > res.beams) {
          return { success: false, reason: 'Insufficient Beams.' };
        }

        const updatedResources = {
          ...res,
          gold: res.gold - (cost.gold || 0),
          wood: res.wood - (cost.wood || 0),
          planks: res.planks - (cost.planks || 0),
          stone: res.stone - (cost.stone || 0),
          bricks: res.bricks - (cost.bricks || 0),
          metal: res.metal - (cost.metal || 0),
          beams: res.beams - (cost.beams || 0),
        };

        const updatedBuildings = {
          ...state.buildings,
          [buildingKind]: (state.buildings[buildingKind] || 0) + 1,
        };

        const prevStats = state.lifetimeStats ?? CREATE_INITIAL_LIFETIME_STATS();
        const prevResidential = state.residential ?? CREATE_INITIAL_RESIDENTIAL_STATE();
        const taxationUnlocked =
          prevResidential.taxationUnlocked ||
          HAS_RESEARCHED_PROJECT(state.projects, ProjectKind.TAXATION);

        const updatedUnlockedAlerts: Partial<Record<ProjectKind, boolean>> = {
          ...(state.unlockedProjectAlerts ?? {}),
        };
        const buildAlertDrafts: AlertDraft[] = [];

        if (
          buildingKind === BuildingKind.BANK &&
          !updatedUnlockedAlerts[ProjectKind.TAXATION] &&
          !state.projects?.[ProjectKind.TAXATION]?.started &&
          !state.projects?.[ProjectKind.TAXATION]?.completed
        ) {
          updatedUnlockedAlerts[ProjectKind.TAXATION] = true;
          buildAlertDrafts.push({
            title: 'Research Unlocked',
            message: 'Taxation is now available to research in the Research tab.',
            urgency: NotificationUrgency.NORMAL,
            tag: `project_unlocked_${ProjectKind.TAXATION}`,
            actionTarget: 'research',
          });
        }

        if (
          buildingKind === BuildingKind.FORGE &&
          !updatedUnlockedAlerts[ProjectKind.VERTICAL_URBANIZATION] &&
          !state.projects?.[ProjectKind.VERTICAL_URBANIZATION]?.started &&
          !state.projects?.[ProjectKind.VERTICAL_URBANIZATION]?.completed
        ) {
          updatedUnlockedAlerts[ProjectKind.VERTICAL_URBANIZATION] = true;
          buildAlertDrafts.push({
            title: 'Research Unlocked',
            message: 'Vertical Urbanization is now available to research in the Research tab.',
            urgency: NotificationUrgency.NORMAL,
            tag: `project_unlocked_${ProjectKind.VERTICAL_URBANIZATION}`,
            actionTarget: 'research',
          });
        }

        const buildAlertOutcome =
          buildAlertDrafts.length > 0
            ? APPLY_ALERTS(state.alerts ?? [], buildAlertDrafts, state.day, state.timeSpeed)
            : {
                alerts: state.alerts ?? [],
                toastAlertId: null,
                nextTimeSpeed: state.timeSpeed,
              };

        set({
          resources: updatedResources,
          buildings: updatedBuildings,
          residential: {
            ...prevResidential,
            taxationUnlocked,
          },
          alerts: buildAlertOutcome.alerts,
          unlockedProjectAlerts: updatedUnlockedAlerts,
          activeToastAlertId: buildAlertOutcome.toastAlertId ?? state.activeToastAlertId,
          lifetimeStats: {
            ...prevStats,
            totalBuildingsConstructed: prevStats.totalBuildingsConstructed + 1,
          },
        });

        return { success: true };
      },

      hireWorker: (unitKind: UnitKind) => {
        const state = get();
        const def = WORKER_DEFINITIONS[unitKind];
        const capacity = CALCULATE_WORKER_CAPACITY(state.buildings, unitKind);
        const currentCount = state.workers[unitKind] || 0;

        if (currentCount >= capacity) {
          return { success: false, reason: 'Worker capacity reached. Build more structures.' };
        }

        if (state.resources.gold < def.hireCost) {
          return { success: false, reason: 'Insufficient Gold to hire worker.' };
        }

        const updatedWorkers = {
          ...state.workers,
          [unitKind]: currentCount + 1,
        };
        const totalWorkforce = Object.values(updatedWorkers).reduce((acc, c) => acc + c, 0);
        const prevStats = state.lifetimeStats ?? CREATE_INITIAL_LIFETIME_STATS();

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - def.hireCost,
          },
          workers: updatedWorkers,
          lifetimeStats: {
            ...prevStats,
            totalWorkersHired: prevStats.totalWorkersHired + 1,
            peakWorkforce: Math.max(prevStats.peakWorkforce, totalWorkforce),
          },
        });

        return { success: true };
      },

      fireWorker: (unitKind: UnitKind) => {
        const state = get();
        const currentCount = state.workers[unitKind] || 0;

        if (currentCount <= 0) {
          return { success: false, reason: 'No workers of this type to dismiss.' };
        }

        set({
          workers: {
            ...state.workers,
            [unitKind]: currentCount - 1,
          },
        });

        return { success: true };
      },

      allocateLand: (sectorKind: SectorKind, plots: number) => {
        const state = get();
        const config = SECTOR_CONFIGS[sectorKind];
        const totalCost = plots * config.landPrice;

        if (state.resources.gold < totalCost) {
          return { success: false, reason: 'Insufficient Gold to purchase land.' };
        }

        const currentSector = state.sectors[sectorKind];

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - totalCost,
          },
          sectors: {
            ...state.sectors,
            [sectorKind]: {
              ...currentSector,
              landAllocated: currentSector.landAllocated + plots,
            },
          },
        });

        return { success: true };
      },

      allocateZoneLand: (
        zoneKind: ZoneKind.RESIDENTIAL | ZoneKind.FINANCIAL,
        plots: number
      ) => {
        const state = get();
        const config = ZONE_CONFIGS[zoneKind];
        const totalCost = plots * config.landPrice;

        if (state.resources.gold < totalCost) {
          return { success: false, reason: 'Insufficient Gold to purchase land.' };
        }

        const currentZone = state.zones[zoneKind];

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - totalCost,
          },
          zones: {
            ...state.zones,
            [zoneKind]: {
              ...currentZone,
              landAllocated: currentZone.landAllocated + plots,
            },
          },
        });

        return { success: true };
      },

      setTaxRate: (rate: number) => {
        const clamped = Math.max(MIN_TAX_RATE, Math.min(MAX_TAX_RATE, Math.round(rate)));
        const prevResidential = get().residential ?? CREATE_INITIAL_RESIDENTIAL_STATE();
        set({
          residential: {
            ...prevResidential,
            taxRate: clamped,
          },
        });
      },

      upgradeSector: (sectorKind: SectorKind, upgradeKind: UpgradeKind) => {
        const state = get();
        const currentSector = state.sectors[sectorKind];
        let currentLevel = 1;
        let maxLevel = 9;

        if (upgradeKind === UpgradeKind.HARVESTING_SPEED) {
          currentLevel = currentSector.harvestingLevel;
          maxLevel = MAX_HARVEST_LEVEL;
        } else if (upgradeKind === UpgradeKind.REFINING_SPEED) {
          currentLevel = currentSector.refiningLevel;
          maxLevel = MAX_REFINING_LEVEL;
        } else if (upgradeKind === UpgradeKind.STORAGE) {
          currentLevel = currentSector.storageLevel;
          maxLevel = MAX_STORAGE_LEVEL;
        }

        if (currentLevel >= maxLevel) {
          return { success: false, reason: 'Already at maximum upgrade level.' };
        }

        const hasBudgetEfficiency = HAS_RESEARCHED_PROJECT(
          state.projects,
          ProjectKind.BUDGET_EFFICIENCY
        );
        const cost = CALCULATE_UPGRADE_COST(
          sectorKind,
          upgradeKind,
          currentLevel,
          hasBudgetEfficiency
        );

        if (state.resources.gold < cost) {
          return { success: false, reason: 'Insufficient Gold for this upgrade.' };
        }

        const updatedSector = { ...currentSector };
        if (upgradeKind === UpgradeKind.HARVESTING_SPEED) {
          updatedSector.harvestingLevel += 1;
        } else if (upgradeKind === UpgradeKind.REFINING_SPEED) {
          updatedSector.refiningLevel += 1;
        } else if (upgradeKind === UpgradeKind.STORAGE) {
          updatedSector.storageLevel += 1;
        }

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - cost,
          },
          sectors: {
            ...state.sectors,
            [sectorKind]: updatedSector,
          },
        });

        return { success: true };
      },

      sellResource: (resourceKind: ResourceKind, amount: number) => {
        const state = get();
        const currentAmount = state.resources[resourceKind] || 0;

        if (currentAmount < amount || amount <= 0) {
          return { success: false, reason: 'Not enough resources to sell.' };
        }

        const price = RESOURCE_PRICES[resourceKind] || 1;
        const marketMultiplier = CALCULATE_MARKET_MULTIPLIER(
          state.buildings[BuildingKind.MARKET] || 0
        );
        const goldGain = Math.floor(amount * price * marketMultiplier);
        const newGold = state.resources.gold + goldGain;
        const prevStats = state.lifetimeStats ?? CREATE_INITIAL_LIFETIME_STATS();
        const updatedUnlockedAlerts: Partial<Record<ProjectKind, boolean>> = {
          ...(state.unlockedProjectAlerts ?? {}),
        };
        const sellAlertDrafts: AlertDraft[] = [];

        if (
          newGold >= BUDGET_EFFICIENCY_GOLD_PREREQ &&
          !updatedUnlockedAlerts[ProjectKind.BUDGET_EFFICIENCY] &&
          !state.projects?.[ProjectKind.BUDGET_EFFICIENCY]?.started &&
          !state.projects?.[ProjectKind.BUDGET_EFFICIENCY]?.completed
        ) {
          updatedUnlockedAlerts[ProjectKind.BUDGET_EFFICIENCY] = true;
          sellAlertDrafts.push({
            title: 'Research Unlocked',
            message: 'Budget Efficiency is now available to research in the Research tab.',
            urgency: NotificationUrgency.NORMAL,
            tag: `project_unlocked_${ProjectKind.BUDGET_EFFICIENCY}`,
            actionTarget: 'research',
          });
        }

        const sellAlertOutcome =
          sellAlertDrafts.length > 0
            ? APPLY_ALERTS(state.alerts ?? [], sellAlertDrafts, state.day, state.timeSpeed)
            : {
                alerts: state.alerts ?? [],
                toastAlertId: null,
                nextTimeSpeed: state.timeSpeed,
              };

        set({
          resources: {
            ...state.resources,
            [resourceKind]: currentAmount - amount,
            gold: newGold,
          },
          alerts: sellAlertOutcome.alerts,
          unlockedProjectAlerts: updatedUnlockedAlerts,
          activeToastAlertId: sellAlertOutcome.toastAlertId ?? state.activeToastAlertId,
          lifetimeStats: {
            ...prevStats,
            totalGoldEarned: prevStats.totalGoldEarned + goldGain,
            peakGold: Math.max(prevStats.peakGold, newGold),
          },
        });

        return { success: true };
      },

      buyRations: (amount: number) => {
        const state = get();
        const cost = Math.ceil(amount * RATION_PRICE);

        if (state.resources.gold < cost) {
          return { success: false, reason: 'Insufficient Gold to purchase rations.' };
        }

        if (state.resources.rations + amount > MAX_RATIONS) {
          return { success: false, reason: `Ration storage limit is ${MAX_RATIONS}.` };
        }

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - cost,
            rations: state.resources.rations + amount,
          },
        });

        return { success: true };
      },

      contributeToMonument: (
        monumentKind: MonumentKind,
        resourceKey: MonumentCostKey,
        amount: number
      ) => {
        const state = get();
        const monuments = state.monuments ?? CREATE_INITIAL_MONUMENTS_STATE();

        if (!IS_MONUMENT_UNLOCKED(monumentKind, monuments)) {
          return { success: false, reason: 'Complete the previous monument first.' };
        }

        const currentProgress = monuments[monumentKind] ?? { built: false, contributed: {} };
        if (currentProgress.built) {
          return { success: false, reason: 'This monument is already built.' };
        }

        const required = MONUMENT_DEFINITIONS[monumentKind].cost[resourceKey] || 0;
        const alreadyContributed = currentProgress.contributed[resourceKey] || 0;
        const remaining = Math.max(0, required - alreadyContributed);

        if (remaining <= 0) {
          return { success: false, reason: 'Requirement already fulfilled.' };
        }

        const available = Math.floor(state.resources[resourceKey] || 0);
        if (available <= 0 || amount <= 0) {
          return { success: false, reason: 'Not enough resources available.' };
        }

        const actualContribution = Math.min(Math.floor(amount), remaining, available);
        if (actualContribution <= 0) {
          return { success: false, reason: 'Not enough resources available.' };
        }

        set({
          resources: {
            ...state.resources,
            [resourceKey]: Math.max(0, (state.resources[resourceKey] || 0) - actualContribution),
          },
          monuments: {
            ...monuments,
            [monumentKind]: {
              ...currentProgress,
              contributed: {
                ...currentProgress.contributed,
                [resourceKey]: alreadyContributed + actualContribution,
              },
            },
          },
        });

        return { success: true, contributed: actualContribution };
      },

      unveilMonument: (monumentKind: MonumentKind) => {
        const state = get();
        const monuments = state.monuments ?? CREATE_INITIAL_MONUMENTS_STATE();

        if (!IS_MONUMENT_UNLOCKED(monumentKind, monuments)) {
          return { success: false, reason: 'Complete the previous monument first.' };
        }

        const currentProgress = monuments[monumentKind];
        if (!IS_MONUMENT_READY_TO_UNVEIL(monumentKind, currentProgress)) {
          return { success: false, reason: 'All resource requirements must reach 100% first.' };
        }

        set({
          monuments: {
            ...monuments,
            [monumentKind]: {
              ...currentProgress,
              built: true,
            },
          },
        });

        return { success: true };
      },

      startProject: (projectKind: ProjectKind) => {
        const state = get();
        const projects = state.projects ?? CREATE_INITIAL_PROJECTS_STATE();
        const current = projects[projectKind] ?? {
          started: false,
          completed: false,
          dayStarted: null,
        };

        if (current.completed) {
          return { success: false, reason: 'This project has already been researched.' };
        }
        if (current.started) {
          return { success: false, reason: 'This project is already in progress.' };
        }
        if (!CAN_START_PROJECT(projectKind, state.buildings, state.resources.gold)) {
          return { success: false, reason: 'Prerequisites not yet met for this project.' };
        }

        const def = PROJECT_DEFINITIONS[projectKind];
        if (state.resources.gold < def.cost) {
          return { success: false, reason: 'Insufficient Gold to fund this research project.' };
        }

        set({
          resources: {
            ...state.resources,
            gold: state.resources.gold - def.cost,
          },
          projects: {
            ...projects,
            [projectKind]: {
              started: true,
              completed: false,
              dayStarted: state.day,
            },
          },
        });

        return { success: true };
      },

      resetGame: () => {
        set({
          ...CREATE_INITIAL_GAME_STATE(),
          selectedSector: SectorKind.LOGGING,
          activeToastAlertId: null,
          isAlertsModalOpen: false,
        });
      },
    }),
    {
      name: 'little_industry_save_slot_1',
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<GameStore> | undefined;
        const defaults = CREATE_INITIAL_GAME_STATE();
        return {
          ...currentState,
          ...persisted,
          showResourceLabels: persisted?.showResourceLabels ?? true,
          activeToastAlertId: null,
          isAlertsModalOpen: false,
          alerts: Array.isArray(persisted?.alerts)
            ? persisted.alerts.slice(0, MAX_STORED_ALERTS)
            : [],
          unlockedProjectAlerts: persisted?.unlockedProjectAlerts
            ? { ...persisted.unlockedProjectAlerts }
            : {
                [ProjectKind.TAXATION]: Boolean(
                  (persisted?.buildings?.[BuildingKind.BANK] || 0) > 0 ||
                    persisted?.residential?.taxationUnlocked
                ),
                [ProjectKind.BUDGET_EFFICIENCY]: Boolean(
                  (persisted?.resources?.gold || 0) >= BUDGET_EFFICIENCY_GOLD_PREREQ
                ),
                [ProjectKind.VERTICAL_URBANIZATION]: Boolean(
                  (persisted?.buildings?.[BuildingKind.FORGE] || 0) > 0
                ),
              },
          buildings: {
            ...defaults.buildings,
            ...(persisted?.buildings ?? {}),
          },
          workers: {
            ...defaults.workers,
            ...(persisted?.workers ?? {}),
          },
          workerHunger: {
            ...defaults.workerHunger,
            ...(persisted?.workerHunger ?? {}),
          },
          zones: {
            ...defaults.zones,
            ...(persisted?.zones ?? {}),
          },
          residential: {
            ...defaults.residential,
            ...(persisted?.residential ?? {}),
            taxRate: Math.max(
              MIN_TAX_RATE,
              Math.min(
                MAX_TAX_RATE,
                Math.round(persisted?.residential?.taxRate ?? defaults.residential.taxRate)
              )
            ),
          },
          monuments: MONUMENT_ORDER.reduce(
            (acc, kind) => {
              const saved = persisted?.monuments?.[kind];
              acc[kind] = {
                built: Boolean(saved?.built),
                contributed: { ...(saved?.contributed ?? {}) },
              };
              return acc;
            },
            {} as Record<MonumentKind, MonumentProgress>
          ),
          projects: PROJECT_ORDER.reduce(
            (acc, kind) => {
              const saved = persisted?.projects?.[kind];
              if (saved) {
                acc[kind] = {
                  started: Boolean(saved.started),
                  completed: Boolean(saved.completed),
                  dayStarted: typeof saved.dayStarted === 'number' ? saved.dayStarted : null,
                };
              } else if (
                kind === ProjectKind.TAXATION &&
                !persisted?.projects &&
                persisted?.residential?.taxationUnlocked
              ) {
                acc[kind] = {
                  started: true,
                  completed: true,
                  dayStarted: 1,
                };
              } else {
                acc[kind] = {
                  started: false,
                  completed: false,
                  dayStarted: null,
                };
              }
              return acc;
            },
            {} as Record<ProjectKind, ProjectProgress>
          ),
          lifetimeStats: {
            ...defaults.lifetimeStats,
            ...(persisted?.lifetimeStats ?? {}),
          },
        };
      },
    }
  )
);
