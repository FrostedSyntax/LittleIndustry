import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Landmark,
  Lock,
  CheckCircle2,
  Sparkles,
  ScrollText,
  Mountain,
  Cog,
  Award,
  Pyramid,
  Clock,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import {
  MONUMENT_ORDER,
  MONUMENT_DEFINITIONS,
  CALCULATE_MONUMENT_ATTRACTIVENESS,
  IS_MONUMENT_UNLOCKED,
  IS_MONUMENT_READY_TO_UNVEIL,
} from '../constants/game';
import { MONUMENT_IMAGES, RESOURCE_IMAGES } from '../constants/assets';
import { MonumentKind, MonumentCostKey, ResourceKind } from '../types/game';
import { useGameLoopContext } from '../context/GameLoopContext';
import { GameHeader } from '../components/game/GameHeader';
import { GameControlBar } from '../components/game/GameControlBar';
import { RationsModal } from '../components/game/modals/RationsModal';

const COST_KEY_TO_RESOURCE: Record<MonumentCostKey, ResourceKind> = {
  wood: ResourceKind.WOOD,
  planks: ResourceKind.PLANKS,
  stone: ResourceKind.STONE,
  bricks: ResourceKind.BRICKS,
  metal: ResourceKind.METAL,
  beams: ResourceKind.BEAMS,
  gold: ResourceKind.GOLD,
};

const COST_KEY_LABELS: Record<MonumentCostKey, string> = {
  wood: 'Wood',
  planks: 'Planks',
  stone: 'Stone',
  bricks: 'Bricks',
  metal: 'Metal',
  beams: 'Beams',
  gold: 'Gold',
};

const renderMonumentPlaceholderIcon = (kind: MonumentKind, size: number, color: string) => {
  if (kind === MonumentKind.WOODEN_PLAQUE) {
    return <ScrollText size={size} color={color} />;
  }
  if (kind === MonumentKind.STONE_PILE) {
    return <Mountain size={size} color={color} />;
  }
  if (kind === MonumentKind.STONE_ARCH) {
    return <Landmark size={size} color={color} />;
  }
  if (kind === MonumentKind.SCRAP_METAL_SCULPTURE) {
    return <Cog size={size} color={color} />;
  }
  if (kind === MonumentKind.BRONZE_STATUE) {
    return <Award size={size} color={color} />;
  }
  if (kind === MonumentKind.GILDED_PYRAMID) {
    return <Pyramid size={size} color={color} />;
  }
  return <Clock size={size} color={color} />;
};

