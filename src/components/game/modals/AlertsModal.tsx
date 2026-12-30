import React from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Info,
  Trash2,
  X,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, RADIUS, SPACING } from '../../../constants/theme';
import { useGameStore } from '../../../store/useGameStore';
import { AlertActionTarget, GameAlert, NotificationUrgency } from '../../../types/game';

interface AlertsModalProps {
  onOpenRationsModal: () => void;
}

const GET_URGENCY_META = (urgency: NotificationUrgency) => {
  if (urgency === NotificationUrgency.SEVERE) {
    return {
      label: 'Critical',
      accent: COLORS.DANGER,
      badgeBg: COLORS.DANGER_BG,
    };
  }
  if (urgency === NotificationUrgency.URGENT) {
    return {
      label: 'Urgent',
      accent: COLORS.WARNING,
      badgeBg: COLORS.WARNING_BG,
    };
  }
  if (urgency === NotificationUrgency.NORMAL) {
    return {
      label: 'Notice',
      accent: COLORS.GOLD,
      badgeBg: COLORS.GOLD_BG,
    };
  }
  return {
    label: 'Info',
    accent: COLORS.PRIMARY_LIGHT,
    badgeBg: COLORS.BACKGROUND,
  };
};

const GET_ACTION_LABEL = (target: AlertActionTarget): string => {
  if (target === 'rations') {
    return 'Buy Rations';
  }
  if (target === 'research') {
    return 'Research';
  }
  return 'Residential';
};

const renderAlertIcon = (urgency: NotificationUrgency, color: string) => {
  if (urgency === NotificationUrgency.SEVERE) {
    return <AlertCircle size={16} color={color} />;
  }
  if (urgency === NotificationUrgency.URGENT) {
    return <AlertTriangle size={16} color={color} />;
  }
  if (urgency === NotificationUrgency.NORMAL) {
    return <Bell size={15} color={color} />;
  }
  return <Info size={15} color={color} />;
};

export const AlertsModal: React.FC<AlertsModalProps> = ({ onOpenRationsModal }) => {
  const isAlertsModalOpen = useGameStore((state) => state.isAlertsModalOpen);
  const alerts = useGameStore((state) => state.alerts);
  const closeAlertsModal = useGameStore((state) => state.closeAlertsModal);
  const dismissAlert = useGameStore((state) => state.dismissAlert);
  const clearAllAlerts = useGameStore((state) => state.clearAllAlerts);

  const alertList = alerts ?? [];

  const handleJump = (alert: GameAlert) => {
    if (!alert.actionTarget) {
      return;
    }
    Haptics.selectionAsync().catch(() => {});
    closeAlertsModal();

    if (alert.actionTarget === 'rations') {
      onOpenRationsModal();
    } else if (alert.actionTarget === 'research') {
      router.navigate('/research');
    } else if (alert.actionTarget === 'residential') {
      router.navigate('/residential');
    }
  };

  const handleDismiss = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    dismissAlert(id);
  };

  const handleClearAll = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    clearAllAlerts();
  };

  return (
    <Modal
      visible={isAlertsModalOpen}
      transparent
      animationType="fade"
      supportedOrientations={['landscape', 'landscape-left', 'landscape-right']}
      onRequestClose={closeAlertsModal}
    >
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Bell size={17} color={COLORS.GOLD} style={styles.headerIcon} />
              <Text style={styles.headerTitle}>City Alerts</Text>
              <View style={styles.countPill}>
                <Text style={styles.countText}>{alertList.length}</Text>
              </View>
            </View>

            <View style={styles.headerRight}>
              {alertList.length > 0 && (
                <TouchableOpacity
                  style={styles.clearBtn}
                  onPress={handleClearAll}
                  activeOpacity={0.75}
                >
                  <Trash2 size={13} color={COLORS.TEXT_MUTED} />
                  <Text style={styles.clearBtnText}>Clear All</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                onPress={closeAlertsModal}
                style={styles.closeBtn}
                activeOpacity={0.7}
              >
                <X size={18} color={COLORS.TEXT_MUTED} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Body */}
          {alertList.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconCircle}>
                <CheckCircle2 size={26} color={COLORS.SUCCESS} />
              </View>
              <Text style={styles.emptyTitle}>All Clear</Text>
              <Text style={styles.emptySubtitle}>
                Important city warnings and research updates will appear here.
              </Text>
            </View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.scrollBody}
              showsVerticalScrollIndicator={false}
            >
              {alertList.map((alert) => {
                const meta = GET_URGENCY_META(alert.urgency);
                return (
                  <View
                    key={alert.id}
                    style={[styles.alertCard, { borderLeftColor: meta.accent }]}
                  >
                    <View style={styles.alertIconCol}>
                      {renderAlertIcon(alert.urgency, meta.accent)}
                    </View>

                    <View style={styles.alertBody}>
                      <View style={styles.alertTopRow}>
                        <Text style={styles.alertTitle} numberOfLines={1}>
                          {alert.title}
                        </Text>
                        <View
                          style={[
                            styles.urgencyPill,
                            { backgroundColor: meta.badgeBg, borderColor: meta.accent },
                          ]}
                        >
                          <Text style={[styles.urgencyText, { color: meta.accent }]}>
                            {meta.label}
                          </Text>
                        </View>
                        <Text style={styles.dayStamp}>Day {alert.day}</Text>
                      </View>

                      <Text style={styles.alertMessage}>{alert.message}</Text>
                    </View>

                    <View style={styles.alertActions}>
                      {alert.actionTarget && (
                        <TouchableOpacity
                          style={styles.jumpBtn}
                          onPress={() => handleJump(alert)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.jumpBtnText}>
                            {GET_ACTION_LABEL(alert.actionTarget)}
                          </Text>
                          <ChevronRight size={12} color={COLORS.GOLD} />
                        </TouchableOpacity>
                      )}

                      <TouchableOpacity
                        style={styles.dismissBtn}
                        onPress={() => handleDismiss(alert.id)}
                        activeOpacity={0.7}
                      >
                        <X size={14} color={COLORS.TEXT_SUBTLE} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 8, 14, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.MD,
  },
  dialog: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '86%',
    backgroundColor: COLORS.SURFACE,
    borderRadius: RADIUS.XL,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_BORDER,
    backgroundColor: COLORS.SURFACE_CARD,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerIcon: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
    marginRight: 8,
  },
  countPill: {
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.SM,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  clearBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MUTED,
  },
  closeBtn: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.XL,
    paddingHorizontal: SPACING.LG,
    gap: 6,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.FULL,
    backgroundColor: COLORS.SUCCESS_BG,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  emptySubtitle: {
    fontSize: 12,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
  },
  scrollBody: {
    padding: SPACING.MD,
    gap: SPACING.SM,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    borderLeftWidth: 3,
    paddingHorizontal: SPACING.SM,
    paddingVertical: SPACING.SM,
    gap: SPACING.SM,
  },
  alertIconCol: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertBody: {
    flex: 1,
    gap: 3,
  },
  alertTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  alertTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  urgencyPill: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
  },
  urgencyText: {
    fontSize: 9,
    fontWeight: '700',
  },
  dayStamp: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_SUBTLE,
  },
  alertMessage: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
    lineHeight: 15,
  },
  alertActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  jumpBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
    borderRadius: RADIUS.SM,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  jumpBtnText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.GOLD,
  },
  dismissBtn: {
    padding: 4,
  },
});
