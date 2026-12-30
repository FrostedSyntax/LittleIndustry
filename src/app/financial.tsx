import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Coins, MapPin, Hammer, Users, TrendingUp, Calendar } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import {
  CALCULATE_ZONE_USED_LAND,
  CALCULATE_WORKER_CAPACITY,
  CALCULATE_ATTRACTIVENESS,
  CALCULATE_TOURIST_COUNT,
  CALCULATE_DAILY_INTEREST,
  CALCULATE_MARKET_MULTIPLIER,
  CALCULATE_RESTAURANT_INCOME,
  CALCULATE_HOTEL_INCOME,
  HAS_RESEARCHED_PROJECT,
  MARKET_HAPPINESS_BOOST,
  MARKET_ATTRACTION_BOOST,
  MARKET_SELL_BOOST_PER_BUILDING,
  BANK_INTEREST_RATE,
  BANK_INTEREST_CAP_PER_BANK,
  TAX_COLLECTION_INTERVAL_DAYS,
} from '../constants/game';
import { BUILDING_IMAGES } from '../constants/assets';
import { BuildingKind, ProjectKind, UnitKind, ZoneKind } from '../types/game';
import { useGameLoopContext } from '../context/GameLoopContext';
import { GameHeader } from '../components/game/GameHeader';
import { GameControlBar } from '../components/game/GameControlBar';
import { BuildModal } from '../components/game/modals/BuildModal';
import { HireModal } from '../components/game/modals/HireModal';
import { LandModal } from '../components/game/modals/LandModal';
import { RationsModal } from '../components/game/modals/RationsModal';

