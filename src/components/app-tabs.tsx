import React, { useState } from 'react';
import { ColorValue, Image, ImageSourcePropType, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlaskConical } from 'lucide-react-native';
import { COLORS } from '@/constants/theme';
import { GameLoopProvider } from '@/context/GameLoopContext';
import { OverviewIcon } from '@/components/game/OverviewIcon';
import { AlertToastBanner } from '@/components/game/AlertToastBanner';
import { AlertsModal } from '@/components/game/modals/AlertsModal';
import { RationsModal } from '@/components/game/modals/RationsModal';

const TAB_ICONS = {
  index: require('@/assets/images/tabIcons/industry.png'),
  residential: require('@/assets/images/tabIcons/residential.png'),
  financial: require('@/assets/images/tabIcons/financial.png'),
};

const renderTabIcon = (source: ImageSourcePropType, color: ColorValue) => (
  <Image source={source} style={[styles.icon, { tintColor: color }]} />
);

export default function AppTabs() {
  const insets = useSafeAreaInsets();
  const [isAlertRationsVisible, setIsAlertRationsVisible] = useState(false);

  return (
    <GameLoopProvider>
      <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: 'bottom',
        tabBarLabelPosition: 'beside-icon',
        tabBarActiveTintColor: COLORS.GOLD,
        tabBarInactiveTintColor: COLORS.TEXT_MUTED,
        tabBarStyle: {
          backgroundColor: COLORS.SURFACE,
          borderTopColor: COLORS.SURFACE_BORDER,
          borderTopWidth: 1,
          height: 42 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 0,
        },
        tabBarItemStyle: {
          height: 42,
          paddingVertical: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          marginLeft: 6,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Industrial',
          tabBarIcon: ({ color }) => renderTabIcon(TAB_ICONS.index, color),
        }}
      />
      <Tabs.Screen
        name="residential"
        options={{
          title: 'Residential',
          tabBarIcon: ({ color }) => renderTabIcon(TAB_ICONS.residential, color),
        }}
      />
      <Tabs.Screen
        name="financial"
        options={{
          title: 'Financial',
          tabBarIcon: ({ color }) => renderTabIcon(TAB_ICONS.financial, color),
        }}
      />
      <Tabs.Screen
        name="research"
        options={{
          title: 'Research',
          tabBarIcon: ({ color }) => <FlaskConical size={14} color={color} />,
        }}
      />
      <Tabs.Screen
        name="monuments"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Overview',
          tabBarIcon: ({ color }) => <OverviewIcon size={18} color={color} />,
        }}
      />
    </Tabs>
    <AlertToastBanner />
    <AlertsModal onOpenRationsModal={() => setIsAlertRationsVisible(true)} />
    <RationsModal
      visible={isAlertRationsVisible}
      onClose={() => setIsAlertRationsVisible(false)}
    />
    </GameLoopProvider>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
});
