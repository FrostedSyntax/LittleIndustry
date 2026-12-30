import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, DollarSign } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  RESOURCE_PRICES,
  SECTOR_CONFIGS,
  CALCULATE_MARKET_MULTIPLIER,
} from '../../../constants/game';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { BuildingKind, ResourceKind } from '../../../types/game';

interface SellModalProps {
  visible: boolean;
  onClose: () => void;
}

export const SellModal: React.FC<SellModalProps> = ({ visible, onClose }) => {
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const sellResource = useGameStore((state) => state.sellResource);

  const sectorConfig = SECTOR_CONFIGS[selectedSector];
  const itemsToSell = [sectorConfig.rawResource, sectorConfig.refinedResource];
  const marketCount = buildings[BuildingKind.MARKET] || 0;
  const marketMultiplier = CALCULATE_MARKET_MULTIPLIER(marketCount);
  const marketBoostPct = Math.round((marketMultiplier - 1) * 100);

  const handleSell = (resourceKind: ResourceKind, amount: number) => {
    const res = sellResource(resourceKind, amount);
    if (res.success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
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
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleRow}>
              <DollarSign size={17} color={COLORS.GOLD} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>Sell Goods for Gold</Text>
              {marketBoostPct > 0 && (
                <View style={styles.marketBoostBadge}>
                  <Text style={styles.marketBoostText}>+{marketBoostPct}% Market</Text>
                </View>
              )}
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color={COLORS.TEXT_MUTED} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.cardsRow}>
              {itemsToSell.map((resKind) => {
                const currentStock = Math.floor(resources[resKind] || 0);
                const basePrice = RESOURCE_PRICES[resKind] || 1;
                const effectivePrice = basePrice * marketMultiplier;

                return (
                  <View key={resKind} style={styles.card}>
                    <View style={styles.cardTop}>
                      <Image source={RESOURCE_IMAGES[resKind]} style={styles.resIcon} />
                      <View style={styles.cardInfo}>
                        <Text style={styles.resName}>{resKind.toUpperCase()}</Text>
                        <Text style={styles.priceText}>
                          <Text style={styles.goldHighlight}>
                            {Number(effectivePrice.toFixed(2))} Gold
                          </Text>{' '}
                          / unit
                        </Text>
                      </View>
                      <View style={styles.stockBadge}>
                        <Text style={styles.stockLabel}>Stored</Text>
                        <Text style={styles.stockValue}>{currentStock}</Text>
                      </View>
                    </View>

                    {/* Quick Sell Buttons */}
                    <View style={styles.sellBtnCol}>
                      <View style={styles.sellBtnRow}>
                        <TouchableOpacity
                          style={[styles.sellBtn, currentStock < 10 && styles.sellBtnDisabled]}
                          onPress={() => handleSell(resKind, 10)}
                          disabled={currentStock < 10}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.sellBtnText,
                              currentStock < 10 && styles.sellBtnTextDisabled,
                            ]}
                          >
                            Sell 10 (+{Math.floor(10 * effectivePrice)}G)
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[styles.sellBtn, currentStock < 50 && styles.sellBtnDisabled]}
                          onPress={() => handleSell(resKind, 50)}
                          disabled={currentStock < 50}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.sellBtnText,
                              currentStock < 50 && styles.sellBtnTextDisabled,
                            ]}
                          >
                            Sell 50 (+{Math.floor(50 * effectivePrice)}G)
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        style={[styles.sellAllBtn, currentStock <= 0 && styles.sellBtnDisabled]}
                        onPress={() => handleSell(resKind, currentStock)}
                        disabled={currentStock <= 0}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.sellAllBtnText,
                            currentStock <= 0 && styles.sellBtnTextDisabled,
                          ]}
                        >
                          Sell All (+{Math.floor(currentStock * effectivePrice)}G)
                        </Text>
                      </TouchableOpacity>
                    </View>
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
    maxWidth: 680,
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
  marketBoostBadge: {
    marginLeft: 8,
    backgroundColor: COLORS.SUCCESS_BG,
    borderWidth: 1,
    borderColor: COLORS.SUCCESS,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.SM,
  },
  marketBoostText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.SUCCESS,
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
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  resIcon: {
    width: 36,
    height: 36,
    resizeMode: 'contain',
    marginRight: SPACING.SM,
  },
  cardInfo: {
    flex: 1,
  },
  resName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  priceText: {
    fontSize: 11,
    color: COLORS.TEXT_MUTED,
  },
  goldHighlight: {
    color: COLORS.GOLD,
    fontWeight: '700',
  },
  stockBadge: {
    alignItems: 'flex-end',
    backgroundColor: COLORS.BACKGROUND,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.MD,
  },
  stockLabel: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.TEXT_SUBTLE,
  },
  stockValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.TEXT_MAIN,
  },
  sellBtnCol: {
    gap: 6,
  },
  sellBtnRow: {
    flexDirection: 'row',
    gap: 6,
  },
  sellBtn: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
    paddingVertical: 8,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
  },
  sellAllBtn: {
    backgroundColor: COLORS.GOLD_BG,
    borderWidth: 1,
    borderColor: COLORS.GOLD_MUTED,
    paddingVertical: 9,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
  },
  sellBtnDisabled: {
    opacity: 0.4,
  },
  sellBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  sellAllBtnText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.GOLD,
  },
  sellBtnTextDisabled: {
    color: COLORS.TEXT_SUBTLE,
  },
});
