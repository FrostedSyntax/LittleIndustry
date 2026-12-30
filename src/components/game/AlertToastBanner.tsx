import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AlertCircle, AlertTriangle, Bell, Info, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { ALERT_TOAST_DURATION_MS } from '../../constants/game';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useGameStore } from '../../store/useGameStore';
import { NotificationUrgency } from '../../types/game';

const GET_TOAST_THEME = (urgency: NotificationUrgency) => {
  if (urgency === NotificationUrgency.SEVERE) {
    return {
      bg: COLORS.DANGER_BG,
      border: COLORS.DANGER,
      accent: COLORS.DANGER,
    };
  }
  if (urgency === NotificationUrgency.URGENT) {
    return {
      bg: COLORS.WARNING_BG,
      border: COLORS.WARNING,
      accent: COLORS.WARNING,
    };
  }
  if (urgency === NotificationUrgency.NORMAL) {
    return {
      bg: COLORS.SURFACE_CARD,
      border: COLORS.GOLD_MUTED,
      accent: COLORS.GOLD,
    };
  }
  return {
    bg: COLORS.SURFACE_CARD,
    border: COLORS.SURFACE_BORDER,
    accent: COLORS.PRIMARY_LIGHT,
  };
};

const renderUrgencyIcon = (urgency: NotificationUrgency, color: string) => {
  if (urgency === NotificationUrgency.SEVERE) {
    return <AlertCircle size={18} color={color} />;
  }
  if (urgency === NotificationUrgency.URGENT) {
    return <AlertTriangle size={18} color={color} />;
  }
  if (urgency === NotificationUrgency.NORMAL) {
    return <Bell size={17} color={color} />;
  }
  return <Info size={17} color={color} />;
};

export const AlertToastBanner: React.FC = () => {
  const insets = useSafeAreaInsets();
  const activeToastAlertId = useGameStore((state) => state.activeToastAlertId);
  const alerts = useGameStore((state) => state.alerts);
  const dismissToast = useGameStore((state) => state.dismissToast);
  const openAlertsModal = useGameStore((state) => state.openAlertsModal);

  const activeAlert = activeToastAlertId
    ? (alerts ?? []).find((a) => a.id === activeToastAlertId) ?? null
    : null;

  useEffect(() => {
    if (!activeAlert) {
      return;
    }

    if (activeAlert.urgency === NotificationUrgency.SEVERE) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    } else if (activeAlert.urgency === NotificationUrgency.URGENT) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    } else {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }

    const timer = setTimeout(() => {
      dismissToast();
    }, ALERT_TOAST_DURATION_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [activeAlert, dismissToast]);

  if (!activeAlert) {
    return null;
  }

  const theme = GET_TOAST_THEME(activeAlert.urgency);

  const handleOpenInbox = () => {
    Haptics.selectionAsync().catch(() => {});
    openAlertsModal();
  };

  return (
    <View
      style={[styles.wrapper, { bottom: 42 + insets.bottom + 58 }]}
      pointerEvents="box-none"
    >
      <TouchableOpacity
        style={[
          styles.container,
          { backgroundColor: theme.bg, borderColor: theme.border },
        ]}
        onPress={handleOpenInbox}
        activeOpacity={0.9}
      >
        <View style={styles.iconWrap}>{renderUrgencyIcon(activeAlert.urgency, theme.accent)}</View>

        <View style={styles.textContainer}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: theme.accent }]} numberOfLines={1}>
              {activeAlert.title}
            </Text>
            <Text style={styles.tapHint}>Tap to view</Text>
          </View>
          <Text style={styles.desc} numberOfLines={2}>
            {activeAlert.message}
          </Text>
        </View>

        <TouchableOpacity
          onPress={dismissToast}
          style={styles.closeBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <X size={15} color={COLORS.TEXT_MUTED} />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: SPACING.LG,
    zIndex: 100,
  },
  container: {
    width: '100%',
    maxWidth: 500,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.LG,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  iconWrap: {
    marginRight: SPACING.SM,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '800',
  },
  tapHint: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  desc: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.TEXT_MAIN,
    lineHeight: 15,
  },
  closeBtn: {
    padding: 4,
    marginLeft: SPACING.XS,
  },
});
