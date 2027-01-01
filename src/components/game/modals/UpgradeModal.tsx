import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, TrendingUp, Zap, Archive, Check } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  CALCULATE_UPGRADE_COST,
  CALCULATE_HARVEST_SPEED,
  CALCULATE_REFINING_SPEED,
  CALCULATE_RAW_STORAGE,
  HAS_RESEARCHED_PROJECT,
  MAX_HARVEST_LEVEL,
  MAX_REFINING_LEVEL,
  MAX_STORAGE_LEVEL,
} from '../../../constants/game';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { ProjectKind, UpgradeKind, ResourceKind } from '../../../types/game';

interface UpgradeModalProps {
  visible: boolean;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ visible, onClose }) => {
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const sectors = useGameStore((state) => state.sectors);
  const projects = useGameStore((state) => state.projects);
  const upgradeSector = useGameStore((state) => state.upgradeSector);

  const sectorState = sectors[selectedSector];
  const hasBudgetEfficiency = HAS_RESEARCHED_PROJECT(projects, ProjectKind.BUDGET_EFFICIENCY);

  const handleUpgrade = (upgradeKind: UpgradeKind) => {
    const res = upgradeSector(selectedSector, upgradeKind);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  };

  // 1. Harvesting Speed
  const harvestLevel = sectorState.harvestingLevel;
  const isMaxHarvest = harvestLevel >= MAX_HARVEST_LEVEL;
  const harvestCost = isMaxHarvest
    ? 0
    : CALCULATE_UPGRADE_COST(
        selectedSector,
        UpgradeKind.HARVESTING_SPEED,
        harvestLevel,
        hasBudgetEfficiency
      );
  const currentHarvestSpeed = CALCULATE_HARVEST_SPEED(selectedSector, harvestLevel);
  const nextHarvestSpeed = isMaxHarvest
    ? currentHarvestSpeed
    : CALCULATE_HARVEST_SPEED(selectedSector, harvestLevel + 1);
  const canAffordHarvest = !isMaxHarvest && resources.gold >= harvestCost;

  // 2. Refining Speed
  const refineLevel = sectorState.refiningLevel;
  const isMaxRefine = refineLevel >= MAX_REFINING_LEVEL;
  const refineCost = isMaxRefine
    ? 0
    : CALCULATE_UPGRADE_COST(
        selectedSector,
        UpgradeKind.REFINING_SPEED,
        refineLevel,
        hasBudgetEfficiency
      );
  const currentRefineSpeed = CALCULATE_REFINING_SPEED(selectedSector, refineLevel);
  const nextRefineSpeed = isMaxRefine
    ? currentRefineSpeed
    : CALCULATE_REFINING_SPEED(selectedSector, refineLevel + 1);
  const canAffordRefine = !isMaxRefine && resources.gold >= refineCost;

  // 3. Storage
  const storageLevel = sectorState.storageLevel;
  const isMaxStorage = storageLevel >= MAX_STORAGE_LEVEL;
  const storageCost = isMaxStorage
    ? 0
    : CALCULATE_UPGRADE_COST(
        selectedSector,
        UpgradeKind.STORAGE,
        storageLevel,
        hasBudgetEfficiency
      );
  const currentRawStorage = CALCULATE_RAW_STORAGE(selectedSector, storageLevel);
  const nextRawStorage = isMaxStorage
    ? currentRawStorage
    : CALCULATE_RAW_STORAGE(selectedSector, storageLevel + 1);
  const canAffordStorage = !isMaxStorage && resources.gold >= storageCost;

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
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <TrendingUp size={17} color={COLORS.GOLD} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>Sector Upgrades</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color={COLORS.TEXT_MUTED} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.cardsRow}>
              {/* Upgrade 1: Harvesting Speed */}
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.iconCircle}>
                      <Zap size={16} color={COLORS.GOLD} />
                    </View>
                    <View style={styles.levelBadge}>
                      <Text style={styles.levelBadgeText}>
                        Lv {harvestLevel} / {MAX_HARVEST_LEVEL}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.upgradeTitle}>Harvesting Speed</Text>
                  <Text style={styles.upgradeSubtitle}>Increases raw extraction multiplier</Text>
                </View>

                <View>
                  <View style={styles.statsCompare}>
                    <Text style={styles.compareText}>
                      Now: <Text style={styles.highlight}>{currentHarvestSpeed.toFixed(2)}x</Text>
                    </Text>
                    {!isMaxHarvest && (
                      <Text style={styles.compareText}>
                        → <Text style={styles.nextHighlight}>{nextHarvestSpeed.toFixed(2)}x</Text>
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.upgradeBtn,
                      (!canAffordHarvest || isMaxHarvest) && styles.upgradeBtnDisabled,
                    ]}
                    onPress={() => handleUpgrade(UpgradeKind.HARVESTING_SPEED)}
                    disabled={!canAffordHarvest || isMaxHarvest}
                    activeOpacity={0.8}
                  >
                    {isMaxHarvest ? (
                      <View style={styles.btnContent}>
                        <Check size={14} color={COLORS.SUCCESS} />
                        <Text style={styles.btnTextMax}>MAX</Text>
                      </View>
                    ) : (
                      <View style={styles.btnContent}>
                        <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.goldIcon} />
                        <Text style={styles.btnText}>{harvestCost} Gold</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Upgrade 2: Refining Speed */}
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.iconCircle}>
                      <TrendingUp size={16} color={COLORS.PRIMARY_LIGHT} />
                    </View>
                    <View style={styles.levelBadge}>
                      <Text style={styles.levelBadgeText}>
                        Lv {refineLevel} / {MAX_REFINING_LEVEL}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.upgradeTitle}>Refining Speed</Text>
                  <Text style={styles.upgradeSubtitle}>Increases crafting & processing rate</Text>
                </View>

                <View>
                  <View style={styles.statsCompare}>
                    <Text style={styles.compareText}>
                      Now: <Text style={styles.highlight}>{currentRefineSpeed.toFixed(2)}x</Text>
                    </Text>
                    {!isMaxRefine && (
                      <Text style={styles.compareText}>
                        → <Text style={styles.nextHighlight}>{nextRefineSpeed.toFixed(2)}x</Text>
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.upgradeBtn,
                      (!canAffordRefine || isMaxRefine) && styles.upgradeBtnDisabled,
                    ]}
                    onPress={() => handleUpgrade(UpgradeKind.REFINING_SPEED)}
                    disabled={!canAffordRefine || isMaxRefine}
                    activeOpacity={0.8}
                  >
                    {isMaxRefine ? (
                      <View style={styles.btnContent}>
                        <Check size={14} color={COLORS.SUCCESS} />
                        <Text style={styles.btnTextMax}>MAX</Text>
                      </View>
                    ) : (
                      <View style={styles.btnContent}>
                        <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.goldIcon} />
                        <Text style={styles.btnText}>{refineCost} Gold</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Upgrade 3: Storage Capacity */}
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardHeaderRow}>
                    <View style={styles.iconCircle}>
                      <Archive size={16} color={COLORS.SUCCESS} />
                    </View>
                    <View style={styles.levelBadge}>
                      <Text style={styles.levelBadgeText}>
                        Lv {storageLevel} / {MAX_STORAGE_LEVEL}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.upgradeTitle}>Storage Capacity</Text>
                  <Text style={styles.upgradeSubtitle}>Increases raw & refined caps</Text>
                </View>

                <View>
                  <View style={styles.statsCompare}>
                    <Text style={styles.compareText}>
                      Cap: <Text style={styles.highlight}>{Math.floor(currentRawStorage)}</Text>
                    </Text>
                    {!isMaxStorage && (
                      <Text style={styles.compareText}>
                        → <Text style={styles.nextHighlight}>{Math.floor(nextRawStorage)}</Text>
                      </Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.upgradeBtn,
                      (!canAffordStorage || isMaxStorage) && styles.upgradeBtnDisabled,
                    ]}
                    onPress={() => handleUpgrade(UpgradeKind.STORAGE)}
                    disabled={!canAffordStorage || isMaxStorage}
                    activeOpacity={0.8}
                  >
                    {isMaxStorage ? (
                      <View style={styles.btnContent}>
                        <Check size={14} color={COLORS.SUCCESS} />
                        <Text style={styles.btnTextMax}>MAX</Text>
                      </View>
                    ) : (
                      <View style={styles.btnContent}>
                        <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.goldIcon} />
                        <Text style={styles.btnText}>{storageCost} Gold</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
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
    width: '94%',
    maxWidth: 760,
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
  closeBtn: {
    padding: 4,
  },
  scrollBody: {
    padding: SPACING.MD,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-between',
    gap: SPACING.SM,
  },
  cardTop: {
    gap: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.FULL,
    backgroundColor: COLORS.BACKGROUND,
    justifyContent: 'center',
    alignItems: 'center',
  },
  upgradeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  upgradeSubtitle: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  levelBadge: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
  },
  levelBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  statsCompare: {
    flexDirection: 'row',
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
    justifyContent: 'space-between',
  },
  compareText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  highlight: {
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  nextHighlight: {
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
  upgradeBtn: {
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 9,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upgradeBtnDisabled: {
    backgroundColor: COLORS.SURFACE_BORDER,
    opacity: 0.6,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  goldIcon: {
    width: 13,
    height: 13,
    resizeMode: 'contain',
  },
  btnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  btnTextMax: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
});
