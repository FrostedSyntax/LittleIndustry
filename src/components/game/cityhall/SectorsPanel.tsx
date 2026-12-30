import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Layers, ChevronRight, Users, MapPin } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  SECTOR_CONFIGS,
  WORKER_DEFINITIONS,
  CALCULATE_HARVEST_SPEED,
  CALCULATE_RAW_STORAGE,
  CALCULATE_REFINED_STORAGE,
  CALCULATE_REFINING_OUTPUT,
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_WORKER_CAPACITY,
  FORMAT_COMPACT_DECIMAL,
  HAS_RESEARCHED_PROJECT,
} from '../../../constants/game';
import { SECTOR_ICONS, RESOURCE_IMAGES } from '../../../constants/assets';
import { ProjectKind, SectorKind } from '../../../types/game';

interface SectorsPanelProps {
  onJumpToSector: (sector: SectorKind) => void;
}

const SECTOR_ROWS: [SectorKind, SectorKind][] = [
  [SectorKind.LOGGING, SectorKind.MASONRY],
  [SectorKind.SMITHING, SectorKind.FARMING],
];

const SECTOR_COLORS: Record<SectorKind, string> = {
  [SectorKind.LOGGING]: COLORS.SECTOR_LOGGING,
  [SectorKind.MASONRY]: COLORS.SECTOR_MASONRY,
  [SectorKind.SMITHING]: COLORS.SECTOR_SMITHING,
  [SectorKind.FARMING]: COLORS.SECTOR_FARMING,
};

