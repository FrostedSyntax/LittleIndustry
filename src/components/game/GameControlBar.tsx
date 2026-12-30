import * as Haptics from 'expo-haptics';
import { router, usePathname } from 'expo-router';
import { AlertTriangle, Bell, FastForward, Landmark, Pause, Play } from 'lucide-react-native';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RESOURCE_IMAGES } from '../../constants/assets';
import { IS_MONUMENT_READY_TO_UNVEIL, MONUMENT_ORDER } from '../../constants/game';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useGameStore } from '../../store/useGameStore';
import { NotificationUrgency, ResourceKind } from '../../types/game';

interface GameControlBarProps {
  dayProgress: number;
  onOpenRationsModal: () => void;
}

export const GameControlBar: React.FC<GameControlBarProps> = ({
  dayProgress,
  onOpenRationsModal,
}) => {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const day = useGameStore((state) => state.day);
  const timeSpeed = useGameStore((state) => state.timeSpeed);
  const setTimeSpeed = useGameStore((state) => state.setTimeSpeed);
  const togglePause = useGameStore((state) => state.togglePause);
  const resources = useGameStore((state) => state.resources);
  const monuments = useGameStore((state) => state.monuments);
  const alerts = useGameStore((state) => state.alerts);
  const openAlertsModal = useGameStore((state) => state.openAlertsModal);

  const unreadAlerts = (alerts ?? []).filter((a) => !a.read);
  const unreadCount = unreadAlerts.length;
  const hasUnreadSevere = unreadAlerts.some((a) => a.urgency === NotificationUrgency.SEVERE);
  const hasUnreadUrgent = unreadAlerts.some((a) => a.urgency === NotificationUrgency.URGENT);

  const isMonumentsActive = pathname === '/monuments';
  const builtMonumentsCount = MONUMENT_ORDER.filter((kind) => monuments?.[kind]?.built).length;
  const hasReadyMonument = MONUMENT_ORDER.some((kind) =>
    IS_MONUMENT_READY_TO_UNVEIL(kind, monuments?.[kind])
  );
  const isLowRations = resources.food <= 0 && resources.rations < 10;

  const handleTogglePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    togglePause();
  };

  const handleOpenAlerts = () => {
    Haptics.selectionAsync().catch(() => {});
    openAlertsModal();
  };

  const handleOpenMonuments = () => {
    Haptics.selectionAsync().catch(() => {});
    if (isMonumentsActive) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.navigate('/');
      }
    } else {
      router.navigate('/monuments');
    }
  };

  return (
    <View style={styles.wrapper}>
      {/* Day Progress Meter along top edge */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressBar,
            { width: `${Math.min(100, Math.max(0, dayProgress * 100))}%` },
          ]}
        />
      </View>

      <View
        style={[
          styles.primaryBar,
          {
            paddingLeft: Math.max(insets.left, SPACING.MD),
            paddingRight: Math.max(insets.right, SPACING.MD),
          },
        ]}
      >
        <View style={styles.primaryRow}>
          <View style={styles.leftGroup}>
            <View style={styles.dayBadge}>
              <Text style={styles.dayLabel}>DAY</Text>
              <Text style={styles.dayValue}>{day}</Text>
            </View>

            <View style={styles.speedControls}>
              <TouchableOpacity
                style={[styles.speedButton, timeSpeed === 0 && styles.speedButtonActive]}
                onPress={handleTogglePause}
                activeOpacity={0.7}
              >
                {timeSpeed === 0 ? (
                  <Play size={16} color={COLORS.SUCCESS} fill={COLORS.SUCCESS} />
                ) : (
                  <Pause size={16} color={COLORS.TEXT_MAIN} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.speedButton, timeSpeed === 1 && styles.speedButtonActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setTimeSpeed(1);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.speedText, timeSpeed === 1 && styles.speedTextActive]}>1x</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.speedButton, timeSpeed === 2 && styles.speedButtonActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setTimeSpeed(2);
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.speedText, timeSpeed === 2 && styles.speedTextActive]}>2x</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.speedButton, timeSpeed === 3 && styles.speedButtonActive]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                  setTimeSpeed(3);
                }}
                activeOpacity={0.7}
              >
                <FastForward size={15} color={timeSpeed === 3 ? COLORS.GOLD : COLORS.TEXT_MUTED} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.primaryPills}>
            <TouchableOpacity
              style={[
                styles.alertsPill,
                hasUnreadSevere && styles.alertsPillSevere,
                !hasUnreadSevere && hasUnreadUrgent && styles.alertsPillUrgent,
                !hasUnreadSevere && !hasUnreadUrgent && unreadCount > 0 && styles.alertsPillUnread,
              ]}
              onPress={handleOpenAlerts}
              activeOpacity={0.8}
              accessibilityLabel="City Alerts"
            >
              <Bell
                size={15}
                color={
                  hasUnreadSevere
                    ? COLORS.DANGER
                    : hasUnreadUrgent
                      ? COLORS.WARNING
                      : unreadCount > 0
                        ? COLORS.GOLD
                        : COLORS.TEXT_MAIN
                }
              />
              {unreadCount > 0 && (
                <View
                  style={[
                    styles.unreadBadge,
                    hasUnreadSevere && styles.unreadBadgeSevere,
                    !hasUnreadSevere && hasUnreadUrgent && styles.unreadBadgeUrgent,
                  ]}
                >
                  <Text style={styles.unreadBadgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.monumentsPill,
                isMonumentsActive && styles.monumentsPillActive,
                hasReadyMonument && !isMonumentsActive && styles.monumentsPillReady,
              ]}
              onPress={handleOpenMonuments}
              activeOpacity={0.8}
              accessibilityLabel="City Monuments"
            >
              <Landmark
                size={15}
                color={isMonumentsActive || hasReadyMonument ? COLORS.GOLD : COLORS.TEXT_MAIN}
              />
              <Text
                style={[
                  styles.monumentsText,
                  (isMonumentsActive || hasReadyMonument) && styles.monumentsTextActive,
                ]}
              >
                {builtMonumentsCount}/{MONUMENT_ORDER.length}
              </Text>
              {hasReadyMonument && !isMonumentsActive && <View style={styles.readyDot} />}
            </TouchableOpacity>

            <View style={styles.goldPill}>
              <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.pillIcon} />
              <Text style={styles.goldText}>{Math.floor(resources.gold)}</Text>
            </View>

            <TouchableOpacity
              style={[styles.rationsPill, isLowRations && styles.rationsPillWarning]}
              onPress={onOpenRationsModal}
              activeOpacity={0.8}
            >
              {isLowRations ? (
                <AlertTriangle size={14} color={COLORS.DANGER} style={styles.warningIcon} />
              ) : (
                <Image source={RESOURCE_IMAGES[ResourceKind.FOOD]} style={styles.pillIcon} />
              )}
              <Text style={[styles.rationsText, isLowRations && styles.rationsTextWarning]}>
                {Math.floor(resources.food + resources.rations)}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.SURFACE,
    borderTopWidth: 1,
    borderTopColor: COLORS.SURFACE_BORDER,
  },
  progressTrack: {
    height: 3,
    backgroundColor: COLORS.BACKGROUND,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.GOLD,
  },
  primaryBar: {
    paddingVertical: 5,
  },
  primaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.SM,
    minHeight: 38,
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.SM,
  },
  dayBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  dayLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
    marginRight: 4,
  },
  dayValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  speedControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    padding: 3,
    gap: 2,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  speedButton: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.SM,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 36,
    minHeight: 32,
  },
  speedButtonActive: {
    backgroundColor: COLORS.SURFACE_CARD,
  },
  speedText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
  },
  speedTextActive: {
    color: COLORS.GOLD,
  },
  primaryPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  alertsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    minHeight: 32,
  },
  alertsPillUnread: {
    borderColor: COLORS.GOLD_MUTED,
  },
  alertsPillUrgent: {
    backgroundColor: COLORS.WARNING_BG,
    borderColor: COLORS.WARNING,
  },
  alertsPillSevere: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  unreadBadge: {
    marginLeft: 4,
    backgroundColor: COLORS.GOLD,
    borderRadius: RADIUS.FULL,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadgeUrgent: {
    backgroundColor: COLORS.WARNING,
  },
  unreadBadgeSevere: {
    backgroundColor: COLORS.DANGER,
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.BACKGROUND,
  },
  monumentsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  monumentsPillActive: {
    backgroundColor: COLORS.GOLD_BG,
    borderColor: COLORS.GOLD,
  },
  monumentsPillReady: {
    borderColor: COLORS.GOLD_MUTED,
  },
  monumentsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    marginLeft: 5,
  },
  monumentsTextActive: {
    color: COLORS.GOLD,
  },
  readyDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: COLORS.GOLD,
    marginLeft: 5,
  },
  goldPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.GOLD_BG,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
  },
  goldText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.GOLD,
    marginLeft: 5,
  },
  rationsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  rationsPillWarning: {
    backgroundColor: COLORS.DANGER_BG,
    borderColor: COLORS.DANGER,
  },
  warningIcon: {
    marginRight: 2,
  },
  rationsText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    marginLeft: 5,
  },
  rationsTextWarning: {
    color: COLORS.DANGER,
  },
  pillIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
});
