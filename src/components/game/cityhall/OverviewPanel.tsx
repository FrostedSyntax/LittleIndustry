import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Users,
  Building,
  RotateCcw,
  Trophy,
  Skull,
  Hammer,
  Package,
  Sparkles,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { OverviewIcon } from '../OverviewIcon';
import {
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_ZONE_USED_LAND,
  CALCULATE_ATTRACTIVENESS,
  HAS_RESEARCHED_PROJECT,
} from '../../../constants/game';
import { ProjectKind, ResourceKind, SectorKind, ZoneKind } from '../../../types/game';

export const OverviewPanel: React.FC = () => {
  const insets = useSafeAreaInsets();
  const day = useGameStore((state) => state.day);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const workers = useGameStore((state) => state.workers);
  const sectors = useGameStore((state) => state.sectors);
  const zones = useGameStore((state) => state.zones);
  const residential = useGameStore((state) => state.residential);
  const monuments = useGameStore((state) => state.monuments);
  const projects = useGameStore((state) => state.projects);
  const dayHistory = useGameStore((state) => state.dayHistory);
  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );
  const lifetimeStats = useGameStore((state) => state.lifetimeStats);
  const resetGame = useGameStore((state) => state.resetGame);

  const lastRestaurantGold = dayHistory[0]?.restaurantEarnings ?? 0;
  const attractiveness = CALCULATE_ATTRACTIVENESS(
    buildings,
    residential.residentCount,
    lastRestaurantGold,
    resources.gold,
    monuments
  );

  const totalBuildings = Object.values(buildings).reduce((acc, count) => acc + count, 0);
  const totalWorkers = Object.values(workers).reduce((acc, count) => acc + count, 0);
  const totalLand =
    Object.values(sectors).reduce((acc, s) => acc + s.landAllocated, 0) +
    zones[ZoneKind.RESIDENTIAL].landAllocated +
    zones[ZoneKind.FINANCIAL].landAllocated;
  const totalUsedLand =
    (Object.values(SectorKind) as SectorKind[]).reduce(
      (acc, kind) => acc + CALCULATE_SECTOR_USED_LAND(buildings, kind, hasVerticalUrbanization),
      0
    ) +
    CALCULATE_ZONE_USED_LAND(buildings, ZoneKind.RESIDENTIAL, hasVerticalUrbanization) +
    CALCULATE_ZONE_USED_LAND(buildings, ZoneKind.FINANCIAL, hasVerticalUrbanization);

  const handleReset = () => {
    Alert.alert(
      'Found New City?',
      'Are you sure you want to resign as Mayor and start a brand new city? All existing progress and lifetime records will be cleared.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset City',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            resetGame();
          },
        },
      ]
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
      {/* Header Row with Reset City */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <OverviewIcon size={22} color={COLORS.GOLD} style={{ marginRight: 8 }} />
          <View>
            <Text style={styles.title}>City Hall Overview</Text>
            <Text style={styles.subtitle}>Mayor&apos;s Office &amp; Lifetime Records</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.8}>
          <RotateCcw size={13} color={COLORS.DANGER} style={{ marginRight: 5 }} />
          <Text style={styles.resetBtnText}>Reset City</Text>
        </TouchableOpacity>
      </View>

      {/* Current City KPIs Grid */}
      <View style={styles.kpiGrid}>
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Day of Reign
            </Text>
            <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit>
              {day}
            </Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Treasury
            </Text>
            <View style={styles.kpiValRow}>
              <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.kpiIcon} />
              <Text
                style={[styles.kpiVal, { color: COLORS.GOLD }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {Math.floor(resources.gold)}
              </Text>
            </View>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Buildings
            </Text>
            <View style={styles.kpiValRow}>
              <Building size={14} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 4 }} />
              <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit>
                {totalBuildings}
              </Text>
            </View>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Land Used
            </Text>
            <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit>
              {totalUsedLand}/{totalLand}
            </Text>
          </View>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Workforce
            </Text>
            <View style={styles.kpiValRow}>
              <Users size={14} color={COLORS.SUCCESS} style={{ marginRight: 4 }} />
              <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit>
                {totalWorkers}
              </Text>
            </View>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Residents
            </Text>
            <View style={styles.kpiValRow}>
              <Users size={14} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 4 }} />
              <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit>
                {residential.residentCount}
              </Text>
            </View>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiLabel} numberOfLines={1} adjustsFontSizeToFit>
              Attractiveness
            </Text>
            <View style={styles.kpiValRow}>
              <Sparkles size={14} color={COLORS.GOLD} style={{ marginRight: 4 }} />
              <Text
                style={[styles.kpiVal, { color: COLORS.GOLD }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {attractiveness.toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Lifetime Statistics Card */}
      <View style={styles.lifetimeCard}>
        <View style={styles.sectionHeaderRow}>
          <Trophy size={15} color={COLORS.GOLD} style={{ marginRight: 6 }} />
          <Text style={styles.sectionTitle}>Lifetime City Records</Text>
        </View>

        <View style={styles.recordsGrid}>
          {/* Row 1 */}
          <View style={styles.recordsRow}>
            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Total Gold Earned</Text>
              <View style={styles.recordValRow}>
                <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.miniIcon} />
                <Text style={[styles.recordVal, { color: COLORS.GOLD }]}>
                  {Math.floor(lifetimeStats.totalGoldEarned)}
                </Text>
              </View>
            </View>

            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Peak Treasury</Text>
              <View style={styles.recordValRow}>
                <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.miniIcon} />
                <Text style={styles.recordVal}>{Math.floor(lifetimeStats.peakGold)}</Text>
              </View>
            </View>

            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Raw Harvested</Text>
              <View style={styles.recordValRow}>
                <Package size={13} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 4 }} />
                <Text style={styles.recordVal}>{Math.floor(lifetimeStats.totalRawProduced)}</Text>
              </View>
            </View>

            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Goods Refined</Text>
              <View style={styles.recordValRow}>
                <Package size={13} color={COLORS.SUCCESS} style={{ marginRight: 4 }} />
                <Text style={styles.recordVal}>
                  {Math.floor(lifetimeStats.totalRefinedProduced)}
                </Text>
              </View>
            </View>
          </View>

          {/* Row 2 */}
          <View style={styles.recordsRow}>
            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Buildings Built</Text>
              <View style={styles.recordValRow}>
                <Hammer size={13} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 4 }} />
                <Text style={styles.recordVal}>{lifetimeStats.totalBuildingsConstructed}</Text>
              </View>
            </View>

            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Workers Hired</Text>
              <View style={styles.recordValRow}>
                <Users size={13} color={COLORS.SUCCESS} style={{ marginRight: 4 }} />
                <Text style={styles.recordVal}>{lifetimeStats.totalWorkersHired}</Text>
              </View>
            </View>

            <View style={styles.recordBox}>
              <Text style={styles.recordLabel}>Peak Workforce / Res</Text>
              <View style={styles.recordValRow}>
                <Users size={13} color={COLORS.GOLD} style={{ marginRight: 4 }} />
                <Text style={styles.recordVal}>
                  {lifetimeStats.peakWorkforce} / {lifetimeStats.peakResidents}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.recordBox,
                lifetimeStats.totalWorkerDeaths > 0 && styles.recordBoxDanger,
              ]}
            >
              <Text style={styles.recordLabel}>Starvation Deaths</Text>
              <View style={styles.recordValRow}>
                <Skull
                  size={13}
                  color={lifetimeStats.totalWorkerDeaths > 0 ? COLORS.DANGER : COLORS.TEXT_SUBTLE}
                  style={{ marginRight: 4 }}
                />
                <Text
                  style={[
                    styles.recordVal,
                    lifetimeStats.totalWorkerDeaths > 0 && { color: COLORS.DANGER },
                  ]}
                >
                  {lifetimeStats.totalWorkerDeaths}
                </Text>
              </View>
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
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.DANGER_BG,
    borderWidth: 1,
    borderColor: COLORS.DANGER,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
  },
  resetBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  kpiGrid: {
    gap: SPACING.SM,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  kpiLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    marginBottom: 3,
  },
  kpiValRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kpiIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
    marginRight: 4,
  },
  kpiVal: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  lifetimeCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: SPACING.SM,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  recordsGrid: {
    flex: 1,
    gap: SPACING.SM,
  },
  recordsRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  recordBox: {
    flex: 1,
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'center',
  },
  recordBoxDanger: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  recordLabel: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
    marginBottom: 4,
  },
  recordValRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  miniIcon: {
    width: 13,
    height: 13,
    resizeMode: 'contain',
    marginRight: 4,
  },
  recordVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
});
