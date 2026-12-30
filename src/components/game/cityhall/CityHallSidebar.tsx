import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Activity, Layers, BookOpen } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { COLORS, SPACING } from '../../../constants/theme';
import { OverviewIcon } from '../OverviewIcon';

export type CityHallTab = 'overview' | 'production' | 'sectors' | 'almanac';

interface CityHallSidebarProps {
  activeTab: CityHallTab;
  onSelectTab: (tab: CityHallTab) => void;
  hasStarvingAlert: boolean;
}

const CITY_HALL_TABS: {
  id: CityHallTab;
  label: string;
  sublabel: string;
}[] = [
  { id: 'overview', label: 'Overview', sublabel: 'KPIs & Records' },
  { id: 'production', label: 'Production', sublabel: 'Food & Output' },
  { id: 'sectors', label: 'Sectors', sublabel: '4 Districts' },
  { id: 'almanac', label: 'Almanac', sublabel: 'Log & Guide' },
];

export const CityHallSidebar: React.FC<CityHallSidebarProps> = ({
  activeTab,
  onSelectTab,
  hasStarvingAlert,
}) => {
  const insets = useSafeAreaInsets();

  const handleSelect = (tab: CityHallTab) => {
    Haptics.selectionAsync().catch(() => {});
    onSelectTab(tab);
  };

  const renderIcon = (id: CityHallTab, isSelected: boolean) => {
    const color = isSelected ? COLORS.GOLD : COLORS.TEXT_MUTED;
    if (id === 'overview') {
      return <OverviewIcon size={19} color={color} />;
    }
    if (id === 'production') {
      return <Activity size={18} color={hasStarvingAlert && !isSelected ? COLORS.DANGER : color} />;
    }
    if (id === 'sectors') {
      return <Layers size={18} color={color} />;
    }
    return <BookOpen size={18} color={color} />;
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: 132 + insets.left,
          paddingLeft: insets.left,
          paddingTop: insets.top,
        },
      ]}
    >
      {CITY_HALL_TABS.map((tab) => {
        const isSelected = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, isSelected && styles.tabActive]}
            onPress={() => handleSelect(tab.id)}
            activeOpacity={0.8}
          >
            {renderIcon(tab.id, isSelected)}
            <View style={styles.textCol}>
              <View style={styles.labelRow}>
                <Text
                  style={[styles.label, isSelected && styles.labelActive]}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
                {tab.id === 'production' && hasStarvingAlert && <View style={styles.alertDot} />}
              </View>
              <Text style={styles.subLabel} numberOfLines={1}>
                {tab.sublabel}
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
    borderLeftColor: COLORS.GOLD,
  },
  textCol: {
    flex: 1,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.TEXT_MUTED,
  },
  labelActive: {
    color: COLORS.GOLD,
    fontWeight: '700',
  },
  subLabel: {
    fontSize: 10,
    color: COLORS.TEXT_SUBTLE,
    marginTop: 1,
  },
  alertDot: {
    width: 7,
    height: 7,
    borderRadius: 99,
    backgroundColor: COLORS.DANGER,
  },
});