export default function MonumentsScreen() {
  const insets = useSafeAreaInsets();
  const { dayProgress } = useGameLoopContext();
  const [isRationsVisible, setIsRationsVisible] = useState(false);

  const resources = useGameStore((state) => state.resources);
  const monuments = useGameStore((state) => state.monuments);
  const contributeToMonument = useGameStore((state) => state.contributeToMonument);
  const unveilMonument = useGameStore((state) => state.unveilMonument);

  const defaultSelected = useMemo(() => {
    const active = MONUMENT_ORDER.find(
      (kind) => IS_MONUMENT_UNLOCKED(kind, monuments) && !monuments?.[kind]?.built
    );
    return active ?? MONUMENT_ORDER[MONUMENT_ORDER.length - 1];
  }, [monuments]);

  const [selectedKind, setSelectedKind] = useState<MonumentKind>(defaultSelected);

  const builtCount = MONUMENT_ORDER.filter((kind) => monuments?.[kind]?.built).length;
  const totalAttractiveness = CALCULATE_MONUMENT_ATTRACTIVENESS(monuments);

  const selectedDef = MONUMENT_DEFINITIONS[selectedKind];
  const selectedIndex = MONUMENT_ORDER.indexOf(selectedKind);
  const previousMonumentName =
    selectedIndex > 0 ? MONUMENT_DEFINITIONS[MONUMENT_ORDER[selectedIndex - 1]].name : null;
  const selectedProgress = monuments?.[selectedKind] ?? { built: false, contributed: {} };
  const isSelectedUnlocked = IS_MONUMENT_UNLOCKED(selectedKind, monuments);
  const isSelectedBuilt = selectedProgress.built;
  const isSelectedReady = IS_MONUMENT_READY_TO_UNVEIL(selectedKind, selectedProgress);
  const selectedImage = MONUMENT_IMAGES[selectedKind];

  const costEntries = (Object.keys(selectedDef.cost) as MonumentCostKey[]).filter(
    (key) => (selectedDef.cost[key] || 0) > 0
  );

  const overallProgressPct = useMemo(() => {
    if (isSelectedBuilt) {
      return 100;
    }
    let totalReq = 0;
    let totalDone = 0;
    for (const key of costEntries) {
      const req = selectedDef.cost[key] || 0;
      const done = Math.min(req, selectedProgress.contributed[key] || 0);
      totalReq += req;
      totalDone += done;
    }
    if (totalReq <= 0) {
      return 0;
    }
    return Math.round((totalDone / totalReq) * 100);
  }, [costEntries, isSelectedBuilt, selectedDef.cost, selectedProgress.contributed]);

  const handleSelectMonument = (kind: MonumentKind) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedKind(kind);
  };

  const handleContribute = (resourceKey: MonumentCostKey, amount: number) => {
    const res = contributeToMonument(selectedKind, resourceKey, amount);
    if (res.success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };

  const handleUnveil = () => {
    const res = unveilMonument(selectedKind);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const nextIndex = selectedIndex + 1;
      if (nextIndex < MONUMENT_ORDER.length) {
        setSelectedKind(MONUMENT_ORDER[nextIndex]);
      }
    }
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
            <Landmark size={19} color={COLORS.GOLD} style={{ marginRight: 8 }} />
            <Text style={styles.title}>City Monuments</Text>
            <View style={styles.countPill}>
              <Text style={styles.countText}>
                <Text style={styles.bold}>{builtCount}</Text> / {MONUMENT_ORDER.length} Unveiled
              </Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <View style={styles.attractPill}>
              <Sparkles size={12} color={COLORS.GOLD} />
              <Text style={styles.attractText}>+{totalAttractiveness} Attractiveness</Text>
            </View>
          </View>
        </View>

        {/* Two-Column Landscape Layout */}
        <View style={styles.columns}>
          {/* Left Column: All Monuments Gallery */}
          <View style={styles.leftCol}>
            {MONUMENT_ORDER.map((kind, idx) => {
              const def = MONUMENT_DEFINITIONS[kind];
              const prog = monuments?.[kind] ?? { built: false, contributed: {} };
              const unlocked = IS_MONUMENT_UNLOCKED(kind, monuments);
              const ready = IS_MONUMENT_READY_TO_UNVEIL(kind, prog);
              const isSelected = kind === selectedKind;
              const imgSource = MONUMENT_IMAGES[kind];

              return (
                <TouchableOpacity
                  key={kind}
                  style={[
                    styles.monumentRow,
                    isSelected && styles.monumentRowSelected,
                    !unlocked && styles.monumentRowLocked,
                  ]}
                  onPress={() => handleSelectMonument(kind)}
                  activeOpacity={0.8}
                >
                  {/* Thumbnail Placeholder / Image */}
                  <View
                    style={[
                      styles.thumbBox,
                      { borderColor: unlocked ? def.accentColor : COLORS.SURFACE_BORDER },
                    ]}
                  >
                    {imgSource ? (
                      <Image source={imgSource} style={styles.thumbImg} />
                    ) : unlocked ? (
                      renderMonumentPlaceholderIcon(kind, 20, def.accentColor)
                    ) : (
                      <Lock size={16} color={COLORS.TEXT_SUBTLE} />
                    )}
                  </View>

                  <View style={styles.rowBody}>
                    <View style={styles.rowTop}>
                      <Text
                        style={[styles.rowName, !unlocked && styles.textMuted]}
                        numberOfLines={1}
                      >
                        {idx + 1}. {def.name}
                      </Text>

                      {prog.built ? (
                        <View style={[styles.statusBadge, styles.statusBuilt]}>
                          <CheckCircle2 size={10} color={COLORS.SUCCESS} />
                          <Text style={[styles.statusText, { color: COLORS.SUCCESS }]}>Built</Text>
                        </View>
                      ) : ready ? (
                        <View style={[styles.statusBadge, styles.statusReady]}>
                          <Sparkles size={10} color={COLORS.GOLD} />
                          <Text style={[styles.statusText, { color: COLORS.GOLD }]}>Ready</Text>
                        </View>
                      ) : unlocked ? (
                        <View style={[styles.statusBadge, styles.statusActive]}>
                          <Text style={[styles.statusText, { color: COLORS.PRIMARY_LIGHT }]}>
                            Active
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

                    <Text style={styles.rowMeta}>
                      +{def.attractivenessBoost} Attractiveness
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Right Column: Selected Monument Construction & Showcase */}
          <View style={styles.rightCol}>
            <View style={styles.detailCard}>
              {/* Artwork Showcase + Info */}
              <View style={styles.showcaseRow}>
                <View
                  style={[
                    styles.artworkFrame,
                    {
                      borderColor: isSelectedUnlocked
                        ? selectedDef.accentColor
                        : COLORS.SURFACE_BORDER,
                    },
                  ]}
                >
                  {selectedImage ? (
                    <Image
                      source={selectedImage}
                      style={[styles.artworkImg, !isSelectedUnlocked && styles.lockedArtwork]}
                    />
                  ) : (
                    <>
                      {isSelectedUnlocked ? (
                        renderMonumentPlaceholderIcon(
                          selectedKind,
                          32,
                          selectedDef.accentColor
                        )
                      ) : (
                        <Lock size={28} color={COLORS.TEXT_SUBTLE} />
                      )}
                      <Text style={styles.placeholderTag}>Art Placeholder</Text>
                    </>
                  )}
                </View>

                <View style={styles.showcaseInfo}>
                  <View style={styles.detailTitleRow}>
                    <Text style={styles.detailTitle}>{selectedDef.name}</Text>
                    <View style={styles.boostChip}>
                      <Text style={styles.boostChipText}>
                        +{selectedDef.attractivenessBoost} Attract
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.detailDesc}>{selectedDef.description}</Text>

                  {isSelectedUnlocked && !isSelectedBuilt && (
                    <View style={styles.overallBarWrap}>
                      <View style={styles.overallBarHeader}>
                        <Text style={styles.overallBarLabel}>Construction Progress</Text>
                        <Text style={styles.overallBarVal}>{overallProgressPct}%</Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            {
                              width: `${overallProgressPct}%`,
                              backgroundColor: isSelectedReady
                                ? COLORS.SUCCESS
                                : COLORS.GOLD,
                            },
                          ]}
                        />
                      </View>
                    </View>
                  )}
                </View>
              </View>

              {/* State-Specific Body */}
              {isSelectedBuilt ? (
                <View style={styles.builtBanner}>
                  <CheckCircle2 size={16} color={COLORS.SUCCESS} style={{ marginRight: 8 }} />
                  <Text style={styles.builtBannerText}>
                    Unveiled! Permanently grants +{selectedDef.attractivenessBoost} City
                    Attractiveness.
                  </Text>
                </View>
              ) : !isSelectedUnlocked ? (
                <View style={styles.lockedSection}>
                  <View style={styles.lockedBanner}>
                    <Lock size={14} color={COLORS.TEXT_SUBTLE} style={{ marginRight: 6 }} />
                    <Text style={styles.lockedBannerText}>
                      Unveil {previousMonumentName} first to unlock construction.
                    </Text>
                  </View>

                  <Text style={styles.previewHeading}>Required Resources</Text>
                  <View style={styles.previewRow}>
                    {costEntries.map((key) => (
                      <View key={key} style={styles.previewChip}>
                        <Image
                          source={RESOURCE_IMAGES[COST_KEY_TO_RESOURCE[key]]}
                          style={styles.resIcon}
                        />
                        <Text style={styles.previewChipText}>
                          {selectedDef.cost[key]} {COST_KEY_LABELS[key]}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={styles.contributeSection}>
                  {costEntries.map((key) => {
                    const required = selectedDef.cost[key] || 0;
                    const contributed = Math.min(
                      required,
                      selectedProgress.contributed[key] || 0
                    );
                    const remaining = Math.max(0, required - contributed);
                    const available = Math.floor(resources[key] || 0);
                    const pct = required > 0 ? Math.min(100, (contributed / required) * 100) : 100;
                    const isFulfilled = remaining === 0;
                    const canDonate = !isFulfilled && available > 0;

                    return (
                      <View key={key} style={styles.reqRow}>
                        <View style={styles.reqLeft}>
                          <View style={styles.reqLabelRow}>
                            <Image
                              source={RESOURCE_IMAGES[COST_KEY_TO_RESOURCE[key]]}
                              style={styles.resIcon}
                            />
                            <Text style={styles.reqName}>{COST_KEY_LABELS[key]}</Text>
                            <Text style={styles.reqNums}>
                              <Text
                                style={[
                                  styles.bold,
                                  isFulfilled && { color: COLORS.SUCCESS },
                                ]}
                              >
                                {contributed}
                              </Text>{' '}
                              / {required}
                            </Text>
                            <Text style={styles.reqOwned}>(Have {available})</Text>
                          </View>

                          <View style={styles.miniBarTrack}>
                            <View
                              style={[
                                styles.miniBarFill,
                                {
                                  width: `${pct}%`,
                                  backgroundColor: isFulfilled
                                    ? COLORS.SUCCESS
                                    : COLORS.PRIMARY_LIGHT,
                                },
                              ]}
                            />
                          </View>
                        </View>

                        <View style={styles.stepGroup}>
                          {isFulfilled ? (
                            <View style={styles.donePill}>
                              <CheckCircle2 size={12} color={COLORS.SUCCESS} />
                              <Text style={styles.donePillText}>Done</Text>
                            </View>
                          ) : (
                            <>
                              <TouchableOpacity
                                style={[styles.stepBtn, !canDonate && styles.stepBtnDisabled]}
                                onPress={() => handleContribute(key, key === 'gold' ? 100 : 10)}
                                disabled={!canDonate}
                                activeOpacity={0.75}
                              >
                                <Text style={styles.stepBtnText}>
                                  +{key === 'gold' ? 100 : 10}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[styles.stepBtn, !canDonate && styles.stepBtnDisabled]}
                                onPress={() => handleContribute(key, key === 'gold' ? 250 : 50)}
                                disabled={!canDonate}
                                activeOpacity={0.75}
                              >
                                <Text style={styles.stepBtnText}>
                                  +{key === 'gold' ? 250 : 50}
                                </Text>
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={[
                                  styles.stepBtn,
                                  styles.maxBtn,
                                  !canDonate && styles.stepBtnDisabled,
                                ]}
                                onPress={() => handleContribute(key, remaining)}
                                disabled={!canDonate}
                                activeOpacity={0.75}
                              >
                                <Text style={[styles.stepBtnText, styles.maxBtnText]}>Max</Text>
                              </TouchableOpacity>
                            </>
                          )}
                        </View>
                      </View>
                    );
                  })}

                  <TouchableOpacity
                    style={[
                      styles.unveilBtn,
                      !isSelectedReady && styles.unveilBtnDisabled,
                    ]}
                    onPress={handleUnveil}
                    disabled={!isSelectedReady}
                    activeOpacity={0.85}
                  >
                    <Sparkles
                      size={15}
                      color={isSelectedReady ? COLORS.BACKGROUND : COLORS.TEXT_SUBTLE}
                    />
                    <Text
                      style={[
                        styles.unveilBtnText,
                        !isSelectedReady && styles.unveilBtnTextDisabled,
                      ]}
                    >
                      {isSelectedReady
                        ? `Unveil ${selectedDef.name}`
                        : 'Fund all resources to unveil'}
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
  attractPill: {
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
  attractText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  bold: {
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  textMuted: {
    color: COLORS.TEXT_MUTED,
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
  monumentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.MD,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 10,
  },
  monumentRowSelected: {
    borderColor: COLORS.GOLD,
    backgroundColor: COLORS.SURFACE_CARD,
  },
  monumentRowLocked: {
    opacity: 0.65,
  },
  thumbBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.SM,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImg: {
    width: 34,
    height: 34,
    resizeMode: 'contain',
  },
  rowBody: {
    flex: 1,
    gap: 2,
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
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  statusBuilt: {
    backgroundColor: COLORS.SUCCESS_BG,
    borderColor: COLORS.SUCCESS,
  },
  statusReady: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD,
  },
  statusActive: {
    backgroundColor: COLORS.BACKGROUND,
    borderColor: COLORS.PRIMARY_LIGHT,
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
    gap: SPACING.SM,
  },
  showcaseRow: {
    flexDirection: 'row',
    gap: SPACING.MD,
    alignItems: 'center',
  },
  artworkFrame: {
    width: 82,
    height: 82,
    borderRadius: RADIUS.MD,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    padding: 4,
    overflow: 'hidden',
  },
  artworkImg: {
    width: 74,
    height: 74,
    resizeMode: 'contain',
  },
  lockedArtwork: {
    opacity: 0.35,
  },
  placeholderTag: {
    fontSize: 8,
    color: COLORS.TEXT_SUBTLE,
    textAlign: 'center',
  },
  showcaseInfo: {
    flex: 1,
    gap: 4,
  },
  detailTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  detailTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  boostChip: {
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  boostChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  detailDesc: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    lineHeight: 15,
  },
  overallBarWrap: {
    marginTop: 4,
    gap: 3,
  },
  overallBarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  overallBarLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
  },
  overallBarVal: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.BACKGROUND,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  builtBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SUCCESS_BG,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
    padding: SPACING.SM,
  },
  builtBannerText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.SUCCESS,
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
  lockedBannerText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.TEXT_SUBTLE,
  },
  previewHeading: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_SUBTLE,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  previewChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  contributeSection: {
    gap: 8,
  },
  reqRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 10,
  },
  reqLeft: {
    flex: 1,
    gap: 5,
  },
  reqLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resIcon: {
    width: 14,
    height: 14,
    resizeMode: 'contain',
  },
  reqName: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  reqNums: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  reqOwned: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
  },
  miniBarTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.SURFACE,
    overflow: 'hidden',
  },
  miniBarFill: {
    height: '100%',
    borderRadius: 2,
  },
  stepGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  stepBtn: {
    backgroundColor: COLORS.SURFACE_CARD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stepBtnDisabled: {
    opacity: 0.35,
  },
  stepBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  maxBtn: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD_MUTED,
  },
  maxBtnText: {
    color: COLORS.GOLD,
  },
  donePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    backgroundColor: COLORS.SUCCESS_BG,
  },
  donePillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
  unveilBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.GOLD,
    borderRadius: RADIUS.MD,
    paddingVertical: 10,
    marginTop: 2,
  },
  unveilBtnDisabled: {
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  unveilBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.BACKGROUND,
  },
  unveilBtnTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
});
