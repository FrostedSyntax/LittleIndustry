import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookOpen, Clock, AlertTriangle, Skull } from 'lucide-react-native';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { DayResult, ResourceKind } from '../../../types/game';

const FORMAT_DAY_YIELDS = (entry: DayResult): { kind: ResourceKind; val: number }[] => {
  const yields: { kind: ResourceKind; val: number }[] = [];
  if (entry.woodHarvested > 0) {
    yields.push({ kind: ResourceKind.WOOD, val: entry.woodHarvested });
  }
  if (entry.planksCreated > 0) {
    yields.push({ kind: ResourceKind.PLANKS, val: entry.planksCreated });
  }
  if (entry.stoneHarvested > 0) {
    yields.push({ kind: ResourceKind.STONE, val: entry.stoneHarvested });
  }
  if (entry.bricksCreated > 0) {
    yields.push({ kind: ResourceKind.BRICKS, val: entry.bricksCreated });
  }
  if (entry.metalHarvested > 0) {
    yields.push({ kind: ResourceKind.METAL, val: entry.metalHarvested });
  }
  if (entry.beamsCreated > 0) {
    yields.push({ kind: ResourceKind.BEAMS, val: entry.beamsCreated });
  }
  if (entry.cropsGrown > 0) {
    yields.push({ kind: ResourceKind.CROPS, val: entry.cropsGrown });
  }
  if (entry.foodProduced > 0) {
    yields.push({ kind: ResourceKind.FOOD, val: entry.foodProduced });
  }
  return yields;
};

