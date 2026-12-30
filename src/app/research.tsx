import React, { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Building2,
  CheckCircle2,
  Clock,
  FlaskConical,
  Lock,
  Package,
  Scale,
  Sparkles,
  TrendingDown,
  Truck,
  Utensils,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import { COLORS, RADIUS, SPACING } from '../constants/theme';
import {
  BUDGET_EFFICIENCY_GOLD_PREREQ,
  CAN_START_PROJECT,
  GET_PROJECT_DAYS_REMAINING,
  PROJECT_DEFINITIONS,
  PROJECT_ORDER,
} from '../constants/game';
import { RESOURCE_IMAGES } from '../constants/assets';
import { BuildingKind, ProjectKind, ResourceKind } from '../types/game';
import { useGameLoopContext } from '../context/GameLoopContext';
import { GameHeader } from '../components/game/GameHeader';
import { GameControlBar } from '../components/game/GameControlBar';
import { RationsModal } from '../components/game/modals/RationsModal';

const renderProjectIcon = (kind: ProjectKind, size: number, color: string) => {
  if (kind === ProjectKind.TAXATION) {
    return <Scale size={size} color={color} />;
  }
  if (kind === ProjectKind.AUTOMATED_DISTRIBUTION) {
    return <Truck size={size} color={color} />;
  }
  if (kind === ProjectKind.FOOD_PRESERVATION) {
    return <Package size={size} color={color} />;
  }
  if (kind === ProjectKind.BUDGET_EFFICIENCY) {
    return <TrendingDown size={size} color={color} />;
  }
  if (kind === ProjectKind.VERTICAL_URBANIZATION) {
    return <Building2 size={size} color={color} />;
  }
  return <Utensils size={size} color={color} />;
};

export default function ResearchScreen() {
  const insets = useSafeAreaInsets();
  const { dayProgress } = useGameLoopContext();
  const [isRationsVisible, setIsRationsVisible] = useState(false);

  const day = useGameStore((state) => state.day);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const projects = useGameStore((state) => state.projects);
  const startProject = useGameStore((state) => state.startProject);

  const defaultSelected = useMemo(() => {
    const inProgress = PROJECT_ORDER.find(
      (kind) => projects?.[kind]?.started && !projects?.[kind]?.completed
    );
    if (inProgress) {
      return inProgress;
    }
    const available = PROJECT_ORDER.find(
      (kind) =>
        !projects?.[kind]?.completed &&
        CAN_START_PROJECT(kind, buildings, resources.gold)
    );
    return available ?? PROJECT_ORDER[0];
  }, [buildings, projects, resources.gold]);

  const [selectedKind, setSelectedKind] = useState<ProjectKind>(defaultSelected);

  const completedCount = PROJECT_ORDER.filter((kind) => projects?.[kind]?.completed).length;
  const activeCount = PROJECT_ORDER.filter(
    (kind) => projects?.[kind]?.started && !projects?.[kind]?.completed
  ).length;

  const selectedDef = PROJECT_DEFINITIONS[selectedKind];
  const selectedProg = projects?.[selectedKind] ?? {
    started: false,
    completed: false,
    dayStarted: null,
  };
  const isSelectedCompleted = selectedProg.completed;
  const isSelectedInProgress = selectedProg.started && !selectedProg.completed;
  const isSelectedUnlocked =
    isSelectedCompleted ||
    isSelectedInProgress ||
    CAN_START_PROJECT(selectedKind, buildings, resources.gold);
  const canAffordSelected = resources.gold >= selectedDef.cost;
  const canFundSelected =
    !isSelectedCompleted && !isSelectedInProgress && isSelectedUnlocked && canAffordSelected;

  const daysRemaining = GET_PROJECT_DAYS_REMAINING(selectedKind, selectedProg, day);
  const daysElapsed = isSelectedInProgress
    ? Math.min(selectedDef.timeNeeded, Math.max(0, selectedDef.timeNeeded - daysRemaining))
    : isSelectedCompleted
      ? selectedDef.timeNeeded
      : 0;
  const progressPct =
    selectedDef.timeNeeded > 0
      ? Math.min(100, Math.round((daysElapsed / selectedDef.timeNeeded) * 100))
      : 100;
  const completionDay =
    selectedProg.dayStarted !== null ? selectedProg.dayStarted + selectedDef.timeNeeded : null;

  const getPrerequisiteStatus = (kind: ProjectKind): string | null => {
    if (kind === ProjectKind.TAXATION) {
      const banks = buildings[BuildingKind.BANK] || 0;
      return `City Banks owned: ${banks} / 1`;
    }
    if (kind === ProjectKind.BUDGET_EFFICIENCY) {
      return `Treasury: ${Math.floor(resources.gold)}G / ${BUDGET_EFFICIENCY_GOLD_PREREQ}G`;
    }
    if (kind === ProjectKind.VERTICAL_URBANIZATION) {
      const forges = buildings[BuildingKind.FORGE] || 0;
      return `Blacksmith Forges owned: ${forges} / 1`;
    }
    return null;
  };

  const handleSelectProject = (kind: ProjectKind) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedKind(kind);
  };

  const handleStartProject = () => {
    const res = startProject(selectedKind);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
  };

  const prereqStatus = getPrerequisiteStatus(selectedKind);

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
            <FlaskConical size={19} color={COLORS.GOLD} style={styles.headerIcon} />
            <Text style={styles.title}>City Research</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>
                <Text style={styles.bold}>{completedCount}</Text> / {PROJECT_ORDER.length} Researched
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            {activeCount > 0 ? (
              <View style={styles.activePill}>
                <Clock size={12} color={COLORS.PRIMARY_LIGHT} />
                <Text style={styles.activePillText}>
                  {activeCount} {activeCount === 1 ? 'Project' : 'Projects'} Active
                </Text>
              </View>
            ) : completedCount === PROJECT_ORDER.length ? (
              <View style={styles.completePill}>
                <Sparkles size={12} color={COLORS.SUCCESS} />
                <Text style={styles.completePillText}>All Technologies Unlocked</Text>
              </View>
            ) : (
              <View style={styles.idlePill}>
                <Sparkles size={12} color={COLORS.GOLD} />
                <Text style={styles.idlePillText}>Ready to Fund</Text>
              </View>
            )}
          </View>
        </View>

        {/* Two-Column Landscape Master-Detail Layout */}
        <View style={styles.columns}>
          {/* Left Column: All 6 Research Projects */}
          <View style={styles.leftCol}>
            {PROJECT_ORDER.map((kind) => {
              const def = PROJECT_DEFINITIONS[kind];
              const prog = projects?.[kind] ?? {
                started: false,
                completed: false,
                dayStarted: null,
              };
              const isCompleted = prog.completed;
              const isInProgress = prog.started && !prog.completed;
              const isUnlocked =
                isCompleted ||
                isInProgress ||
                CAN_START_PROJECT(kind, buildings, resources.gold);
              const isSelected = kind === selectedKind;
              const remDays = GET_PROJECT_DAYS_REMAINING(kind, prog, day);
              const rowPct = isInProgress
                ? Math.min(
                    100,
                    Math.round(((def.timeNeeded - remDays) / def.timeNeeded) * 100)
                  )
                : 0;

              return (
                <TouchableOpacity
                  key={kind}
                  style={[
                    styles.projectRow,
                    isSelected && styles.projectRowSelected,
                    !isUnlocked && styles.projectRowLocked,
                  ]}
                  onPress={() => handleSelectProject(kind)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.thumbBox,
                      {
                        borderColor: isCompleted
                          ? COLORS.SUCCESS
                          : isUnlocked
                            ? def.accentColor
                            : COLORS.SURFACE_BORDER,
                      },
                    ]}
                  >
                    {isUnlocked ? (
                      renderProjectIcon(kind, 18, isCompleted ? COLORS.SUCCESS : def.accentColor)
                    ) : (
                      <Lock size={15} color={COLORS.TEXT_SUBTLE} />
                    )}
                  </View>

                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <Text
                        style={[styles.rowName, !isUnlocked && styles.textMuted]}
                        numberOfLines={1}
                      >
                        {def.name}
                      </Text>

                      {isCompleted ? (
                        <View style={[styles.statusBadge, styles.statusCompleted]}>
                          <CheckCircle2 size={10} color={COLORS.SUCCESS} />
                          <Text style={[styles.statusText, { color: COLORS.SUCCESS }]}>Done</Text>
                        </View>
                      ) : isInProgress ? (
                        <View style={[styles.statusBadge, styles.statusInProgress]}>
                          <Clock size={9} color={COLORS.PRIMARY_LIGHT} />
                          <Text style={[styles.statusText, { color: COLORS.PRIMARY_LIGHT }]}>
                            {remDays}d left
                          </Text>
                        </View>
                      ) : isUnlocked ? (
                        <View style={[styles.statusBadge, styles.statusAvailable]}>
                          <Text style={[styles.statusText, { color: COLORS.GOLD }]}>
                            {def.cost}G
                          </Text>
                        </View>
                      ) : (
                        <View style={[styles.statusBadge, styles.statusLocked]}>
                          <Lock size={9} color={COLORS.TEXT_SUBTLE} />
                          <Text style={[styles.statusText, { color: COLORS.TEXT_SUBTLE }]}>
                            Locked
                          </Text>
                        </View>
                      )}
                    </View>

                    {isInProgress ? (
                      <View style={styles.rowMiniBarTrack}>
                        <View
                          style={[
                            styles.rowMiniBarFill,
                            { width: `${rowPct}%`, backgroundColor: def.accentColor },
                          ]}
                        />
                      </View>
                    ) : (
                      <Text style={styles.rowMeta} numberOfLines={1}>
                        {def.effectLabel} · {def.timeNeeded}d
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Right Column: Selected Project Detail & Funding */}
          <View style={styles.rightCol}>
            <View style={styles.detailCard}>
              <View style={styles.showcaseRow}>
                <View
                  style={[
                    styles.iconFrame,
                    {
                      borderColor: isSelectedCompleted
                        ? COLORS.SUCCESS
                        : isSelectedUnlocked
                          ? selectedDef.accentColor
                          : COLORS.SURFACE_BORDER,
                    },
                  ]}
                >
                  {isSelectedUnlocked ? (
                    renderProjectIcon(
                      selectedKind,
                      30,
                      isSelectedCompleted ? COLORS.SUCCESS : selectedDef.accentColor
                    )
                  ) : (
                    <Lock size={26} color={COLORS.TEXT_SUBTLE} />
                  )}
                </View>

                <View style={styles.showcaseInfo}>
                  <View style={styles.detailTitleRow}>
                    <Text style={styles.detailTitle}>{selectedDef.name}</Text>
                    <View
                      style={[
                        styles.effectChip,
                        isSelectedCompleted && styles.effectChipDone,
                      ]}
                    >
                      <Text
                        style={[
                          styles.effectChipText,
                          isSelectedCompleted && styles.effectChipTextDone,
                        ]}
                      >
                        {selectedDef.effectLabel}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.detailDesc}>{selectedDef.summary}</Text>
                </View>
              </View>

              {/* Spec Chips: Cost & Duration */}
              <View style={styles.specsRow}>
                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Research Cost</Text>
                  <View style={styles.specValRow}>
                    <Image
                      source={RESOURCE_IMAGES[ResourceKind.GOLD]}
                      style={styles.goldMiniIcon}
                    />
                    <Text
                      style={[
                        styles.specValue,
                        !isSelectedCompleted &&
                          !isSelectedInProgress &&
                          !canAffordSelected &&
                          styles.specValueDeficit,
                      ]}
                    >
                      {selectedDef.cost} Gold
                    </Text>
                  </View>
                </View>

                <View style={styles.specBox}>
                  <Text style={styles.specLabel}>Research Time</Text>
                  <View style={styles.specValRow}>
                    <Clock size={13} color={COLORS.PRIMARY_LIGHT} />
                    <Text style={styles.specValue}>{selectedDef.timeNeeded} Days</Text>
                  </View>
                </View>
              </View>

              {/* State-Specific Action Area */}
              {isSelectedCompleted ? (
                <View style={styles.completedBanner}>
                  <CheckCircle2 size={16} color={COLORS.SUCCESS} style={styles.bannerIcon} />
                  <Text style={styles.completedBannerText}>
                    Research Complete! {selectedDef.effectLabel} is permanently active across your
                    city.
                  </Text>
                </View>
              ) : isSelectedInProgress ? (
                <View style={styles.progressSection}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressLabel}>Research in Progress</Text>
                    <Text style={styles.progressPctText}>
                      Day {daysElapsed} / {selectedDef.timeNeeded} ({progressPct}%)
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          width: `${progressPct}%`,
                          backgroundColor: selectedDef.accentColor,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressSubtext}>
                    {daysRemaining === 1
                      ? 'Completes tomorrow'
                      : `${daysRemaining} days remaining`}
                    {completionDay !== null ? ` (Day ${completionDay})` : ''}
                  </Text>
                </View>
              ) : !isSelectedUnlocked ? (
                <View style={styles.lockedSection}>
                  <View style={styles.lockedBanner}>
                    <Lock size={14} color={COLORS.TEXT_SUBTLE} style={styles.bannerIcon} />
                    <View style={styles.lockedTextCol}>
                      <Text style={styles.lockedBannerTitle}>
                        {selectedDef.prerequisiteLabel}
                      </Text>
                      {prereqStatus && (
                        <Text style={styles.lockedBannerSub}>{prereqStatus}</Text>
                      )}
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.fundSection}>
                  <View style={styles.treasuryRow}>
                    <Text style={styles.treasuryLabel}>Your Treasury:</Text>
                    <View style={styles.specValRow}>
                      <Image
                        source={RESOURCE_IMAGES[ResourceKind.GOLD]}
                        style={styles.goldMiniIcon}
                      />
                      <Text
                        style={[
                          styles.treasuryVal,
                          !canAffordSelected && styles.specValueDeficit,
                        ]}
                      >
                        {Math.floor(resources.gold)} Gold
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.fundBtn, !canFundSelected && styles.fundBtnDisabled]}
                    onPress={handleStartProject}
                    disabled={!canFundSelected}
                    activeOpacity={0.85}
                  >
                    <FlaskConical
                      size={15}
                      color={canFundSelected ? COLORS.BACKGROUND : COLORS.TEXT_SUBTLE}
                    />
                    <Text
                      style={[
                        styles.fundBtnText,
                        !canFundSelected && styles.fundBtnTextDisabled,
                      ]}
                    >
                      {canAffordSelected
                        ? `Fund & Start Research (${selectedDef.cost}G)`
                        : `Need ${selectedDef.cost - Math.floor(resources.gold)} more Gold`}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <GameControlBar
        dayProgress={dayProgress}
        onOpenRationsModal={() => setIsRationsVisible(true)}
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
    paddingBottom: SPACING.LG,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
    marginRight: 10,
  },
  countPill: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  countText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  bold: {
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  textMuted: {
    color: COLORS.TEXT_MUTED,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY_LIGHT,
  },
  activePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.PRIMARY_LIGHT,
  },
  completePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.SUCCESS_BG,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
  },
  completePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
  idlePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  idlePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  columns: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  leftCol: {
    flex: 0.95,
    gap: 6,
  },
  rightCol: {
    flex: 1.35,
  },
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.MD,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 10,
  },
  projectRowSelected: {
    borderColor: COLORS.GOLD,
    backgroundColor: COLORS.SURFACE_CARD,
  },
  projectRowLocked: {
    opacity: 0.68,
  },
  thumbBox: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.SM,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: {
    flex: 1,
    gap: 3,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  rowName: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  rowMeta: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
  },
  rowMiniBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.BACKGROUND,
    overflow: 'hidden',
    marginTop: 2,
  },
  rowMiniBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  statusCompleted: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  statusInProgress: {
    backgroundColor: COLORS.BACKGROUND,
    borderColor: COLORS.PRIMARY_LIGHT,
  },
  statusAvailable: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD_MUTED,
  },
  statusLocked: {
    backgroundColor: COLORS.BACKGROUND,
    borderColor: COLORS.SURFACE_BORDER,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },
  detailCard: {
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: SPACING.MD,
  },
  showcaseRow: {
    flexDirection: 'row',
    gap: SPACING.MD,
    alignItems: 'center',
  },
  iconFrame: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.MD,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showcaseInfo: {
    flex: 1,
    gap: 5,
  },
  detailTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  effectChip: {
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  effectChipDone: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  effectChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  effectChipTextDone: {
    color: COLORS.SUCCESS,
  },
  detailDesc: {
    fontSize: 12,
    color: COLORS.TEXT_MUTED,
    lineHeight: 17,
  },
  specsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  specBox: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 8,
    gap: 4,
  },
  specLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_SUBTLE,
  },
  specValRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  specValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  specValueDeficit: {
    color: COLORS.DANGER,
  },
  goldMiniIcon: {
    width: 15,
    height: 15,
    resizeMode: 'contain',
  },
  bannerIcon: {
    marginRight: 8,
  },
  completedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SUCCESS_BG,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
    padding: SPACING.SM,
  },
  completedBannerText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.SUCCESS,
    lineHeight: 17,
  },
  progressSection: {
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    padding: SPACING.SM,
    gap: 6,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  progressPctText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.SURFACE,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressSubtext: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  lockedSection: {
    gap: SPACING.SM,
  },
  lockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    padding: SPACING.SM,
  },
  lockedTextCol: {
    flex: 1,
    gap: 2,
  },
  lockedBannerTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  lockedBannerSub: {
    fontSize: 11,
    color: COLORS.TEXT_SUBTLE,
  },
  fundSection: {
    gap: SPACING.SM,
  },
  treasuryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 7,
  },
  treasuryLabel: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    fontWeight: '600',
  },
  treasuryVal: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  fundBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.GOLD,
    borderRadius: RADIUS.MD,
    paddingVertical: 11,
    paddingHorizontal: SPACING.MD,
  },
  fundBtnDisabled: {
    backgroundColor: COLORS.SURFACE_CARD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  fundBtnText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.BACKGROUND,
  },
  fundBtnTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
});
