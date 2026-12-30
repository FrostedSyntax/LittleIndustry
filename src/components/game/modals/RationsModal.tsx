import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, Utensils, AlertTriangle } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import { MAX_RATIONS, RATION_PRICE } from '../../../constants/game';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { ResourceKind } from '../../../types/game';

interface RationsModalProps {
  visible: boolean;
  onClose: () => void;
}

const BUY_OPTIONS = [25, 50, 100];

export const RationsModal: React.FC<RationsModalProps> = ({ visible, onClose }) => {
  const resources = useGameStore((state) => state.resources);
  const buyRations = useGameStore((state) => state.buyRations);

  const currentRations = Math.floor(resources.rations);
  const currentFood = Math.floor(resources.food);
  const totalEdibles = currentFood + currentRations;

  const handleBuy = (amount: number) => {
    const res = buyRations(amount);
    if (res.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    }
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
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <Utensils size={17} color={COLORS.GOLD} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>Emergency Food Rations</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color={COLORS.TEXT_MUTED} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.description}>
              Workers consume food daily. If cooked meals run dry, they draw from emergency rations.
              If both are depleted, workers will starve and eventually perish!
            </Text>

            {totalEdibles <= 10 && (
              <View style={styles.alertBox}>
                <AlertTriangle size={16} color={COLORS.DANGER} style={{ marginRight: 8 }} />
                <Text style={styles.alertText}>
                  Food reserves are dangerously low! Buy rations now.
                </Text>
              </View>
            )}

            <View style={styles.statusBox}>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Fresh Meals</Text>
                <Text style={styles.statusVal}>{currentFood}</Text>
              </View>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Rations Stored</Text>
                <Text style={[styles.statusVal, { color: COLORS.GOLD }]}>
                  {currentRations} / {MAX_RATIONS}
                </Text>
              </View>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Rate</Text>
                <Text style={[styles.statusVal, { color: COLORS.GOLD }]}>{RATION_PRICE}G ea</Text>
              </View>
            </View>

            <View style={styles.optionsRow}>
              {BUY_OPTIONS.map((amount) => {
                const cost = Math.ceil(amount * RATION_PRICE);
                const canAfford = resources.gold >= cost && currentRations + amount <= MAX_RATIONS;

                return (
                  <TouchableOpacity
                    key={amount}
                    style={[styles.buyBtn, !canAfford && styles.buyBtnDisabled]}
                    onPress={() => handleBuy(amount)}
                    disabled={!canAfford}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.amountText}>+{amount} Rations</Text>
                    <View style={styles.costRow}>
                      <Image source={RESOURCE_IMAGES[ResourceKind.GOLD]} style={styles.goldIcon} />
                      <Text style={[styles.costText, !canAfford && styles.costTextDisabled]}>
                        {cost}G
                      </Text>
                    </View>
                  </TouchableOpacity>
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
    width: '88%',
    maxWidth: 540,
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
  content: {
    padding: SPACING.MD,
    gap: SPACING.SM,
  },
  description: {
    fontSize: 12,
    color: COLORS.TEXT_MUTED,
    lineHeight: 17,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.DANGER_BG,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.DANGER,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.DANGER,
  },
  statusBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.SURFACE_CARD,
    borderRadius: RADIUS.MD,
    padding: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-around',
  },
  statusCol: {
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    marginBottom: 2,
  },
  statusVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  buyBtn: {
    flex: 1,
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
  },
  buyBtnDisabled: {
    backgroundColor: COLORS.SURFACE_BORDER,
    borderColor: 'transparent',
    opacity: 0.6,
  },
  amountText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
    marginBottom: 3,
  },
  costRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  goldIcon: {
    width: 12,
    height: 12,
    resizeMode: 'contain',
  },
  costText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  costTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
});
