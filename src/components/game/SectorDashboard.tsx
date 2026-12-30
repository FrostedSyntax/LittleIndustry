import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Hammer, Users, TrendingUp, DollarSign, MapPin } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../constants/theme';
import {
  SECTOR_CONFIGS,
  BUILDING_DEFINITIONS,
  WORKER_DEFINITIONS,
  CALCULATE_HARVEST_SPEED,
  CALCULATE_REFINING_SPEED,
  CALCULATE_RAW_STORAGE,
  CALCULATE_REFINED_STORAGE,
  CALCULATE_REFINING_OUTPUT,
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_WORKER_CAPACITY,
  FORMAT_COMPACT_DECIMAL,
  HAS_RESEARCHED_PROJECT,
} from '../../constants/game';
import { BUILDING_IMAGES, WORKER_IMAGES, RESOURCE_IMAGES } from '../../constants/assets';
import { ProjectKind } from '../../types/game';

interface SectorDashboardProps {
  onOpenBuild: () => void;
  onOpenHire: () => void;
  onOpenUpgrade: () => void;
  onOpenSell: () => void;
  onOpenLand: () => void;
}

export const SectorDashboard: React.FC<SectorDashboardProps> = ({
  onOpenBuild,
  onOpenHire,
  onOpenUpgrade,
  onOpenSell,
  onOpenLand,
}) => {
  const insets = useSafeAreaInsets();
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const workers = useGameStore((state) => state.workers);
  const sectors = useGameStore((state) => state.sectors);
  const projects = useGameStore((state) => state.projects);
  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );

  const sectorState = sectors[selectedSector];
  const sectorConfig = SECTOR_CONFIGS[selectedSector];

  const harvesterBuildingDef = BUILDING_DEFINITIONS[sectorConfig.harvesterBuilding];
  const refinerBuildingDef = BUILDING_DEFINITIONS[sectorConfig.refinerBuilding];

  const harvesterWorkerDef = WORKER_DEFINITIONS[sectorConfig.harvesterWorker];
  const refinerWorkerDef = WORKER_DEFINITIONS[sectorConfig.refinerWorker];

  const harvesterCount = workers[harvesterWorkerDef.kind] || 0;
  const refinerCount = workers[refinerWorkerDef.kind] || 0;

  const harvesterCap = CALCULATE_WORKER_CAPACITY(buildings, harvesterWorkerDef.kind);
  const refinerCap = CALCULATE_WORKER_CAPACITY(buildings, refinerWorkerDef.kind);

  const usedLand = CALCULATE_SECTOR_USED_LAND(buildings, selectedSector, hasVerticalUrbanization);
  const allocatedLand = sectorState.landAllocated;

  // Speeds & Capacities
  const harvestSpeed = CALCULATE_HARVEST_SPEED(selectedSector, sectorState.harvestingLevel);
  const refineSpeed = CALCULATE_REFINING_SPEED(selectedSector, sectorState.refiningLevel);
  const rawStorage = CALCULATE_RAW_STORAGE(selectedSector, sectorState.storageLevel);
  const refinedStorage = CALCULATE_REFINED_STORAGE(selectedSector, sectorState.storageLevel);

  // Daily Expected Yield & Refining Efficiency
  const rawStock = resources[sectorConfig.rawResource];
  const refinedStock = resources[sectorConfig.refinedResource];

  const dailyHarvestYield = harvesterCount * harvesterWorkerDef.dailyResources * harvestSpeed;
  const availableRawForRefining = rawStock + dailyHarvestYield;
  const refineProjection = CALCULATE_REFINING_OUTPUT(
    selectedSector,
    sectorState.refiningLevel,
    refinerCount,
    availableRawForRefining
  );
  const isRefinedStorageFull = refinedStock >= refinedStorage;
  const dailyRefineYield = isRefinedStorageFull && selectedSector !== 'farming'
    ? 0
    : refineProjection.refinedProduced;
  const effectiveRawConsumed = isRefinedStorageFull && selectedSector !== 'farming'
    ? 0
    : refineProjection.rawConsumed;
  const rawNetPerDay = dailyHarvestYield - effectiveRawConsumed;
  const isDrainingRawStorage = rawStock > 0 && rawNetPerDay <= -0.05;

  const rawStoragePercent = Math.min(100, Math.max(0, (rawStock / rawStorage) * 100));
  const refinedStoragePercent = Math.min(100, Math.max(0, (refinedStock / refinedStorage) * 100));

  const getEfficiencyBadgeStyle = () => {
    if (refineProjection.isIdle) {
      return {
        box: styles.effBadgeIdle,
        text: styles.effTextIdle,
      };
    }
    if (refineProjection.efficiencyPercent >= 100) {
      return {
        box: styles.effBadgeFull,
        text: styles.effTextFull,
      };
    }
    if (refineProjection.efficiencyPercent >= 50) {
      return {
        box: styles.effBadgePartial,
        text: styles.effTextPartial,
      };
    }
    return {
      box: styles.effBadgeLow,
      text: styles.effTextLow,
    };
  };

  const effStyle = getEfficiencyBadgeStyle();

  const triggerHaptic = (action: () => void) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    action();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingRight: Math.max(insets.right, SPACING.MD) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Compact Sector Header & Land Bar */}
      <View style={styles.sectorHeaderCard}>
        <View style={styles.sectorTitleRow}>
          <Text style={styles.sectorName}>{sectorConfig.name} District</Text>
          <View style={styles.landPill}>
            <MapPin size={12} color={COLORS.TEXT_MUTED} />
            <Text style={styles.landText}>
              Land: <Text style={styles.landBold}>{usedLand}</Text> / {allocatedLand}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.expandLandBtn}
          onPress={() => triggerHaptic(onOpenLand)}
          activeOpacity={0.8}
        >
          <Text style={styles.expandLandBtnText}>+ Expand Land</Text>
        </TouchableOpacity>
      </View>

      {/* Main 2-Column Landscape Grid */}
      <View style={styles.columns}>
        {/* Left Column: Production Facilities */}
        <View style={styles.leftColumn}>
          {/* 1. Harvester Facility Card */}
          <View style={styles.facilityCard}>
            <View style={styles.facilityTop}>
              <Image source={BUILDING_IMAGES[harvesterBuildingDef.kind]} style={styles.facilityImg} />
              <View style={styles.facilityDetails}>
                <View style={styles.facilityTitleRow}>
                  <Text style={styles.facilityName} numberOfLines={1}>
                    {harvesterBuildingDef.name}
                  </Text>
                  <Text style={styles.buildingCountBadge}>
                    {buildings[harvesterBuildingDef.kind] || 0} Built
                  </Text>
                </View>

                <View style={styles.statusBadgesRow}>
                  <View style={styles.workerStatusRow}>
                    <Image
                      source={WORKER_IMAGES[harvesterWorkerDef.kind]}
                      style={styles.workerSmallIcon}
                    />
                    <Text style={styles.workerStatusText} numberOfLines={1}>
                      {harvesterWorkerDef.name}s:{' '}
                      <Text style={styles.boldText}>
                        {harvesterCount} / {harvesterCap}
                      </Text>
                    </Text>
                  </View>

                  {isDrainingRawStorage && (
                    <View style={styles.drainingBadge}>
                      <Text style={styles.drainingBadgeText} numberOfLines={1}>
                        Draining {rawNetPerDay.toFixed(1)}/d
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.facilityFooter}>
              <View style={styles.rateCol}>
                <Text style={styles.rateLabel}>Harvest Rate</Text>
                <Text style={styles.rateValue} numberOfLines={1}>
                  +{dailyHarvestYield.toFixed(1)} / day{' '}
                  <Text
                    style={[
                      styles.netRateValue,
                      rawNetPerDay < 0 && styles.netRateNegative,
                    ]}
                  >
                    (Net {rawNetPerDay >= 0 ? '+' : ''}
                    {rawNetPerDay.toFixed(1)})
                  </Text>
                </Text>
              </View>
              <View style={styles.speedCol}>
                <Text style={styles.rateLabel}>Speed</Text>
                <Text style={styles.speedValue}>
                  {harvestSpeed.toFixed(2)}x (Lv {sectorState.harvestingLevel})
                </Text>
              </View>
            </View>
          </View>

          {/* 2. Refiner Facility Card */}
          <View style={styles.facilityCard}>
            <View style={styles.facilityTop}>
              <Image source={BUILDING_IMAGES[refinerBuildingDef.kind]} style={styles.facilityImg} />
              <View style={styles.facilityDetails}>
                <View style={styles.facilityTitleRow}>
                  <Text style={styles.facilityName} numberOfLines={1}>
                    {refinerBuildingDef.name}
                  </Text>
                  <Text style={styles.buildingCountBadge}>
                    {buildings[refinerBuildingDef.kind] || 0} Built
                  </Text>
                </View>

                <View style={styles.statusBadgesRow}>
                  <View style={styles.workerStatusRow}>
                    <Image
                      source={WORKER_IMAGES[refinerWorkerDef.kind]}
                      style={styles.workerSmallIcon}
                    />
                    <Text style={styles.workerStatusText} numberOfLines={1}>
                      {refinerWorkerDef.name}s:{' '}
                      <Text style={styles.boldText}>
                        {refinerCount} / {refinerCap}
                      </Text>
                    </Text>
                  </View>

                  <View style={[styles.effBadge, effStyle.box]}>
                    <Text style={[styles.effText, effStyle.text]} numberOfLines={1}>
                      {refineProjection.isIdle
                        ? 'Idle'
                        : `${FORMAT_COMPACT_DECIMAL(refineProjection.efficiencyPercent)}% · ${FORMAT_COMPACT_DECIMAL(refineProjection.rawConsumed)}/${FORMAT_COMPACT_DECIMAL(refineProjection.rawNeeded)} ${sectorConfig.rawResource}`}
                    </Text>
                  </View>

                  {isRefinedStorageFull && (
                    <View style={styles.storageFullBadge}>
                      <Text style={styles.storageFullBadgeText}>Full</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.facilityFooter}>
              <View style={styles.rateCol}>
                <Text style={styles.rateLabel}>Refine Rate</Text>
                <Text style={styles.rateValue}>+{dailyRefineYield.toFixed(1)} / day</Text>
              </View>
              <View style={styles.speedCol}>
                <Text style={styles.rateLabel}>Speed</Text>
                <Text style={styles.speedValue}>
                  {refineSpeed.toFixed(2)}x (Lv {sectorState.refiningLevel})
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Right Column: Storage Warehouse & 2x2 Action Controls */}
        <View style={styles.rightColumn}>
          {/* Storage Card */}
          <View style={styles.storageCard}>
            <View style={styles.storageHeaderRow}>
              <Text style={styles.sectionHeader}>STORAGE</Text>
              <Text style={styles.storageLevelBadge}>LV {sectorState.storageLevel}</Text>
            </View>

            {/* Raw Storage */}
            <View style={styles.storageItem}>
              <View style={styles.storageItemTop}>
                <View style={styles.resIdentity}>
                  <Image
                    source={RESOURCE_IMAGES[sectorConfig.rawResource]}
                    style={styles.storageResIcon}
                  />
                  <Text style={styles.storageResName}>
                    {sectorConfig.rawResource.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.storageNumbers}>
                  <Text style={styles.storageBold}>{Math.floor(rawStock)}</Text> /{' '}
                  {Math.floor(rawStorage)}
                </Text>
              </View>
              <View style={styles.storageMeterTrack}>
                <View
                  style={[
                    styles.storageMeterBar,
                    { width: `${rawStoragePercent}%` },
                    rawStoragePercent >= 90 && styles.storageMeterFull,
                  ]}
                />
              </View>
            </View>

            {/* Refined Storage */}
            <View style={styles.storageItem}>
              <View style={styles.storageItemTop}>
                <View style={styles.resIdentity}>
                  <Image
                    source={RESOURCE_IMAGES[sectorConfig.refinedResource]}
                    style={styles.storageResIcon}
                  />
                  <Text style={styles.storageResName}>
                    {sectorConfig.refinedResource.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.storageNumbers}>
                  <Text style={styles.storageBold}>{Math.floor(refinedStock)}</Text> /{' '}
                  {Math.floor(refinedStorage)}
                </Text>
              </View>
              <View style={styles.storageMeterTrack}>
                <View
                  style={[
                    styles.storageMeterBar,
                    { width: `${refinedStoragePercent}%` },
                    refinedStoragePercent >= 90 && styles.storageMeterFull,
                  ]}
                />
              </View>
            </View>
          </View>

          {/* 2x2 Action Buttons Grid */}
          <View style={styles.actionsGrid}>
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.buildAction]}
                onPress={() => triggerHaptic(onOpenBuild)}
                activeOpacity={0.8}
              >
                <Hammer size={16} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Build</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.hireAction]}
                onPress={() => triggerHaptic(onOpenHire)}
                activeOpacity={0.8}
              >
                <Users size={16} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Hire</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.upgradeAction]}
                onPress={() => triggerHaptic(onOpenUpgrade)}
                activeOpacity={0.8}
              >
                <TrendingUp size={16} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Upgrade</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.sellAction]}
                onPress={() => triggerHaptic(onOpenSell)}
                activeOpacity={0.8}
              >
                <DollarSign size={16} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Sell</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  content: {
    flexGrow: 1,
    padding: SPACING.SM,
    paddingLeft: SPACING.MD,
    gap: SPACING.SM,
  },
  sectorHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  sectorTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.MD,
    flex: 1,
  },
  sectorName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  landPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  landText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  landBold: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  expandLandBtn: {
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 5,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  expandLandBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.PRIMARY_LIGHT,
  },
  columns: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  leftColumn: {
    flex: 1.35,
    gap: SPACING.SM,
  },
  rightColumn: {
    flex: 1,
    gap: SPACING.SM,
    justifyContent: 'space-between',
  },
  facilityCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-between',
  },
  facilityTop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  facilityImg: {
    width: '20%',
    minWidth: 48,
    maxWidth: 96,
    aspectRatio: 1,
    resizeMode: 'contain',
  },
  facilityDetails: {
    flex: 1,
    gap: 4,
  },
  facilityTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.XS,
  },
  facilityName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    flex: 1,
  },
  buildingCountBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  statusBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 5,
  },
  workerStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
    alignSelf: 'flex-start',
    gap: 5,
  },
  effBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  effBadgeIdle: {
    backgroundColor: COLORS.BACKGROUND,
    borderColor: COLORS.SURFACE_BORDER,
  },
  effBadgeFull: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  effBadgePartial: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD_MUTED,
  },
  effBadgeLow: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  effText: {
    fontSize: 10,
    fontWeight: '700',
  },
  effTextIdle: {
    color: COLORS.TEXT_MUTED,
  },
  effTextFull: {
    color: COLORS.SUCCESS,
  },
  effTextPartial: {
    color: COLORS.GOLD,
  },
  effTextLow: {
    color: COLORS.DANGER,
  },
  storageFullBadge: {
    backgroundColor: COLORS.WARNING_BG,
    borderColor: COLORS.WARNING,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
  },
  storageFullBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.WARNING,
  },
  drainingBadge: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
  },
  drainingBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  workerSmallIcon: {
    width: 13,
    height: 13,
    resizeMode: 'contain',
  },
  workerStatusText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  boldText: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  facilityFooter: {
    flexDirection: 'row',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    justifyContent: 'space-between',
  },
  rateCol: {
    flex: 1,
  },
  speedCol: {
    alignItems: 'flex-end',
  },
  rateLabel: {
    fontSize: 9,
    color: COLORS.TEXT_SUBTLE,
    marginBottom: 1,
  },
  rateValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.SUCCESS,
  },
  netRateValue: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
  },
  netRateNegative: {
    color: COLORS.DANGER,
  },
  speedValue: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.PRIMARY_LIGHT,
  },
  storageCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: SPACING.SM,
  },
  storageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: COLORS.TEXT_SUBTLE,
  },
  storageLevelBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  storageItem: {},
  storageItemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  resIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  storageResIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  storageResName: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  storageNumbers: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  storageBold: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  storageMeterTrack: {
    height: 7,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.FULL,
    overflow: 'hidden',
  },
  storageMeterBar: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY,
    borderRadius: RADIUS.FULL,
  },
  storageMeterFull: {
    backgroundColor: COLORS.WARNING,
  },
  actionsGrid: {
    flex: 1,
    gap: SPACING.SM,
    justifyContent: 'flex-end',
  },
  actionsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: RADIUS.MD,
    gap: 6,
    minHeight: 40,
  },
  buildAction: {
    backgroundColor: COLORS.ACTION_BUILD,
  },
  hireAction: {
    backgroundColor: COLORS.ACTION_HIRE,
  },
  upgradeAction: {
    backgroundColor: COLORS.ACTION_UPGRADE,
  },
  sellAction: {
    backgroundColor: COLORS.ACTION_SELL,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
});
