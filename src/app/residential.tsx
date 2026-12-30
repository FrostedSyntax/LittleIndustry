import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, MapPin, Hammer, Users, Minus, Plus, Lock, Smile } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import {
  BUILDING_DEFINITIONS,
  CALCULATE_ZONE_USED_LAND,
  CALCULATE_WORKER_CAPACITY,
  CALCULATE_RESIDENT_CAPACITY,
  CALCULATE_HAPPINESS,
  CALCULATE_AMENITY_HAPPINESS_BOOST,
  CALCULATE_TAX_HAPPINESS_PENALTY,
  CALCULATE_ATTRACTIVENESS,
  CALCULATE_TOURIST_COUNT,
  CALCULATE_HOTEL_INCOME,
  CALCULATE_RESIDENT_DELTA,
  HAS_RESEARCHED_PROJECT,
  PARK_HAPPINESS_BOOST,
  PARK_ATTRACTION_BOOST,
  MAX_AMENITY_HAPPINESS_BOOST,
  APARTMENT_RESIDENT_LIMIT,
  MIN_TAX_RATE,
  MAX_TAX_RATE,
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

export default function ResidentialScreen() {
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
  const setTaxRate = useGameStore((state) => state.setTaxRate);

  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );
  const allocatedLand = zones[ZoneKind.RESIDENTIAL].landAllocated;
  const usedLand = CALCULATE_ZONE_USED_LAND(
    buildings,
    ZoneKind.RESIDENTIAL,
    hasVerticalUrbanization
  );

  const houses = buildings[BuildingKind.HOUSE] || 0;
  const apartments = buildings[BuildingKind.APARTMENT] || 0;
  const parks = buildings[BuildingKind.PARK] || 0;
  const hotels = buildings[BuildingKind.HOTEL] || 0;

  const landlords = workers[UnitKind.LANDLORD] || 0;
  const landlordCap = CALCULATE_WORKER_CAPACITY(buildings, UnitKind.LANDLORD);

  const residentCap = CALCULATE_RESIDENT_CAPACITY(buildings, workers);
  const happiness = CALCULATE_HAPPINESS(
    buildings,
    residential.residentHunger,
    residential.taxRate,
    residential.taxationUnlocked
  );
  const lastRestaurantGold = dayHistory[0]?.restaurantEarnings ?? 0;
  const attractiveness = CALCULATE_ATTRACTIVENESS(
    buildings,
    residential.residentCount,
    lastRestaurantGold,
    resources.gold,
    monuments
  );
  const tourists = CALCULATE_TOURIST_COUNT(attractiveness);
  const hotelIncome = CALCULATE_HOTEL_INCOME(hotels, tourists);
  const dailyResidentDelta = CALCULATE_RESIDENT_DELTA(
    happiness,
    residential.residentCount,
    residentCap
  );

  const weeklyTaxRevenue = residential.taxationUnlocked
    ? residential.taxRate * residential.residentCount
    : 0;
  const taxDayRemainder = day % TAX_COLLECTION_INTERVAL_DAYS;
  const daysUntilTax =
    taxDayRemainder === 0 ? 0 : TAX_COLLECTION_INTERVAL_DAYS - taxDayRemainder;
  const taxPenalty = residential.taxationUnlocked
    ? CALCULATE_TAX_HAPPINESS_PENALTY(residential.taxRate)
    : 0;
  const amenityBoost = CALCULATE_AMENITY_HAPPINESS_BOOST(buildings);

  const happinessColor =
    happiness >= 75 ? COLORS.SUCCESS : happiness >= 45 ? COLORS.GOLD : COLORS.DANGER;

  const handleAdjustTax = (delta: number) => {
    Haptics.selectionAsync().catch(() => {});
    setTaxRate(residential.taxRate + delta);
  };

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
            <Home size={19} color={COLORS.SUCCESS} style={{ marginRight: 8 }} />
            <Text style={styles.title}>Residential District</Text>
            <View style={styles.landPill}>
              <MapPin size={12} color={COLORS.TEXT_MUTED} />
              <Text style={styles.landText}>
                Land: <Text style={styles.bold}>{usedLand}</Text> / {allocatedLand}
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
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
          {/* Left Column: 2x2 Residential Buildings Grid */}
          <View style={styles.leftCol}>
            <View style={styles.buildingRow}>
              {/* House */}
              <View style={styles.buildingCard}>
                <View style={styles.buildingTop}>
                  <Image source={BUILDING_IMAGES[BuildingKind.HOUSE]} style={styles.buildingImg} />
                  <View style={styles.buildingInfo}>
                    <Text style={styles.buildingName}>House</Text>
                    <Text style={styles.buildingBadge}>{houses} Built</Text>
                  </View>
                </View>
                <Text style={styles.buildingStat}>
                  Provides <Text style={styles.bold}>{houses * BUILDING_DEFINITIONS[BuildingKind.HOUSE].unitLimit}</Text> resident rooms
                </Text>
              </View>

              {/* Apartment */}
              <View style={styles.buildingCard}>
                <View style={styles.buildingTop}>
                  <Image source={BUILDING_IMAGES[BuildingKind.APARTMENT]} style={styles.buildingImg} />
                  <View style={styles.buildingInfo}>
                    <Text style={styles.buildingName}>Apartment</Text>
                    <Text style={styles.buildingBadge}>{apartments} Built</Text>
                  </View>
                </View>
                <Text style={styles.buildingStat}>
                  Landlords: <Text style={styles.bold}>{landlords}/{landlordCap}</Text> (+{landlords * APARTMENT_RESIDENT_LIMIT} rooms)
                </Text>
              </View>
            </View>

            <View style={styles.buildingRow}>
              {/* Park */}
              <View style={styles.buildingCard}>
                <View style={styles.buildingTop}>
                  <Image source={BUILDING_IMAGES[BuildingKind.PARK]} style={styles.buildingImg} />
                  <View style={styles.buildingInfo}>
                    <Text style={styles.buildingName}>City Park</Text>
                    <Text style={styles.buildingBadge}>{parks} Built</Text>
                  </View>
                </View>
                <Text style={styles.buildingStat}>
                  +{(parks * PARK_HAPPINESS_BOOST).toFixed(1)}% Happy · +{parks * PARK_ATTRACTION_BOOST} Attract
                </Text>
              </View>

              {/* Hotel */}
              <View style={styles.buildingCard}>
                <View style={styles.buildingTop}>
                  <Image source={BUILDING_IMAGES[BuildingKind.HOTEL]} style={styles.buildingImg} />
                  <View style={styles.buildingInfo}>
                    <Text style={styles.buildingName}>Grand Hotel</Text>
                    <Text style={styles.buildingBadge}>{hotels} Built</Text>
                  </View>
                </View>
                <Text style={styles.buildingStat}>
                  Tourism: <Text style={[styles.bold, { color: COLORS.GOLD }]}>+{hotelIncome.toFixed(0)}G / day</Text>
                </Text>
              </View>
            </View>
          </View>

          {/* Right Column: Civic Metrics, Taxes & Actions */}
          <View style={styles.rightCol}>
            {/* Population & Happiness Card */}
            <View style={styles.panelCard}>
              <View style={styles.panelHeader}>
                <View style={styles.panelTitleRow}>
                  <Smile size={15} color={happinessColor} style={{ marginRight: 6 }} />
                  <Text style={styles.panelTitle}>Civic Status</Text>
                </View>
                <Text style={[styles.deltaBadge, { color: dailyResidentDelta >= 0 ? COLORS.SUCCESS : COLORS.DANGER }]}>
                  {dailyResidentDelta > 0 ? `+${dailyResidentDelta}/d` : dailyResidentDelta < 0 ? `${dailyResidentDelta}/d` : 'Stable'}
                </Text>
              </View>

              <View style={styles.metricsStrip}>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Residents</Text>
                  <Text style={styles.metricVal}>
                    {residential.residentCount}/{residentCap}
                  </Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Hunger</Text>
                  <Text
                    style={[
                      styles.metricVal,
                      residential.residentHunger > 0 && { color: COLORS.DANGER },
                    ]}
                  >
                    {Math.round(residential.residentHunger)}%
                  </Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Attract.</Text>
                  <Text style={[styles.metricVal, { color: COLORS.GOLD }]}>
                    {attractiveness.toFixed(1)}
                  </Text>
                </View>
                <View style={styles.metricBox}>
                  <Text style={styles.metricLabel}>Tourists</Text>
                  <Text style={[styles.metricVal, { color: COLORS.PRIMARY_LIGHT }]}>
                    {tourists}
                  </Text>
                </View>
              </View>

              {/* Happiness Meter */}
              <View style={styles.meterWrap}>
                <View style={styles.meterHeader}>
                  <Text style={styles.meterLabel}>
                    Happiness
                    {amenityBoost > 0
                      ? ` (Amenities +${amenityBoost.toFixed(1)}%/${MAX_AMENITY_HAPPINESS_BOOST}%)`
                      : ''}
                  </Text>
                  <Text style={[styles.meterVal, { color: happinessColor }]}>
                    {happiness.toFixed(1)}%
                  </Text>
                </View>
                <View style={styles.meterTrack}>
                  <View
                    style={[
                      styles.meterFill,
                      { width: `${happiness}%`, backgroundColor: happinessColor },
                    ]}
                  />
                </View>
              </View>
            </View>

            {/* Taxation Card */}
            <View style={styles.panelCard}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Resident Taxation</Text>
                {residential.taxationUnlocked && (
                  <Text style={styles.taxRevenueText}>+{weeklyTaxRevenue.toFixed(0)}G / wk</Text>
                )}
              </View>

              {!residential.taxationUnlocked ? (
                <View style={styles.lockedRow}>
                  <Lock size={14} color={COLORS.TEXT_SUBTLE} style={{ marginRight: 6 }} />
                  <Text style={styles.lockedText}>
                    Build a City Bank and research Taxation in the Research tab to unlock taxes.
                  </Text>
                </View>
              ) : (
                <View style={styles.taxControlsWrap}>
                  <View style={styles.taxStepperRow}>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAdjustTax(-3)}
                      disabled={residential.taxRate <= MIN_TAX_RATE}
                    >
                      <Text style={styles.stepBtnText}>-3</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAdjustTax(-1)}
                      disabled={residential.taxRate <= MIN_TAX_RATE}
                    >
                      <Minus size={13} color={COLORS.TEXT_MAIN} />
                    </TouchableOpacity>

                    <View style={styles.taxRatePill}>
                      <Text style={styles.taxRateVal}>{residential.taxRate}G</Text>
                      <Text style={styles.taxRateSub}>/ resident</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAdjustTax(1)}
                      disabled={residential.taxRate >= MAX_TAX_RATE}
                    >
                      <Plus size={13} color={COLORS.TEXT_MAIN} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.stepBtn}
                      onPress={() => handleAdjustTax(3)}
                      disabled={residential.taxRate >= MAX_TAX_RATE}
                    >
                      <Text style={styles.stepBtnText}>+3</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.taxPenaltyNote}>
                    Happiness: -{taxPenalty.toFixed(1)}% · Next tax:{' '}
                    {daysUntilTax === 0 ? 'Today' : `in ${daysUntilTax}d`}
                  </Text>
                </View>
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
                <Text style={styles.actionBtnText}>Landlords</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <GameControlBar
        dayProgress={dayProgress}
        onOpenRationsModal={() => setIsRationsVisible(true)}
      />

      {/* Modals scoped to Residential Zone */}
      <BuildModal
        visible={isBuildVisible}
        zoneKind={ZoneKind.RESIDENTIAL}
        onClose={() => setIsBuildVisible(false)}
        onOpenLandModal={() => {
          setIsBuildVisible(false);
          setIsLandVisible(true);
        }}
      />

      <HireModal
        visible={isHireVisible}
        zoneKind={ZoneKind.RESIDENTIAL}
        onClose={() => setIsHireVisible(false)}
        onOpenBuildModal={() => {
          setIsHireVisible(false);
          setIsBuildVisible(true);
        }}
      />

      <LandModal
        visible={isLandVisible}
        zoneKind={ZoneKind.RESIDENTIAL}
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
  foodPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  foodText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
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
    flex: 1.25,
    gap: SPACING.SM,
  },
  rightCol: {
    flex: 1,
    gap: SPACING.SM,
    justifyContent: 'space-between',
  },
  buildingRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  buildingCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-between',
  },
  buildingTop: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.SM,
  },
  buildingImg: {
    width: '30%',
    minWidth: 46,
    maxWidth: 88,
    aspectRatio: 1,
    resizeMode: 'contain',
  },
  buildingInfo: {
    flex: 1,
  },
  buildingName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  buildingBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
    marginTop: 2,
  },
  buildingStat: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: RADIUS.SM,
  },
  panelCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 6,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panelTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  panelTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  deltaBadge: {
    fontSize: 11,
    fontWeight: '800',
  },
  metricsStrip: {
    flexDirection: 'row',
    gap: 6,
  },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.SM,
    paddingVertical: 5,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 9,
    color: COLORS.TEXT_SUBTLE,
  },
  metricVal: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  meterWrap: {
    gap: 3,
  },
  meterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  meterLabel: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
  },
  meterVal: {
    fontSize: 11,
    fontWeight: '800',
  },
  meterTrack: {
    height: 7,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.FULL,
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: RADIUS.FULL,
  },
  taxRevenueText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.SM,
    padding: SPACING.SM,
  },
  lockedText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  taxControlsWrap: {
    gap: 4,
  },
  taxStepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stepBtn: {
    backgroundColor: COLORS.SURFACE_CARD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 9,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 32,
  },
  stepBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  taxRatePill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    backgroundColor: COLORS.BACKGROUND,
    paddingVertical: 5,
    borderRadius: RADIUS.SM,
    gap: 4,
  },
  taxRateVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  taxRateSub: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
  },
  taxPenaltyNote: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    textAlign: 'center',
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
