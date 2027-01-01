import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, Users, UserPlus, UserMinus } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  WORKER_DEFINITIONS,
  SECTOR_CONFIGS,
  CALCULATE_WORKER_CAPACITY,
  CALCULATE_WORKER_FOOD_NEEDED,
  HAS_RESEARCHED_PROJECT,
  APARTMENT_RESIDENT_LIMIT,
} from '../../../constants/game';
import { WORKER_IMAGES, RESOURCE_IMAGES } from '../../../constants/assets';
import { ProjectKind, UnitKind, ResourceKind, ZoneKind } from '../../../types/game';

const RESOURCE_LABELS: Partial<Record<ResourceKind, string>> = {
  [ResourceKind.WOOD]: 'Wood',
  [ResourceKind.PLANKS]: 'Planks',
  [ResourceKind.STONE]: 'Stone',
  [ResourceKind.BRICKS]: 'Bricks',
  [ResourceKind.METAL]: 'Metal',
  [ResourceKind.BEAMS]: 'Beams',
  [ResourceKind.CROPS]: 'Crops',
  [ResourceKind.FOOD]: 'Food',
};

interface HireModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenBuildModal: () => void;
  zoneKind?: ZoneKind;
}

export const HireModal: React.FC<HireModalProps> = ({
  visible,
  onClose,
  onOpenBuildModal,
  zoneKind = ZoneKind.INDUSTRIAL,
}) => {
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const workers = useGameStore((state) => state.workers);
  const projects = useGameStore((state) => state.projects);
  const hireWorker = useGameStore((state) => state.hireWorker);
  const fireWorker = useGameStore((state) => state.fireWorker);
  const hasNutrientOpt = HAS_RESEARCHED_PROJECT(projects, ProjectKind.NUTRIENT_OPTIMIZATION);

  const sectorConfig = SECTOR_CONFIGS[selectedSector];
  let availableWorkers = [
    WORKER_DEFINITIONS[sectorConfig.harvesterWorker],
    WORKER_DEFINITIONS[sectorConfig.refinerWorker],
  ];
  let modalTitle = 'Hire & Manage Workers';

  if (zoneKind === ZoneKind.RESIDENTIAL) {
    availableWorkers = [WORKER_DEFINITIONS[UnitKind.LANDLORD]];
    modalTitle = 'Hire Apartment Landlords';
  } else if (zoneKind === ZoneKind.FINANCIAL) {
    availableWorkers = [WORKER_DEFINITIONS[UnitKind.CHEF]];
    modalTitle = 'Hire Restaurant Chefs';
  }

  const handleHire = (kind: UnitKind) => {
    const res = hireWorker(kind);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  };

  const handleFire = (kind: UnitKind) => {
    const res = fireWorker(kind);
    if (res.success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
  };

  const getRoleStatChip = (
    kind: UnitKind,
    dailyResources: number,
    resourceCreated?: ResourceKind
  ): string => {
    if (kind === UnitKind.LANDLORD) {
      return `🏠 +${APARTMENT_RESIDENT_LIMIT} Rooms`;
    }
    if (kind === UnitKind.CHEF) {
      return '💰 Earns Dining Gold';
    }
    const resourceLabel = resourceCreated ? RESOURCE_LABELS[resourceCreated] : undefined;
    if (resourceLabel) {
      return `⚡ +${dailyResources} ${resourceLabel}/day`;
    }
    return `⚡ +${dailyResources}/day`;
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
        <View style={[styles.dialog, availableWorkers.length === 1 && styles.dialogCompact]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Users size={17} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>{modalTitle}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color={COLORS.TEXT_MUTED} />
            </TouchableOpacity>
          </View>

          {/* Workers Side-by-Side Row */}
          <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.cardsRow}>
              {availableWorkers.map((w) => {
                const count = workers[w.kind] || 0;
                const capacity = CALCULATE_WORKER_CAPACITY(buildings, w.kind);
                const canHire = resources.gold >= w.hireCost && count < capacity;
                const canFire = count > 0;
                const workerSectorConfig = w.sectorKind ? SECTOR_CONFIGS[w.sectorKind] : undefined;
                const isRefiner = workerSectorConfig?.refinerWorker === w.kind;
                const rawResource = isRefiner ? workerSectorConfig?.rawResource : undefined;
                const rawInputPerDay = isRefiner
                  ? workerSectorConfig?.rawInputPerRefiner
                  : undefined;

                return (
                  <View key={w.kind} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Image source={WORKER_IMAGES[w.kind]} style={styles.workerImage} />
                      <View style={styles.cardInfo}>
                        <View style={styles.nameRow}>
                          <Text style={styles.workerName} numberOfLines={1}>
                            {w.name}
                          </Text>
                          <View style={[styles.capBadge, count >= capacity && styles.capBadgeFull]}>
                            <Text style={[styles.capText, count >= capacity && styles.capTextFull]}>
                              {count} / {capacity}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.workerDesc} numberOfLines={2}>
                          {w.description}
                        </Text>
                        <View style={styles.statsRow}>
                          <View style={styles.statChip}>
                            <Text style={styles.statChipText}>
                              🌾 {Number(CALCULATE_WORKER_FOOD_NEEDED(w.kind, hasNutrientOpt).toFixed(2))} Food/day
                            </Text>
                          </View>
                          <View style={styles.statChip}>
                            <Text style={styles.statChipText}>
                              {getRoleStatChip(w.kind, w.dailyResources, w.resourceCreated)}
                            </Text>
                          </View>
                          {rawResource && rawInputPerDay !== undefined && (
                            <View style={[styles.statChip, styles.rawInputChip]}>
                              <Image
                                source={RESOURCE_IMAGES[rawResource]}
                                style={styles.statChipIcon}
                              />
                              <Text style={[styles.statChipText, styles.rawInputChipText]}>
                                -{Number(rawInputPerDay.toFixed(2))} {RESOURCE_LABELS[rawResource]}/day
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>

                    {/* Hire Cost Bar */}
                    <View style={styles.costBar}>
                      <Text style={styles.costLabel}>Hire Wage:</Text>
                      <View style={styles.goldBadge}>
                        <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.goldIcon} />
                        <Text style={styles.goldText}>{w.hireCost} Gold</Text>
                      </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        style={[styles.fireBtn, !canFire && styles.fireBtnDisabled]}
                        onPress={() => handleFire(w.kind)}
                        disabled={!canFire}
                        activeOpacity={0.8}
                      >
                        <UserMinus size={14} color={canFire ? COLORS.DANGER : COLORS.TEXT_SUBTLE} />
                        <Text style={[styles.fireBtnText, !canFire && styles.fireBtnTextDisabled]}>
                          Dismiss
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.hireBtn, !canHire && styles.hireBtnDisabled]}
                        onPress={() => handleHire(w.kind)}
                        disabled={!canHire}
                        activeOpacity={0.8}
                      >
                        <UserPlus size={14} color={canHire ? COLORS.TEXT_MAIN : COLORS.TEXT_SUBTLE} />
                        <Text style={[styles.hireBtnText, !canHire && styles.hireBtnTextDisabled]}>
                          {count >= capacity
                            ? 'At Capacity'
                            : resources.gold < w.hireCost
                              ? 'Need Gold'
                              : 'Hire'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {count >= capacity && (
                      <TouchableOpacity
                        style={styles.needBuildingsBanner}
                        onPress={onOpenBuildModal}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.needBuildingsText}>
                          Build structures to increase capacity →
                        </Text>
                      </TouchableOpacity>
                    )}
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
    maxWidth: 720,
    maxHeight: '92%',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.XL,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    overflow: 'hidden',
  },
  dialogCompact: {
    maxWidth: 460,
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
    gap: SPACING.MD,
  },
  card: {
    flex: 1,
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
  workerImage: {
    width: 52,
    height: 52,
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
  workerName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    flex: 1,
  },
  capBadge: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  capBadgeFull: {
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  capText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  capTextFull: {
    color: COLORS.GOLD,
  },
  workerDesc: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    marginBottom: 6,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statChip: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  rawInputChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(249, 115, 22, 0.35)',
  },
  statChipIcon: {
    width: 11,
    height: 11,
    resizeMode: 'contain',
  },
  statChipText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  rawInputChipText: {
    color: COLORS.WARNING,
  },
  costBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    marginBottom: SPACING.SM,
  },
  costLabel: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  goldBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goldIcon: {
    width: 13,
    height: 13,
    resizeMode: 'contain',
  },
  goldText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  fireBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.BACKGROUND,
    paddingVertical: 9,
    paddingHorizontal: SPACING.SM,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 4,
  },
  fireBtnDisabled: {
    opacity: 0.4,
  },
  fireBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  fireBtnTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
  hireBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: 9,
    borderRadius: RADIUS.MD,
    gap: 5,
  },
  hireBtnDisabled: {
    backgroundColor: COLORS.SURFACE_BORDER,
    opacity: 0.6,
  },
  hireBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  hireBtnTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
  needBuildingsBanner: {
    marginTop: 6,
    alignItems: 'center',
  },
  needBuildingsText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.PRIMARY_LIGHT,
  },
});
