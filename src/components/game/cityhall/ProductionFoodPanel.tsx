import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, Utensils, AlertTriangle, CheckCircle2 } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  SECTOR_CONFIGS,
  WORKER_DEFINITIONS,
  CALCULATE_HARVEST_SPEED,
  CALCULATE_REFINING_OUTPUT,
  CALCULATE_WORKER_FOOD_NEEDED,
  HAS_RESEARCHED_PROJECT,
  RESIDENT_NEEDED_FOOD,
} from '../../../constants/game';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { ProjectKind, ResourceKind, SectorKind, UnitKind } from '../../../types/game';

interface ProductionFoodPanelProps {
  onOpenRationsModal: () => void;
}

const SECTORS_ORDER: SectorKind[] = [
  SectorKind.LOGGING,
  SectorKind.MASONRY,
  SectorKind.SMITHING,
  SectorKind.FARMING,
];

export const ProductionFoodPanel: React.FC<ProductionFoodPanelProps> = ({
  onOpenRationsModal,
}) => {
  const insets = useSafeAreaInsets();
  const resources = useGameStore((state) => state.resources);
  const workers = useGameStore((state) => state.workers);
  const workerHunger = useGameStore((state) => state.workerHunger);
  const sectors = useGameStore((state) => state.sectors);
  const residential = useGameStore((state) => state.residential);
  const projects = useGameStore((state) => state.projects);
  const dayHistory = useGameStore((state) => state.dayHistory);
  const hasNutrientOpt = HAS_RESEARCHED_PROJECT(projects, ProjectKind.NUTRIENT_OPTIMIZATION);

  const lastDay = dayHistory.length > 0 ? dayHistory[0] : null;

  // Build daily expected vs actual rows for all 8 produced resources
  const productionRows = SECTORS_ORDER.flatMap((sectorKind) => {
    const config = SECTOR_CONFIGS[sectorKind];
    const sectorState = sectors[sectorKind];
    const harvestWorker = WORKER_DEFINITIONS[config.harvesterWorker];
    const refineWorker = WORKER_DEFINITIONS[config.refinerWorker];

    const harvestSpeed = CALCULATE_HARVEST_SPEED(sectorKind, sectorState.harvestingLevel);

    const harvesterCount = workers[harvestWorker.kind] || 0;
    const refinerCount = workers[refineWorker.kind] || 0;

    const expectedRaw = harvesterCount * harvestWorker.dailyResources * harvestSpeed;
    const availableRaw = resources[config.rawResource] + expectedRaw;
    const refineProj = CALCULATE_REFINING_OUTPUT(
      sectorKind,
      sectorState.refiningLevel,
      refinerCount,
      availableRaw
    );
    const expectedRefined = refineProj.refinedProduced;

    let actualRaw: number | null = null;
    let actualRefined: number | null = null;

    if (lastDay) {
      if (sectorKind === SectorKind.LOGGING) {
        actualRaw = lastDay.woodHarvested;
        actualRefined = lastDay.planksCreated;
      } else if (sectorKind === SectorKind.MASONRY) {
        actualRaw = lastDay.stoneHarvested;
        actualRefined = lastDay.bricksCreated;
      } else if (sectorKind === SectorKind.SMITHING) {
        actualRaw = lastDay.metalHarvested;
        actualRefined = lastDay.beamsCreated;
      } else if (sectorKind === SectorKind.FARMING) {
        actualRaw = lastDay.cropsGrown;
        actualRefined = lastDay.foodProduced;
      }
    }

    return [
      {
        resource: config.rawResource,
        label: config.rawResource.charAt(0).toUpperCase() + config.rawResource.slice(1),
        expected: expectedRaw,
        actual: actualRaw,
        isRefined: false,
      },
      {
        resource: config.refinedResource,
        label: config.refinedResource.charAt(0).toUpperCase() + config.refinedResource.slice(1),
        expected: expectedRefined,
        actual: actualRefined,
        isRefined: true,
      },
    ];
  });

  // Food demand vs supply calculations (workers + residents)
  const workerFoodDemand = (Object.keys(WORKER_DEFINITIONS) as UnitKind[]).reduce((acc, kind) => {
    const count = workers[kind] || 0;
    return acc + count * CALCULATE_WORKER_FOOD_NEEDED(kind, hasNutrientOpt);
  }, 0);
  const residentFoodDemand = residential.residentCount * RESIDENT_NEEDED_FOOD;
  const dailyFoodDemand = workerFoodDemand + residentFoodDemand;
  const residentDemandPct =
    dailyFoodDemand > 0 ? Math.round((residentFoodDemand / dailyFoodDemand) * 100) : 0;
  const workerDemandPct = dailyFoodDemand > 0 ? 100 - residentDemandPct : 0;

  const farmingRow = productionRows.find((r) => r.resource === ResourceKind.FOOD);
  const expectedFoodSupply = farmingRow ? farmingRow.expected : 0;
  const netFoodPerDay = expectedFoodSupply - dailyFoodDemand;
  const totalEdibles = resources.food + resources.rations;

  const runwayDays =
    netFoodPerDay >= 0
      ? null
      : Math.max(0, Math.floor(totalEdibles / Math.abs(netFoodPerDay)));

  const starvingRoles = (Object.keys(WORKER_DEFINITIONS) as UnitKind[]).filter(
    (kind) => (workers[kind] || 0) > 0 && (workerHunger[kind] || 0) > 0
  );

  const isFoodUrgent =
    starvingRoles.length > 0 ||
    residential.residentHunger > 0 ||
    (runwayDays !== null && runwayDays <= 3) ||
    totalEdibles <= 10;

  // 7-day net food surplus/deficit data (chronological left-to-right)
  const recentSevenDays = dayHistory.slice(0, 7).reverse();
  const maxAbsNet = recentSevenDays.reduce((maxVal, entry) => {
    const net = Math.abs(entry.foodProduced - entry.foodConsumed);
    return Math.max(maxVal, net);
  }, 1);

  const handleOpenRations = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onOpenRationsModal();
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
          <Activity size={19} color={COLORS.GOLD} style={{ marginRight: 8 }} />
          <View>
            <Text style={styles.title}>Production &amp; Food Balance</Text>
            <Text style={styles.subtitle}>Daily Expected Rates, Last-Day Output &amp; Food Runway</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.rationsBtn, isFoodUrgent && styles.rationsBtnUrgent]}
          onPress={handleOpenRations}
          activeOpacity={0.8}
        >
          <Utensils size={13} color={isFoodUrgent ? COLORS.DANGER : COLORS.GOLD} />
          <Text style={[styles.rationsBtnText, isFoodUrgent && { color: COLORS.DANGER }]}>
            Buy Rations
          </Text>
        </TouchableOpacity>
      </View>

      {/* Two-Column Body */}
      <View style={styles.columns}>
        {/* Left Column: Daily Production Table */}
        <View style={styles.leftCol}>
          <View style={styles.card}>
            <View style={styles.tableHeader}>
              <Text style={[styles.colHeader, { flex: 1.4 }]}>RESOURCE</Text>
              <Text style={[styles.colHeader, styles.alignRight]}>EXPECTED/D</Text>
              <Text style={[styles.colHeader, styles.alignRight]}>LAST DAY</Text>
            </View>

            {productionRows.map((row) => (
              <View key={row.resource} style={styles.tableRow}>
                <View style={styles.resCell}>
                  <Image source={RESOURCE_IMAGES[row.resource]} style={styles.resIcon} />
                  <Text
                    style={[styles.resName, row.isRefined && styles.resNameRefined]}
                    numberOfLines={1}
                  >
                    {row.label}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.numCell,
                    row.expected > 0 ? styles.numPositive : styles.numMuted,
                  ]}
                >
                  +{row.expected.toFixed(1)}
                </Text>

                <Text style={[styles.numCell, styles.numMuted]}>
                  {row.actual !== null ? `+${row.actual.toFixed(1)}` : '—'}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Right Column: Food Balance + 7-Day Net Bar Chart */}
        <View style={styles.rightCol}>
          {/* Food Security Card */}
          <View style={styles.card}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>Food Security</Text>
              <View
                style={[
                  styles.runwayBadge,
                  runwayDays === null
                    ? styles.runwaySafe
                    : runwayDays <= 3
                      ? styles.runwayDanger
                      : styles.runwayWarn,
                ]}
              >
                <Text
                  style={[
                    styles.runwayText,
                    runwayDays === null
                      ? { color: COLORS.SUCCESS }
                      : runwayDays <= 3
                        ? { color: COLORS.DANGER }
                        : { color: COLORS.GOLD },
                  ]}
                >
                  {runwayDays === null ? 'Sustainable' : `~${runwayDays}d Runway`}
                </Text>
              </View>
            </View>

            <View style={styles.foodStatsRow}>
              <View style={styles.foodStatBox}>
                <Text style={styles.foodStatLabel}>Supply/d</Text>
                <Text style={[styles.foodStatVal, { color: COLORS.SUCCESS }]}>
                  +{expectedFoodSupply.toFixed(1)}
                </Text>
              </View>

              <View style={styles.foodStatBox}>
                <Text style={styles.foodStatLabel}>Demand/d</Text>
                <Text style={[styles.foodStatVal, { color: COLORS.WARNING }]}>
                  -{dailyFoodDemand.toFixed(1)}
                </Text>
              </View>

              <View style={styles.foodStatBox}>
                <Text style={styles.foodStatLabel}>Net/d</Text>
                <Text
                  style={[
                    styles.foodStatVal,
                    { color: netFoodPerDay >= 0 ? COLORS.SUCCESS : COLORS.DANGER },
                  ]}
                >
                  {netFoodPerDay >= 0 ? '+' : ''}
                  {netFoodPerDay.toFixed(1)}
                </Text>
              </View>

              <View style={styles.foodStatBox}>
                <Text style={styles.foodStatLabel}>Stockpile</Text>
                <Text style={styles.foodStatVal}>{Math.floor(totalEdibles)}</Text>
              </View>
            </View>

            {/* Hunger Status Banner */}
            {starvingRoles.length > 0 ? (
              <View style={styles.hungerAlertBox}>
                <AlertTriangle size={14} color={COLORS.DANGER} style={{ marginRight: 6 }} />
                <Text style={styles.hungerAlertText} numberOfLines={2}>
                  Starving:{' '}
                  {starvingRoles
                    .map((k) => `${WORKER_DEFINITIONS[k].name} (${workerHunger[k]}/3)`)
                    .join(', ')}
                </Text>
              </View>
            ) : (
              <View style={styles.fedBox}>
                <CheckCircle2 size={14} color={COLORS.SUCCESS} style={{ marginRight: 6 }} />
                <Text style={styles.fedText}>
                  All workers fed • {Math.floor(resources.food)} fresh,{' '}
                  {Math.floor(resources.rations)} rations
                </Text>
              </View>
            )}

            {/* Demand Breakdown: Residents vs Workers */}
            <Text style={styles.demandBreakdownText}>
              Consumption: Residents{' '}
              <Text style={styles.demandBreakdownVal}>
                {residentFoodDemand.toFixed(1)}/d ({residentDemandPct}%)
              </Text>{' '}
              • Workers{' '}
              <Text style={styles.demandBreakdownVal}>
                {workerFoodDemand.toFixed(1)}/d ({workerDemandPct}%)
              </Text>
            </Text>
          </View>

          {/* 7-Day Net Food Surplus/Deficit Bar Chart */}
          <View style={[styles.card, styles.chartCard]}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>7-Day Net Food Balance</Text>
              <Text style={styles.chartLegend}>+Surplus / −Deficit</Text>
            </View>

            {recentSevenDays.length === 0 ? (
              <View style={styles.emptyChart}>
                <Text style={styles.emptyChartText}>
                  Complete Day 1 to view net food history.
                </Text>
              </View>
            ) : (
              <View style={styles.chartArea}>
                {recentSevenDays.map((entry) => {
                  const net = entry.foodProduced - entry.foodConsumed;
                  const isPositive = net >= 0;
                  const heightPercent = Math.max(
                    net === 0 ? 4 : 12,
                    Math.round((Math.abs(net) / maxAbsNet) * 100)
                  );

                  return (
                    <View key={entry.day} style={styles.barColumn}>
                      <Text
                        style={[
                          styles.barValLabel,
                          { color: isPositive ? COLORS.SUCCESS : COLORS.DANGER },
                        ]}
                      >
                        {isPositive ? '+' : ''}
                        {net.toFixed(0)}
                      </Text>

                      {/* Upper half (positive bars) */}
                      <View style={styles.barHalfUpper}>
                        {isPositive && (
                          <View
                            style={[
                              styles.barFillUpper,
                              { height: `${heightPercent}%` },
                            ]}
                          />
                        )}
                      </View>

                      {/* Zero baseline */}
                      <View style={styles.zeroLine} />

                      {/* Lower half (negative bars) */}
                      <View style={styles.barHalfLower}>
                        {!isPositive && (
                          <View
                            style={[
                              styles.barFillLower,
                              { height: `${heightPercent}%` },
                            ]}
                          />
                        )}
                      </View>

                      <Text style={styles.barDayLabel}>D{entry.day}</Text>
                    </View>
                  );
                })}
              </View>
            )}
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
  rationsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
  },
  rationsBtnUrgent: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  rationsBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  columns: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  leftCol: {
    flex: 1.05,
  },
  rightCol: {
    flex: 1.15,
    gap: SPACING.SM,
  },
  card: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 6,
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_BORDER,
  },
  colHeader: {
    flex: 1,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: COLORS.TEXT_SUBTLE,
  },
  alignRight: {
    textAlign: 'right',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_DIVIDER,
  },
  resCell: {
    flex: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
  },
  resName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  resNameRefined: {
    color: COLORS.TEXT_MAIN,
    fontWeight: '700',
  },
  numCell: {
    flex: 1,
    textAlign: 'right',
    fontSize: 11,
    fontWeight: '700',
  },
  numPositive: {
    color: COLORS.SUCCESS,
  },
  numMuted: {
    color: COLORS.TEXT_MUTED,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  runwayBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  runwaySafe: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  runwayWarn: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD_MUTED,
  },
  runwayDanger: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  runwayText: {
    fontSize: 10,
    fontWeight: '700',
  },
  foodStatsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  foodStatBox: {
    flex: 1,
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.SM,
    paddingVertical: 5,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  foodStatLabel: {
    fontSize: 9,
    color: COLORS.TEXT_SUBTLE,
    marginBottom: 2,
  },
  foodStatVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  hungerAlertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.DANGER_BG,
    borderWidth: 1,
    borderColor: COLORS.DANGER,
    borderRadius: RADIUS.SM,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 5,
  },
  hungerAlertText: {
    flex: 1,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  fedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.SM,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 5,
  },
  fedText: {
    flex: 1,
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
  },
  demandBreakdownText: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    textAlign: 'center',
  },
  demandBreakdownVal: {
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
  },
  chartCard: {
    flex: 1,
    justifyContent: 'space-between',
  },
  chartLegend: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
  },
  emptyChart: {
    flex: 1,
    minHeight: 72,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
  },
  emptyChartText: {
    fontSize: 11,
    color: COLORS.TEXT_SUBTLE,
  },
  chartArea: {
    flex: 1,
    minHeight: 82,
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    gap: 4,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
  },
  barValLabel: {
    fontSize: 9,
    fontWeight: '700',
    marginBottom: 2,
  },
  barHalfUpper: {
    flex: 1,
    width: '65%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFillUpper: {
    width: '100%',
    backgroundColor: COLORS.SUCCESS,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  zeroLine: {
    width: '100%',
    height: 1,
    backgroundColor: COLORS.SURFACE_BORDER,
  },
  barHalfLower: {
    flex: 1,
    width: '65%',
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  barFillLower: {
    width: '100%',
    backgroundColor: COLORS.DANGER,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
  },
  barDayLabel: {
    fontSize: 9,
    color: COLORS.TEXT_SUBTLE,
    marginTop: 2,
  },
});
