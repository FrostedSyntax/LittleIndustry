import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, Hammer, MapPin } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  BUILDING_DEFINITIONS,
  SECTOR_CONFIGS,
  CALCULATE_BUILDING_LAND_REQUIRED,
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_ZONE_USED_LAND,
  HAS_RESEARCHED_PROJECT,
} from '../../../constants/game';
import { BUILDING_IMAGES, RESOURCE_IMAGES } from '../../../constants/assets';
import { BuildingKind, ProjectKind, ResourceKind, ZoneKind } from '../../../types/game';

interface BuildModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenLandModal: () => void;
  zoneKind?: ZoneKind;
}

const RESIDENTIAL_BUILDINGS: BuildingKind[] = [
  BuildingKind.HOUSE,
  BuildingKind.APARTMENT,
  BuildingKind.PARK,
  BuildingKind.HOTEL,
];

const FINANCIAL_BUILDINGS: BuildingKind[] = [
  BuildingKind.BANK,
  BuildingKind.MARKET,
  BuildingKind.RESTAURANT,
];

const COST_ITEMS: {
  key: 'gold' | 'wood' | 'planks' | 'stone' | 'bricks' | 'metal' | 'beams';
  resourceKind: ResourceKind;
  label: string;
}[] = [
  { key: 'gold', resourceKind: ResourceKind.GOLD, label: 'Gold' },
  { key: 'wood', resourceKind: ResourceKind.WOOD, label: 'Wood' },
  { key: 'planks', resourceKind: ResourceKind.PLANKS, label: 'Planks' },
  { key: 'stone', resourceKind: ResourceKind.STONE, label: 'Stone' },
  { key: 'bricks', resourceKind: ResourceKind.BRICKS, label: 'Bricks' },
  { key: 'metal', resourceKind: ResourceKind.METAL, label: 'Metal' },
  { key: 'beams', resourceKind: ResourceKind.BEAMS, label: 'Beams' },
];

const COST_LABEL_REVEAL_MS = 2000;