export default function FinancialScreen() {
  const insets = useSafeAreaInsets();
  const { dayProgress } = useGameLoopContext();
  const [isBuildVisible, setIsBuildVisible] = useState(false);
  const [isHireVisible, setIsHireVisible] = useState(false);
  const [isLandVisible, setIsLandVisible] = useState(false);
  const [isRationsVisible, setIsRationsVisible] = useState(false);

  const day = useGameStore((state) => state.day);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const workers = useGameStore((state) => state.workers);
  const zones = useGameStore((state) => state.zones);
  const residential = useGameStore((state) => state.residential);
  const monuments = useGameStore((state) => state.monuments);
  const projects = useGameStore((state) => state.projects);
  const dayHistory = useGameStore((state) => state.dayHistory);

  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );
  const allocatedLand = zones[ZoneKind.FINANCIAL].landAllocated;
  const usedLand = CALCULATE_ZONE_USED_LAND(
    buildings,
    ZoneKind.FINANCIAL,
    hasVerticalUrbanization
  );

  const banks = buildings[BuildingKind.BANK] || 0;
  const markets = buildings[BuildingKind.MARKET] || 0;
  const restaurants = buildings[BuildingKind.RESTAURANT] || 0;
  const hotels = buildings[BuildingKind.HOTEL] || 0;

  const chefs = workers[UnitKind.CHEF] || 0;
  const chefCap = CALCULATE_WORKER_CAPACITY(buildings, UnitKind.CHEF);

  const lastRestaurantGold = dayHistory[0]?.restaurantEarnings ?? 0;
  const attractiveness = CALCULATE_ATTRACTIVENESS(
    buildings,
    residential.residentCount,
    lastRestaurantGold,
    resources.gold,
    monuments
  );
  const tourists = CALCULATE_TOURIST_COUNT(attractiveness);

  const dailyInterest = CALCULATE_DAILY_INTEREST(resources.gold, banks);
  const marketMultiplier = CALCULATE_MARKET_MULTIPLIER(markets);
  const marketBoostPct = Math.round((marketMultiplier - 1) * 100);
  const restaurantIncome = CALCULATE_RESTAURANT_INCOME(chefs, residential.residentCount, tourists);
  const hotelIncome = CALCULATE_HOTEL_INCOME(hotels, tourists);
  const hasAutoDist = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.AUTOMATED_DISTRIBUTION
  );
  const autoSellIncome = hasAutoDist ? (dayHistory[0]?.autoSellEarnings ?? 0) : 0;
  const weeklyTaxIncome = residential.taxationUnlocked
    ? residential.taxRate * residential.residentCount
    : 0;
  const daysUntilTaxDay =
    day % TAX_COLLECTION_INTERVAL_DAYS === 0
      ? 0
      : TAX_COLLECTION_INTERVAL_DAYS - (day % TAX_COLLECTION_INTERVAL_DAYS);
  const totalDailyPassiveGold =
    dailyInterest + restaurantIncome + hotelIncome + autoSellIncome;

  const triggerAction = (fn: () => void) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    fn();
  };

  return (
    <View style={styles.container}>
      <GameHeader />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: SPACING.SM,
            paddingLeft: Math.max(insets.left, SPACING.MD),
            paddingRight: Math.max(insets.right, SPACING.MD),
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Top District Header */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Coins size={19} color={COLORS.GOLD} style={{ marginRight: 8 }} />
            <Text style={styles.title}>Financial District</Text>
            <View style={styles.landPill}>
              <MapPin size={12} color={COLORS.TEXT_MUTED} />
              <Text style={styles.landText}>
                Land: <Text style={styles.bold}>{usedLand}</Text> / {allocatedLand}
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            {marketBoostPct > 0 && (
              <View style={styles.boostPill}>
                <Text style={styles.boostText}>+{marketBoostPct}% Sell Prices</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.expandLandBtn}
              onPress={() => triggerAction(() => setIsLandVisible(true))}
              activeOpacity={0.8}
            >
              <Text style={styles.expandLandBtnText}>+ Expand Land</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Two-Column Landscape Layout */}
        <View style={styles.columns}>
          {/* Left Column: 3 Financial Institutions */}
          <View style={styles.leftCol}>
            {/* City Bank */}
            <View style={styles.instCard}>
              <Image source={BUILDING_IMAGES[BuildingKind.BANK]} style={styles.instImg} />
              <View style={styles.instBody}>
                <View style={styles.instTitleRow}>
                  <Text style={styles.instName}>City Bank</Text>
                  <Text style={styles.instBadge}>{banks} Built</Text>
                </View>
                <Text style={styles.instSub}>
                  {(BANK_INTEREST_RATE * 100).toFixed(2)}% daily interest (max {BANK_INTEREST_CAP_PER_BANK}G/bank)
                </Text>
                <View style={styles.instFooterRow}>
                  <Text style={styles.instMetricGold}>+{dailyInterest.toFixed(1)}G / day</Text>
                  {residential.taxationUnlocked ? (
                    <Text style={styles.taxUnlockedBadge}>Taxation Active</Text>
                  ) : banks > 0 ? (
                    <Text style={styles.taxUnlockedBadge}>Taxation Research Ready</Text>
                  ) : null}
                </View>
              </View>
            </View>

            {/* Grand Market */}
            <View style={styles.instCard}>
              <Image source={BUILDING_IMAGES[BuildingKind.MARKET]} style={styles.instImg} />
              <View style={styles.instBody}>
                <View style={styles.instTitleRow}>
                  <Text style={styles.instName}>Grand Market</Text>
                  <Text style={styles.instBadge}>{markets} Built</Text>
                </View>
                <Text style={styles.instSub}>
                  +{Math.round(MARKET_SELL_BOOST_PER_BUILDING * 100)}% resource sell price · +{MARKET_HAPPINESS_BOOST}% Happy · +{MARKET_ATTRACTION_BOOST} Attract
                </Text>
                <View style={styles.instFooterRow}>
                  <Text style={styles.instMetricGreen}>
                    {marketBoostPct > 0 ? `+${marketBoostPct}% Sell Boost` : 'No Boost Yet'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Restaurant */}
            <View style={styles.instCard}>
              <Image source={BUILDING_IMAGES[BuildingKind.RESTAURANT]} style={styles.instImg} />
              <View style={styles.instBody}>
                <View style={styles.instTitleRow}>
                  <Text style={styles.instName}>Restaurant</Text>
                  <Text style={styles.instBadge}>{restaurants} Built</Text>
                </View>
                <Text style={styles.instSub}>
                  Chefs: <Text style={styles.bold}>{chefs} / {chefCap}</Text> · Scales with Residents &amp; Tourists
                </Text>
                <View style={styles.instFooterRow}>
                  <Text style={styles.instMetricGold}>+{restaurantIncome.toFixed(1)}G / day</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Right Column: Daily Passive Revenue, Weekly Taxes & Actions */}
          <View style={styles.rightCol}>
            <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <TrendingUp size={15} color={COLORS.GOLD} style={{ marginRight: 6 }} />
                <Text style={styles.summaryTitle}>Daily Passive Revenue</Text>
              </View>

              <View style={styles.revenueRow}>
                <Text style={styles.revenueLabel}>Bank Interest</Text>
                <Text style={styles.revenueVal}>+{dailyInterest.toFixed(1)}G</Text>
              </View>

              <View style={styles.revenueRow}>
                <Text style={styles.revenueLabel}>Restaurant Dining</Text>
                <Text style={styles.revenueVal}>+{restaurantIncome.toFixed(1)}G</Text>
              </View>

              <View style={styles.revenueRow}>
                <Text style={styles.revenueLabel}>Hotel Tourism</Text>
                <Text style={styles.revenueVal}>+{hotelIncome.toFixed(1)}G</Text>
              </View>

              {hasAutoDist && (
                <View style={styles.revenueRow}>
                  <Text style={styles.revenueLabel}>Automated Distribution</Text>
                  <Text style={styles.revenueVal}>+{autoSellIncome.toFixed(1)}G</Text>
                </View>
              )}

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Total Daily Gold</Text>
                <Text style={styles.totalVal}>+{totalDailyPassiveGold.toFixed(1)}G / day</Text>
              </View>

              {allocatedLand === 0 && (
                <Text style={styles.landHint}>
                  Expand Financial land (95G/plot) to start building Banks, Markets, and Restaurants.
                </Text>
              )}
            </View>

            {/* Separate Weekly Tax Revenue Card */}
            <View style={styles.weeklyCard}>
              <View style={styles.weeklyHeader}>
                <View style={styles.weeklyHeaderLeft}>
                  <Calendar size={14} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 6 }} />
                  <Text style={styles.summaryTitle}>Weekly Tax Revenue</Text>
                </View>
                {residential.taxationUnlocked ? (
                  <View style={styles.taxCyclePill}>
                    <Text style={styles.taxCycleText}>
                      {daysUntilTaxDay === 0 ? 'Due Today' : `In ${daysUntilTaxDay}d`}
                    </Text>
                  </View>
                ) : (
                  <View style={styles.taxLockedPill}>
                    <Text style={styles.taxLockedPillText}>Locked</Text>
                  </View>
                )}
              </View>

              {residential.taxationUnlocked ? (
                <View style={styles.weeklyBodyRow}>
                  <Text style={styles.revenueLabel}>
                    {residential.residentCount} residents × {residential.taxRate}G (every{' '}
                    {TAX_COLLECTION_INTERVAL_DAYS}d)
                  </Text>
                  <Text style={styles.weeklyVal}>+{weeklyTaxIncome.toFixed(0)}G / wk</Text>
                </View>
              ) : (
                <Text style={styles.landHint}>
                  Build a City Bank and research Taxation to collect weekly resident taxes.
                </Text>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.buildAction]}
                onPress={() => triggerAction(() => setIsBuildVisible(true))}
                activeOpacity={0.8}
              >
                <Hammer size={15} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Build</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.hireAction]}
                onPress={() => triggerAction(() => setIsHireVisible(true))}
                activeOpacity={0.8}
              >
                <Users size={15} color={COLORS.TEXT_MAIN} />
                <Text style={styles.actionBtnText}>Hire Chefs</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <GameControlBar
        dayProgress={dayProgress}
        onOpenRationsModal={() => setIsRationsVisible(true)}
      />

      {/* Modals scoped to Financial Zone */}
      <BuildModal
        visible={isBuildVisible}
        zoneKind={ZoneKind.FINANCIAL}
        onClose={() => setIsBuildVisible(false)}
        onOpenLandModal={() => {
          setIsBuildVisible(false);
          setIsLandVisible(true);
        }}
      />

      <HireModal
        visible={isHireVisible}
        zoneKind={ZoneKind.FINANCIAL}
        onClose={() => setIsHireVisible(false)}
        onOpenBuildModal={() => {
          setIsHireVisible(false);
          setIsBuildVisible(true);
        }}
      />

      <LandModal
        visible={isLandVisible}
        zoneKind={ZoneKind.FINANCIAL}
        onClose={() => setIsLandVisible(false)}
      />

      <RationsModal
        visible={isRationsVisible}
        onClose={() => setIsRationsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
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
    gap: SPACING.SM,
  },
  title: {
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
  bold: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  boostPill: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
  },
  boostText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
  goldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  goldText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
    marginLeft: 4,
  },
  pillIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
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
  leftCol: {
    flex: 1.3,
    gap: SPACING.SM,
  },
  rightCol: {
    flex: 1,
    gap: SPACING.SM,
    justifyContent: 'space-between',
  },
  instCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: SPACING.SM,
  },
  instImg: {
    width: '18%',
    minWidth: 48,
    maxWidth: 88,
    aspectRatio: 1,
    resizeMode: 'contain',
  },
  instBody: {
    flex: 1,
    gap: 3,
  },
  instTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  instName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  instBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  instSub: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
  },
  instFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  instMetricGold: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  instMetricGreen: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.SUCCESS,
  },
  taxUnlockedBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.SUCCESS,
    backgroundColor: COLORS.SUCCESS_BG,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 6,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  summaryTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  revenueRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_DIVIDER,
  },
  revenueLabel: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  revenueVal: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
    borderRadius: RADIUS.MD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 7,
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  totalVal: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  landHint: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    marginTop: 2,
  },
  weeklyCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 5,
  },
  weeklyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  taxCyclePill: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_LIGHT,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  taxCycleText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.PRIMARY_LIGHT,
  },
  taxLockedPill: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  taxLockedPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_SUBTLE,
  },
  weeklyBodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weeklyVal: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 11,
    borderRadius: RADIUS.MD,
    gap: 6,
  },
  buildAction: {
    backgroundColor: COLORS.ACTION_BUILD,
  },
  hireAction: {
    backgroundColor: COLORS.ACTION_HIRE,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
});
