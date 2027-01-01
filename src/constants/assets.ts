import { ImageSourcePropType } from 'react-native';
import { BuildingKind, UnitKind, ResourceKind, SectorKind, MonumentKind } from '../types/game';

export const BUILDING_IMAGES: Record<BuildingKind, ImageSourcePropType> = {
  [BuildingKind.HUT]: require('../../assets/game/buildings/hut.png'),
  [BuildingKind.SAWMILL]: require('../../assets/game/buildings/sawmill.png'),
  [BuildingKind.QUARRY]: require('../../assets/game/buildings/quarry.png'),
  [BuildingKind.WORKSHOP]: require('../../assets/game/buildings/workshop.png'),
  [BuildingKind.MINE]: require('../../assets/game/buildings/mine.png'),
  [BuildingKind.FORGE]: require('../../assets/game/buildings/forge.png'),
  [BuildingKind.FARM]: require('../../assets/game/buildings/farm.png'),
  [BuildingKind.KITCHEN]: require('../../assets/game/buildings/kitchen.png'),
  [BuildingKind.HOUSE]: require('../../assets/game/buildings/house.png'),
  [BuildingKind.APARTMENT]: require('../../assets/game/buildings/apartment.png'),
  [BuildingKind.PARK]: require('../../assets/game/buildings/park.png'),
  [BuildingKind.HOTEL]: require('../../assets/game/buildings/hotel.png'),
  [BuildingKind.BANK]: require('../../assets/game/buildings/bank.png'),
  [BuildingKind.MARKET]: require('../../assets/game/buildings/market.png'),
  [BuildingKind.RESTAURANT]: require('../../assets/game/buildings/restaurant.png'),
};

export const WORKER_IMAGES: Record<UnitKind, ImageSourcePropType> = {
  [UnitKind.LUMBERJACK]: require('../../assets/game/workers/lumberjack_icon.png'),
  [UnitKind.CARPENTER]: require('../../assets/game/workers/carpenter_icon.png'),
  [UnitKind.HEWER]: require('../../assets/game/workers/hewer_icon.png'),
  [UnitKind.STONEMASON]: require('../../assets/game/workers/stonemason_icon.png'),
  [UnitKind.MINER]: require('../../assets/game/workers/miner_icon.png'),
  [UnitKind.BLACKSMITH]: require('../../assets/game/workers/blacksmith_icon.png'),
  [UnitKind.FARMER]: require('../../assets/game/workers/farmer_icon.png'),
  [UnitKind.COOK]: require('../../assets/game/workers/cook_icon.png'),
  [UnitKind.LANDLORD]: require('../../assets/game/workers/landlord_icon.png'),
  [UnitKind.CHEF]: require('../../assets/game/workers/chef_icon.png'),
};

export const RESOURCE_IMAGES: Record<ResourceKind, ImageSourcePropType> = {
  [ResourceKind.WOOD]: require('../../assets/game/resources/wood_icon.png'),
  [ResourceKind.PLANKS]: require('../../assets/game/resources/planks_icon.png'),
  [ResourceKind.STONE]: require('../../assets/game/resources/stone_icon.png'),
  [ResourceKind.BRICKS]: require('../../assets/game/resources/bricks_icon.png'),
  [ResourceKind.METAL]: require('../../assets/game/resources/metal_icon.png'),
  [ResourceKind.BEAMS]: require('../../assets/game/resources/beams_icon.png'),
  [ResourceKind.CROPS]: require('../../assets/game/resources/crops_icon.png'),
  [ResourceKind.FOOD]: require('../../assets/game/resources/food_icon.png'),
  [ResourceKind.GOLD]: require('../../assets/game/icons/gold_icon.png'),
  [ResourceKind.RATIONS]: require('../../assets/game/resources/food_icon.png'),
};

export const SECTOR_ICONS: Record<SectorKind, ImageSourcePropType> = {
  [SectorKind.LOGGING]: require('../../assets/game/icons/logging_icon.png'),
  [SectorKind.MASONRY]: require('../../assets/game/icons/masonry_icon.png'),
  [SectorKind.SMITHING]: require('../../assets/game/icons/smithing_icon.png'),
  [SectorKind.FARMING]: require('../../assets/game/icons/farming_icon.png'),
};

export const MONUMENT_IMAGES: Record<MonumentKind, ImageSourcePropType> = {
  [MonumentKind.WOODEN_PLAQUE]: require('../../assets/game/monuments/wooden_plaque.png'),
  [MonumentKind.STONE_PILE]: require('../../assets/game/monuments/stone_pile.png'),
  [MonumentKind.STONE_ARCH]: require('../../assets/game/monuments/stone_arch.png'),
  [MonumentKind.SCRAP_METAL_SCULPTURE]: require('../../assets/game/monuments/scrap_metal_sculpture.png'),
  [MonumentKind.BRONZE_STATUE]: require('../../assets/game/monuments/bronze_statue.png'),
  [MonumentKind.GILDED_PYRAMID]: require('../../assets/game/monuments/gilded_pyramid.png'),
  [MonumentKind.GRAND_CLOCKTOWER]: require('../../assets/game/monuments/grand_clocktower.png'),
};