export const SectorsPanel: React.FC<SectorsPanelProps> = ({ onJumpToSector }) => {
  const insets = useSafeAreaInsets();
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const workers = useGameStore((state) => state.workers);
  const sectors = useGameStore((state) => state.sectors);
  const projects = useGameStore((state) => state.projects);
  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );

  const handleJump = (sector: SectorKind) => {
    Haptics.selectionAsync().catch(() => {});
    onJumpToSector(sector);
  };

  const renderSectorCard = (sectorKind: SectorKind) => {
    const config = SECTOR_CONFIGS[sectorKind];
    const state = sectors[sectorKind];
    const accent = SECTOR_COLORS[sectorKind];

    const totalWorkers =
      (workers[config.harvesterWorker] || 0) + (workers[config.refinerWorker] || 0);
    const totalCapacity =
      CALCULATE_WORKER_CAPACITY(buildings, config.harvesterWorker) +
      CALCULATE_WORKER_CAPACITY(buildings, config.refinerWorker);

    const usedLand = CALCULATE_SECTOR_USED_LAND(buildings, sectorKind, hasVerticalUrbanization);
    const rawCap = CALCULATE_RAW_STORAGE(sectorKind, state.storageLevel);
    const refinedCap = CALCULATE_REFINED_STORAGE(sectorKind, state.storageLevel);
    const rawStock = resources[config.rawResource] || 0;
    const refinedStock = resources[config.refinedResource] || 0;

    const harvesterCount = workers[config.harvesterWorker] || 0;
    const refinerCount = workers[config.refinerWorker] || 0;
    const harvestSpeed = CALCULATE_HARVEST_SPEED(sectorKind, state.harvestingLevel);
    const dailyHarvest =
      harvesterCount * WORKER_DEFINITIONS[config.harvesterWorker].dailyResources * harvestSpeed;
    const availableRaw = rawStock + dailyHarvest;
    const refineProj = CALCULATE_REFINING_OUTPUT(
      sectorKind,
      state.refiningLevel,
      refinerCount,
      availableRaw
    );
    const isRefinedFull = refinedStock >= refinedCap;

    const effBoxStyle = refineProj.isIdle
      ? styles.effPillIdle
      : refineProj.efficiencyPercent >= 100
        ? styles.effPillFull
        : refineProj.efficiencyPercent >= 50
          ? styles.effPillPartial
          : styles.effPillLow;

    const effTextStyle = refineProj.isIdle
      ? styles.effTextIdle
      : refineProj.efficiencyPercent >= 100
        ? styles.effTextFull
        : refineProj.efficiencyPercent >= 50
          ? styles.effTextPartial
          : styles.effTextLow;

    const rawPct = Math.min(100, Math.max(0, (rawStock / rawCap) * 100));
    const refinedPct = Math.min(100, Math.max(0, (refinedStock / refinedCap) * 100));

    return (
      <TouchableOpacity
        key={sectorKind}
        style={[styles.sectorCard, { borderTopColor: accent }]}
        onPress={() => handleJump(sectorKind)}
        activeOpacity={0.8}
      >
        {/* Top Row: Identity + Jump Cue */}
        <View style={styles.cardTop}>
          <View style={styles.cardIdentity}>
            <Image source={SECTOR_ICONS[sectorKind]} style={styles.sectorIcon} />
            <Text style={[styles.sectorName, { color: accent }]}>{config.name}</Text>
          </View>

          <View style={styles.managePill}>
            <Text style={styles.manageText}>Manage</Text>
            <ChevronRight size={12} color={COLORS.PRIMARY_LIGHT} />
          </View>
        </View>

        {/* Stats Chips */}
        <View style={styles.metricsRow}>
          <View style={styles.metricChip}>
            <Users size={11} color={COLORS.SUCCESS} />
            <Text style={styles.metricText}>
              {totalWorkers}/{totalCapacity}
            </Text>
          </View>

          <View style={styles.metricChip}>
            <MapPin size={11} color={COLORS.TEXT_MUTED} />
            <Text style={styles.metricText}>
              {usedLand}/{state.landAllocated}
            </Text>
          </View>

          <View style={[styles.effPill, effBoxStyle]}>
            <Text style={[styles.effText, effTextStyle]}>
              {refineProj.isIdle ? 'Idle' : `${FORMAT_COMPACT_DECIMAL(refineProj.efficiencyPercent)}%`}
            </Text>
          </View>

          {isRefinedFull && (
            <View style={styles.fullPill}>
              <Text style={styles.fullPillText}>Full</Text>
            </View>
          )}

          <View style={styles.levelsChip}>
            <Text style={styles.levelsText}>
              H{state.harvestingLevel} · R{state.refiningLevel} · S{state.storageLevel}
            </Text>
          </View>
        </View>

        {/* Compact Storage Gauges */}
        <View style={styles.gaugesCol}>
          <View style={styles.gaugeRow}>
            <Image source={RESOURCE_IMAGES[config.rawResource]} style={styles.resMiniIcon} />
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { width: `${rawPct}%` },
                  rawPct >= 90 && styles.barFull,
                ]}
              />
            </View>
            <Text style={styles.gaugeVal}>
              {Math.floor(rawStock)}/{Math.floor(rawCap)}
            </Text>
          </View>

          <View style={styles.gaugeRow}>
            <Image source={RESOURCE_IMAGES[config.refinedResource]} style={styles.resMiniIcon} />
            <View style={styles.track}>
              <View
                style={[
                  styles.bar,
                  { width: `${refinedPct}%` },
                  refinedPct >= 90 && styles.barFull,
                ]}
              />
            </View>
            <Text style={styles.gaugeVal}>
              {Math.floor(refinedStock)}/{Math.floor(refinedCap)}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top, SPACING.SM),
          paddingRight: Math.max(insets.right, SPACING.MD),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Layers size={19} color={COLORS.GOLD} style={{ marginRight: 8 }} />
          <View>
            <Text style={styles.title}>Industrial Sectors</Text>
            <Text style={styles.subtitle}>
              Workforce, Land, Upgrades (H/R/S) &amp; Storage — tap a district to manage
            </Text>
          </View>
        </View>
      </View>

      {/* 2x2 Grid */}
      <View style={styles.grid}>
        {SECTOR_ROWS.map((pair, idx) => (
          <View key={idx} style={styles.gridRow}>
            {renderSectorCard(pair[0])}
            {renderSectorCard(pair[1])}
          </View>
        ))}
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
    paddingLeft: SPACING.MD,
    paddingBottom: SPACING.MD,
    gap: SPACING.SM,
  },
  headerRow: {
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  grid: {
    flex: 1,
    gap: SPACING.SM,
  },
  gridRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  sectorCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderTopWidth: 2,
    justifyContent: 'space-between',
    gap: SPACING.SM,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectorIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  sectorName: {
    fontSize: 14,
    fontWeight: '800',
  },
  managePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 2,
  },
  manageText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.PRIMARY_LIGHT,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
  },
  metricText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  levelsChip: {
    marginLeft: 'auto',
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
  },
  effPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  effPillIdle: {
    backgroundColor: COLORS.BACKGROUND,
    borderColor: COLORS.SURFACE_BORDER,
  },
  effPillFull: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  effPillPartial: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD_MUTED,
  },
  effPillLow: {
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
  fullPill: {
    backgroundColor: COLORS.WARNING_BG,
    borderColor: COLORS.WARNING,
    borderWidth: 1,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  fullPillText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.WARNING,
  },
  levelsText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  gaugesCol: {
    gap: 5,
  },
  gaugeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resMiniIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  track: {
    flex: 1,
    height: 6,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.FULL,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    backgroundColor: COLORS.PRIMARY,
    borderRadius: RADIUS.FULL,
  },
  barFull: {
    backgroundColor: COLORS.WARNING,
  },
  gaugeVal: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
    minWidth: 52,
    textAlign: 'right',
  },
});
