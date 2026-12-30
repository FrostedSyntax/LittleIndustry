import * as Haptics from 'expo-haptics';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RESOURCE_IMAGES } from '../../constants/assets';
import { COLORS, RADIUS, SPACING } from '../../constants/theme';
import { useGameStore } from '../../store/useGameStore';
import { ResourceKind } from '../../types/game';

interface GameHeaderProps {
  showResourceBar?: boolean;
}

const HEADER_RESOURCES: ResourceKind[] = [
  ResourceKind.WOOD,
  ResourceKind.PLANKS,
  ResourceKind.STONE,
  ResourceKind.BRICKS,
  ResourceKind.METAL,
  ResourceKind.BEAMS,
  ResourceKind.CROPS,
];

const HEADER_RESOURCE_LABELS: Record<ResourceKind, string> = {
  [ResourceKind.WOOD]: 'Wood',
  [ResourceKind.PLANKS]: 'Planks',
  [ResourceKind.STONE]: 'Stone',
  [ResourceKind.BRICKS]: 'Bricks',
  [ResourceKind.METAL]: 'Metal',
  [ResourceKind.BEAMS]: 'Beams',
  [ResourceKind.CROPS]: 'Crops',
  [ResourceKind.FOOD]: 'Food',
  [ResourceKind.GOLD]: 'Gold',
  [ResourceKind.RATIONS]: 'Rations',
};

export const GameHeader: React.FC<GameHeaderProps> = ({
  showResourceBar = true,
}) => {
  const insets = useSafeAreaInsets();
  const resources = useGameStore((state) => state.resources);
  const showResourceLabels = useGameStore((state) => state.showResourceLabels);
  const toggleResourceLabels = useGameStore((state) => state.toggleResourceLabels);

  const handleToggleResourceLabels = () => {
    Haptics.selectionAsync().catch(() => {});
    toggleResourceLabels();
  };

  if (!showResourceBar) {
    return null;
  }

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: Math.max(insets.top, 6),
          paddingLeft: Math.max(insets.left, SPACING.MD),
          paddingRight: Math.max(insets.right, SPACING.MD),
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.resourceScroll}
      >
        {HEADER_RESOURCES.map((resKind) => (
          <TouchableOpacity
            key={resKind}
            style={styles.resourceItem}
            onPress={handleToggleResourceLabels}
            activeOpacity={0.75}
          >
            <Image source={RESOURCE_IMAGES[resKind]} style={styles.resMiniIcon} />
            {showResourceLabels && (
              <Text style={styles.resMiniLabel}>{HEADER_RESOURCE_LABELS[resKind]}</Text>
            )}
            <Text style={styles.resMiniText}>{Math.floor(resources[resKind])}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.SURFACE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.SURFACE_BORDER,
    paddingBottom: 6,
  },
  resourceScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexGrow: 1,
    gap: SPACING.SM,
  },
  resourceItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.SURFACE_CARD,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.SM,
    borderWidth: 1,
    borderColor: COLORS.SURFACE_BORDER,
  },
  resMiniIcon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
    marginRight: 5,
  },
  resMiniLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
    marginRight: 4,
  },
  resMiniText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.TEXT_MAIN,
  },
});