export const AlmanacPanel: React.FC = () => {
  const insets = useSafeAreaInsets();
  const dayHistory = useGameStore((state) => state.dayHistory);

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: Math.max(insets.top, SPACING.SM),
          paddingRight: Math.max(insets.right, SPACING.MD),
        },
      ]}
    >
      {/* Header Row */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <BookOpen size={19} color={COLORS.GOLD} style={{ marginRight: 8 }} />
          <View>
            <Text style={styles.title}>City Almanac</Text>
            <Text style={styles.subtitle}>Recent Day Log (Last 20 Days) &amp; Supply Chain Guide</Text>
          </View>
        </View>
      </View>

      {/* Two-Column Body */}
      <View style={styles.columns}>
        {/* Left: Recent Day Log */}
        <View style={[styles.panelCard, styles.leftCol]}>
          <View style={styles.cardTitleRow}>
            <Clock size={14} color={COLORS.PRIMARY_LIGHT} style={{ marginRight: 6 }} />
            <Text style={styles.cardTitle}>Recent Day Log</Text>
          </View>

          {dayHistory.length === 0 ? (
            <View style={styles.emptyLog}>
              <Text style={styles.emptyLogText}>
                No completed days yet. Daily production and feeding events will be recorded here.
              </Text>
            </View>
          ) : (
            <ScrollView
              style={styles.logScroll}
              contentContainerStyle={styles.logContent}
              showsVerticalScrollIndicator={false}
            >
              {dayHistory.map((entry) => {
                const yields = FORMAT_DAY_YIELDS(entry);
                const hasWarning = entry.starvingWorkersCount > 0 || entry.deadWorkersCount > 0;
                const autoSellGold = entry.autoSellEarnings || 0;
                const passiveGold =
                  (entry.interestReceived || 0) +
                  (entry.tourismEarnings || 0) +
                  (entry.restaurantEarnings || 0) +
                  (entry.taxCollected || 0) +
                  autoSellGold;
                const newResidents = entry.newResidents || 0;

                return (
                  <View
                    key={entry.day}
                    style={[styles.logRow, hasWarning && styles.logRowWarning]}
                  >
                    <View style={styles.logRowTop}>
                      <Text style={styles.logDay}>Day {entry.day}</Text>
                      <Text style={styles.logFood}>
                        Ate {entry.foodConsumed.toFixed(1)} food
                        {passiveGold > 0 ? ` · +${Math.floor(passiveGold)}G` : ''}
                        {autoSellGold > 0 ? ` (${autoSellGold.toFixed(1)}G auto)` : ''}
                        {newResidents !== 0
                          ? ` · ${newResidents > 0 ? '+' : ''}${newResidents} res`
                          : ''}
                      </Text>
                    </View>

                    {yields.length > 0 && (
                      <View style={styles.yieldsWrap}>
                        {yields.map((y) => (
                          <View key={y.kind} style={styles.yieldChip}>
                            <Image source={RESOURCE_IMAGES[y.kind]} style={styles.yieldIcon} />
                            <Text style={styles.yieldText}>+{y.val.toFixed(1)}</Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {hasWarning && (
                      <View style={styles.eventBadgesRow}>
                        {entry.starvingWorkersCount > 0 && (
                          <View style={styles.warnBadge}>
                            <AlertTriangle size={11} color={COLORS.WARNING} />
                            <Text style={styles.warnBadgeText}>
                              {entry.starvingWorkersCount} starving
                            </Text>
                          </View>
                        )}
                        {entry.deadWorkersCount > 0 && (
                          <View style={styles.deathBadge}>
                            <Skull size={11} color={COLORS.DANGER} />
                            <Text style={styles.deathBadgeText}>
                              {entry.deadWorkersCount} perished
                            </Text>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Right: Industrial Supply Chains & Rules */}
        <ScrollView
          style={styles.rightCol}
          contentContainerStyle={styles.rightColContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.panelCard}>
            <Text style={styles.cardTitle}>Industrial Supply Chains</Text>

            <View style={styles.chainRow}>
              <Text style={styles.chainSector}>🌲 Logging</Text>
              <Text style={styles.chainText}>
                Hut (Lumberjack) → Wood → Sawmill (Carpenter) → Planks
              </Text>
            </View>

            <View style={styles.chainRow}>
              <Text style={styles.chainSector}>⛏️ Masonry</Text>
              <Text style={styles.chainText}>
                Stone Quarry (Hewer) → Stone → Workshop (Stonemason) → Bricks
              </Text>
            </View>

            <View style={styles.chainRow}>
              <Text style={styles.chainSector}>⚒️ Smithing</Text>
              <Text style={styles.chainText}>
                Mine (Miner) → Metal → Forge (Blacksmith) → Beams
              </Text>
            </View>

            <View style={styles.chainRow}>
              <Text style={styles.chainSector}>🌾 Farming</Text>
              <Text style={styles.chainText}>
                Farm (Farmer) → Crops → Kitchen (Cook) → Food
              </Text>
            </View>

            <View style={styles.survivalNote}>
              <Text style={styles.survivalTitle}>Survival Rule</Text>
              <Text style={styles.survivalBody}>
                Workers eat fresh Food first, then emergency Rations. Three consecutive days
                without food causes starvation deaths.
              </Text>
            </View>
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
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
  columns: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  leftCol: {
    flex: 1.25,
  },
  rightCol: {
    flex: 1,
  },
  rightColContent: {
    flexGrow: 1,
  },
  panelCard: {
    flex: 1,
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.LG,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 6,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  emptyLog: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.MD,
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
  },
  emptyLogText: {
    fontSize: 11,
    color: COLORS.TEXT_SUBTLE,
    textAlign: 'center',
  },
  logScroll: {
    flex: 1,
  },
  logContent: {
    gap: 6,
    paddingBottom: 4,
  },
  logRow: {
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    gap: 4,
  },
  logRowWarning: {
    borderColor: COLORS.DANGER,
    backgroundColor: 'rgba(127, 29, 29, 0.35)',
  },
  logRowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logDay: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  logFood: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
  },
  yieldsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  yieldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  yieldIcon: {
    width: 11,
    height: 11,
    resizeMode: 'contain',
  },
  yieldText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.SUCCESS,
  },
  eventBadgesRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 2,
  },
  warnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.WARNING_BG,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  warnBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.WARNING,
  },
  deathBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.DANGER_BG,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  deathBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  chainRow: {
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: SPACING.SM,
    paddingVertical: 5,
    borderRadius: RADIUS.MD,
  },
  chainSector: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    marginBottom: 1,
  },
  chainText: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
  },
  survivalNote: {
    marginTop: 'auto',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  survivalTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
    marginBottom: 2,
  },
  survivalBody: {
    fontSize: 10,
    color: COLORS.TEXT_MUTED,
    lineHeight: 14,
  },
});
