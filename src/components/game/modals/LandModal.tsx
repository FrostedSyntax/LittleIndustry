import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Image, ScrollView } from 'react-native';
import { X, MapPin } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../../../store/useGameStore';
import { COLORS, SPACING, RADIUS } from '../../../constants/theme';
import {
  SECTOR_CONFIGS,
  ZONE_CONFIGS,
  CALCULATE_SECTOR_USED_LAND,
  CALCULATE_ZONE_USED_LAND,
  HAS_RESEARCHED_PROJECT,
} from '../../../constants/game';
import { RESOURCE_IMAGES } from '../../../constants/assets';
import { ProjectKind, ResourceKind, ZoneKind } from '../../../types/game';

interface LandModalProps {
  visible: boolean;
  onClose: () => void;
  zoneKind?: ZoneKind;
}

const BUY_OPTIONS = [1, 5, 10];

export const LandModal: React.FC<LandModalProps> = ({
  visible,
  onClose,
  zoneKind = ZoneKind.INDUSTRIAL,
}) => {
  const selectedSector = useGameStore((state) => state.selectedSector);
  const resources = useGameStore((state) => state.resources);
  const buildings = useGameStore((state) => state.buildings);
  const sectors = useGameStore((state) => state.sectors);
  const zones = useGameStore((state) => state.zones);
  const projects = useGameStore((state) => state.projects);
  const allocateLand = useGameStore((state) => state.allocateLand);
  const allocateZoneLand = useGameStore((state) => state.allocateZoneLand);

  const hasVerticalUrbanization = HAS_RESEARCHED_PROJECT(
    projects,
    ProjectKind.VERTICAL_URBANIZATION
  );

  const sectorState = sectors[selectedSector];
  const sectorConfig = SECTOR_CONFIGS[selectedSector];

  let targetName = sectorConfig.name;
  let landPrice = sectorConfig.landPrice;
  let totalLand = sectorState.landAllocated;
  let usedLand = CALCULATE_SECTOR_USED_LAND(buildings, selectedSector, hasVerticalUrbanization);

  if (zoneKind === ZoneKind.RESIDENTIAL || zoneKind === ZoneKind.FINANCIAL) {
    const zConfig = ZONE_CONFIGS[zoneKind];
    targetName = zConfig.name;
    landPrice = zConfig.landPrice;
    totalLand = zones[zoneKind].landAllocated;
    usedLand = CALCULATE_ZONE_USED_LAND(buildings, zoneKind, hasVerticalUrbanization);
  }

  const freeLand = totalLand - usedLand;

  const handleBuyLand = (plots: number) => {
    const res =
      zoneKind === ZoneKind.RESIDENTIAL || zoneKind === ZoneKind.FINANCIAL
        ? allocateZoneLand(zoneKind, plots)
        : allocateLand(selectedSector, plots);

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
              <MapPin size={17} color={COLORS.SUCCESS} style={{ marginRight: 8 }} />
              <Text style={styles.headerTitle}>Expand {targetName} Land</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} activeOpacity={0.7}>
              <X size={18} color={COLORS.TEXT_MUTED} />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.description}>
              Buildings require dedicated land plots to operate. Expand your territory to construct
              more structures in this district.
            </Text>

            <View style={styles.statusBox}>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Total Land</Text>
                <Text style={styles.statusVal}>{totalLand} plots</Text>
              </View>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Occupied</Text>
                <Text style={styles.statusVal}>{usedLand} plots</Text>
              </View>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Available</Text>
                <Text style={[styles.statusVal, { color: COLORS.SUCCESS }]}>{freeLand} plots</Text>
              </View>
              <View style={styles.statusCol}>
                <Text style={styles.statusLabel}>Plot Price</Text>
                <Text style={[styles.statusVal, { color: COLORS.GOLD }]}>{landPrice}G</Text>
              </View>
            </View>

            <View style={styles.optionsRow}>
              {BUY_OPTIONS.map((plots) => {
                const cost = plots * landPrice;
                const canAfford = resources.gold >= cost;

                return (
                  <TouchableOpacity
                    key={plots}
                    style={[styles.buyBtn, !canAfford && styles.buyBtnDisabled]}
                    onPress={() => handleBuyLand(plots)}
                    disabled={!canAfford}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.plotsCount}>
                      +{plots} Plot{plots > 1 ? 's' : ''}
                    </Text>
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
    gap: SPACING.MD,
  },
  description: {
    fontSize: 12,
    color: COLORS.TEXT_MUTED,
    lineHeight: 17,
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
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: SPACING.SM,
  },
  buyBtn: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY,
    paddingVertical: SPACING.SM,
    borderRadius: RADIUS.MD,
    alignItems: 'center',
  },
  buyBtnDisabled: {
    backgroundColor: COLORS.SURFACE_BORDER,
    opacity: 0.6,
  },
  plotsCount: {
    fontSize: 13,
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
