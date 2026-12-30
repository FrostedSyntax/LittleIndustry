import React, { useState } from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useGameLoopContext } from '../context/GameLoopContext';
import { GameHeader } from '../components/game/GameHeader';
import { GameControlBar } from '../components/game/GameControlBar';
import { SectorTabs } from '../components/game/SectorTabs';
import { SectorDashboard } from '../components/game/SectorDashboard';
import { BuildModal } from '../components/game/modals/BuildModal';
import { HireModal } from '../components/game/modals/HireModal';
import { UpgradeModal } from '../components/game/modals/UpgradeModal';
import { SellModal } from '../components/game/modals/SellModal';
import { LandModal } from '../components/game/modals/LandModal';
import { RationsModal } from '../components/game/modals/RationsModal';
import { COLORS } from '../constants/theme';

export default function GameScreen() {
  const { dayProgress } = useGameLoopContext();

  const [isBuildVisible, setIsBuildVisible] = useState(false);
  const [isHireVisible, setIsHireVisible] = useState(false);
  const [isUpgradeVisible, setIsUpgradeVisible] = useState(false);
  const [isSellVisible, setIsSellVisible] = useState(false);
  const [isLandVisible, setIsLandVisible] = useState(false);
  const [isRationsVisible, setIsRationsVisible] = useState(false);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Top Resource Counts Strip */}
      <GameHeader />

      {/* Landscape Master-Detail Workspace: Left Sector Rail + Right Dashboard */}
      <View style={styles.workspace}>
        <SectorTabs />

        <SectorDashboard
          onOpenBuild={() => setIsBuildVisible(true)}
          onOpenHire={() => setIsHireVisible(true)}
          onOpenUpgrade={() => setIsUpgradeVisible(true)}
          onOpenSell={() => setIsSellVisible(true)}
          onOpenLand={() => setIsLandVisible(true)}
        />
      </View>

      {/* Bottom Time Controls, Monuments, Gold & Food Bar */}
      <GameControlBar
        dayProgress={dayProgress}
        onOpenRationsModal={() => setIsRationsVisible(true)}
      />

      {/* Landscape Modals */}
      <BuildModal
        visible={isBuildVisible}
        onClose={() => setIsBuildVisible(false)}
        onOpenLandModal={() => {
          setIsBuildVisible(false);
          setIsLandVisible(true);
        }}
      />

      <HireModal
        visible={isHireVisible}
        onClose={() => setIsHireVisible(false)}
        onOpenBuildModal={() => {
          setIsHireVisible(false);
          setIsBuildVisible(true);
        }}
      />

      <UpgradeModal
        visible={isUpgradeVisible}
        onClose={() => setIsUpgradeVisible(false)}
      />

      <SellModal
        visible={isSellVisible}
        onClose={() => setIsSellVisible(false)}
      />

      <LandModal
        visible={isLandVisible}
        onClose={() => setIsLandVisible(false)}
      />

      <RationsModal
        visible={isRationsVisible}
        onClose={() => setIsRationsVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  workspace: {
    flex: 1,
    flexDirection: 'row',
  },
});
