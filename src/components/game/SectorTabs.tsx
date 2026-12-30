import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { SectorKind } from '../../types/game';
import { useGameStore } from '../../store/useGameStore';
import { COLORS, SPACING } from '../../constants/theme';
import { SECTOR_ICONS } from '../../constants/assets';
import { SECTOR_CONFIGS } from '../../constants/game';

const SECTORS_LIST: { kind: SectorKind; label: string; color: string }[] = [
  { kind: SectorKind.LOGGING, label: 'Logging', color: COLORS.SECTOR_LOGGING },
  { kind: SectorKind.MASONRY, label: 'Masonry', color: COLORS.SECTOR_MASONRY },
  { kind: SectorKind.SMITHING, label: 'Smithing', color: COLORS.SECTOR_SMITHING },
  { kind: SectorKind.FARMING, label: 'Farming', color: COLORS.SECTOR_FARMING },
];

export const SectorTabs: React.FC = () => {
  const insets = useSafeAreaInsets();
  const selectedSector = useGameStore((state) => state.selectedSector);
  const setSelectedSector = useGameStore((state) => state.setSelectedSector);
  const workers = useGameStore((state) => state.workers);

  const handleSelect = (sector: SectorKind) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedSector(sector);
  };

  return (
    <View style={[styles.container, { width: 124 + insets.left, paddingLeft: insets.left }]}>
      {SECTORS_LIST.map((item) => {
        const isSelected = selectedSector === item.kind;
        const config = SECTOR_CONFIGS[item.kind];
        const sectorWorkers =
          (workers[config.harvesterWorker] || 0) + (workers[config.refinerWorker] || 0);

        return (
          <TouchableOpacity
            key={item.kind}
            style={[
              styles.tab,
              isSelected && styles.tabActive,
              isSelected && { borderLeftColor: item.color },
            ]}
            onPress={() => handleSelect(item.kind)}
            activeOpacity={0.8}
          >
            <Image
              source={SECTOR_ICONS[item.kind]}
              style={[styles.icon, !isSelected && styles.iconInactive]}
            />
            <View style={styles.textCol}>
              <Text
                style={[
                  styles.label,
                  isSelected && { color: item.color, fontWeight: '700' },
                ]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
              <Text style={styles.subLabel} numberOfLines={1}>
                {sectorWorkers} {sectorWorkers === 1 ? 'worker' : 'workers'}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 124,
    backgroundColor: COLORS.SURFACE,
    borderRightWidth: 1,
    borderRightColor: COLORS.SURFACE_BORDER,
    justifyContent: 'space-between',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.SM,
    gap: 8,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_DIVIDER,
  },
  tabActive: {
    backgroundColor: COLORS.SURFACE_CARD,
  },
  icon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },
  iconInactive: {
    opacity: 0.55,
  },
  textCol: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  subLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    marginTop: 1,
  },
});