export const BuildModal: React.FC<BuildModalProps> = ({
  visible,
  onClose,
  onOpenLandModal,
  zoneKind = ZoneKind.INDUSTRIAL,
}) => {
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const sectors = useGameStore((state) => state.sectors);
  const zones = useGameStore((state) => state.zones);
  const projects = useGameStore((state) => state.projects);
  const buildBuilding = useGameStore((state) => state.buildBuilding);

  const [revealedPillKey, setRevealedPillKey] = useState<string | null>(null);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, []);

  const handleRevealCostLabel = (pillKey: string) => {
    Haptics.selectionAsync().catch(() => {});
    setRevealedPillKey(pillKey);
    if (revealTimerRef.current) {
      clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = setTimeout(() => {
      setRevealedPillKey(null);
      revealTimerRef.current = null;
    }, COST_LABEL_REVEAL_MS);
  };

  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );

  const sectorState = sectors[selectedSector];
  const sectorConfig = SECTOR_CONFIGS[selectedSector];

  let allocatedLand = sectorState.landAllocated;
  let usedLand = CALCULATE_SECTOR_USED_LAND(buildings, selectedSector, hasVerticalUrbanization);
  let availableBuildings = [
    BUILDING_DEFINITIONS[sectorConfig.harvesterBuilding],
    BUILDING_DEFINITIONS[sectorConfig.refinerBuilding],
  ];
  let modalTitle = 'Construct Buildings';

  if (zoneKind === ZoneKind.RESIDENTIAL) {
    allocatedLand = zones[ZoneKind.RESIDENTIAL].landAllocated;
    usedLand = CALCULATE_ZONE_USED_LAND(buildings, ZoneKind.RESIDENTIAL, hasVerticalUrbanization);
    availableBuildings = RESIDENTIAL_BUILDINGS.map((k) => BUILDING_DEFINITIONS[k]);
    modalTitle = 'Build Residential Structures';
  } else if (zoneKind === ZoneKind.FINANCIAL) {
    allocatedLand = zones[ZoneKind.FINANCIAL].landAllocated;
    usedLand = CALCULATE_ZONE_USED_LAND(buildings, ZoneKind.FINANCIAL, hasVerticalUrbanization);
    availableBuildings = FINANCIAL_BUILDINGS.map((k) => BUILDING_DEFINITIONS[k]);
    modalTitle = 'Build Financial Structures';
  }

  const freeLand = allocatedLand - usedLand;

  const handleBuild = (kind: BuildingKind) => {
    const res = buildBuilding(kind);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  };

  const getCapLabel = (b: (typeof availableBuildings)[number]): string | null => {
    if (b.kind === BuildingKind.HOUSE) {
      return `🏠 +${b.unitLimit} Residents`;
    }
    if (b.kind === BuildingKind.APARTMENT) {
      return `👥 +${b.unitLimit} Landlord`;
    }
    if (b.kind === BuildingKind.RESTAURANT) {
      return `👨‍🍳 +${b.unitLimit} Chefs`;
    }
    if (b.unitLimit > 0) {
      return `👥 +${b.unitLimit} Worker Cap`;
    }
    return null;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          {/* Header with inline Land Status */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Hammer size={17} color={COLORS.GOLD} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>{modalTitle}</Text>
            </View>

            <View style={styles.headerRight}>
              <View style={styles.landPill}>
                <MapPin size={13} color={freeLand > 0 ? COLORS.SUCCESS : COLORS.DANGER} />
                <Text style={styles.landText}>
                  <Text style={styles.landHighlight}>
                    {usedLand}/{allocatedLand}
                  </Text>{' '}
                  plots ({freeLand} free)
                </Text>
              </View>

              <TouchableOpacity
                style={styles.expandBtn}
                onPress={onOpenLandModal}
                activeOpacity={0.8}
              >
                <Text style={styles.expandBtnText}>+ Land</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
                <X size={18} color={COLORS.TEXT_MUTED} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Buildings Responsive 2-Column Grid */}
          <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.cardsGrid}>
              {availableBuildings.map((b) => {
                const count = buildings[b.kind] || 0;
                const requiredLand = CALCULATE_BUILDING_LAND_REQUIRED(
                  b.kind,
                  hasVerticalUrbanization
                );
                const hasLand = freeLand >= requiredLand;

                const cost = b.cost;
                const hasGold = (cost.gold || 0) <= resources.gold;
                const hasWood = (cost.wood || 0) <= resources.wood;
                const hasPlanks = (cost.planks || 0) <= resources.planks;
                const hasStone = (cost.stone || 0) <= resources.stone;
                const hasBricks = (cost.bricks || 0) <= resources.bricks;
                const hasMetal = (cost.metal || 0) <= resources.metal;
                const hasBeams = (cost.beams || 0) <= resources.beams;

                const canAfford =
                  hasGold && hasWood && hasPlanks && hasStone && hasBricks && hasMetal && hasBeams;
                const canBuild = canAfford && hasLand;
                const capLabel = getCapLabel(b);

                return (
                  <View key={b.kind} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Image source={BUILDING_IMAGES[b.kind]} style={styles.buildingImage} />
                      <View style={styles.cardInfo}>
                        <View style={styles.nameRow}>
                          <Text style={styles.buildingName} numberOfLines={1}>
                            {b.name}
                          </Text>
                          <View style={styles.countBadge}>
                            <Text style={styles.countText}>{count} built</Text>
                          </View>
                        </View>
                        <Text style={styles.buildingDesc} numberOfLines={2}>
                          {b.description}
                        </Text>
                        <View style={styles.statsRow}>
                          <Text style={styles.statPill}>🏢 {requiredLand} plots</Text>
                          {capLabel && <Text style={styles.statPill}>{capLabel}</Text>}
                        </View>
                      </View>
                    </View>

                    {/* Cost Breakdown */}
                    <View style={styles.costBox}>
                      <Text style={styles.costLabel}>Cost:</Text>
                      <View style={styles.costChips}>
                        {COST_ITEMS.map((item) => {
                          const amount = cost[item.key];
                          if (amount === undefined || amount <= 0) {
                            return null;
                          }
                          const hasEnough = amount <= resources[item.key];
                          const pillKey = `${b.kind}_${item.key}`;
                          const isRevealed = visible && revealedPillKey === pillKey;

                          return (
                            <TouchableOpacity
                              key={item.key}
                              style={[
                                styles.costChip,
                                !hasEnough && styles.costChipDeficit,
                                isRevealed && styles.costChipRevealed,
                              ]}
                              onPress={() => handleRevealCostLabel(pillKey)}
                              activeOpacity={0.75}
                            >
                              <Image
                                source={RESOURCE_IMAGES[item.resourceKind]}
                                style={styles.costIcon}
                              />
                              {isRevealed && (
                                <Text
                                  style={[
                                    styles.costNameText,
                                    !hasEnough && styles.costTextDeficit,
                                  ]}
                                >
                                  {item.label}
                                </Text>
                              )}
                              <Text
                                style={[styles.costText, !hasEnough && styles.costTextDeficit]}
                              >
                                {amount}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>

                    {/* Build Action Button */}
                    <TouchableOpacity
                      style={[styles.buildBtn, !canBuild && styles.buildBtnDisabled]}
                      onPress={() => handleBuild(b.kind)}
                      disabled={!canBuild}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.buildBtnText}>
                        {!hasLand
                          ? 'Need More Land'
                          : !canAfford
                            ? 'Missing Resources'
                            : 'Construct'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.MD,
  },
  dialog: {
    width: '92%',
    maxWidth: 740,
    maxHeight: '92%',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.XL,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_BORDER,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.SM,
  },
  landPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  landText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  landHighlight: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  expandBtn: {
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  expandBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    padding: SPACING.MD,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.MD,
  },
  card: {
    flexGrow: 1,
    flexBasis: '46%',
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    gap: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  buildingImage: {
    width: '24%',
    minWidth: 52,
    maxWidth: 88,
    aspectRatio: 1,
    resizeMode: 'contain',
  },
  cardInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
    gap: 4,
  },
  buildingName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    flex: 1,
  },
  countBadge: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  countText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  buildingDesc: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statPill: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.PRIMARY_LIGHT,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  costBox: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    marginBottom: SPACING.SM,
  },
  costLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_SUBTLE,
    marginBottom: 4,
  },
  costChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  costChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  costChipDeficit: {
    borderColor: COLORS.DANGER,
    backgroundColor: COLORS.DANGER_BG,
  },
  costChipRevealed: {
    borderColor: COLORS.GOLD_MUTED,
  },
  costIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    marginRight: 5,
  },
  costNameText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
    marginRight: 4,
  },
  costText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  costTextDeficit: {
    color: COLORS.DANGER,
  },
  buildBtn: {
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 9,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buildBtnDisabled: {
    backgroundColor: COLORS.SURFACE_BORDER,
    opacity: 0.6,
  },
  buildBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
});
