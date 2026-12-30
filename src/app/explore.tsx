import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { useGameStore } from '../store/useGameStore';
import { COLORS } from '../constants/theme';
import { SectorKind, UnitKind } from '../types/game';
import { CityHallSidebar, CityHallTab } from '../components/game/cityhall/CityHallSidebar';
import { OverviewPanel } from '../components/game/cityhall/OverviewPanel';
import { ProductionFoodPanel } from '../components/game/cityhall/ProductionFoodPanel';
import { SectorsPanel } from '../components/game/cityhall/SectorsPanel';
import { AlmanacPanel } from '../components/game/cityhall/AlmanacPanel';
import { useGameLoopContext } from '../context/GameLoopContext';
import { GameControlBar } from '../components/game/GameControlBar';
import { RationsModal } from '../components/game/modals/RationsModal';

export default function CityHallScreen() {
  const { dayProgress } = useGameLoopContext();
  const [activeTab, setActiveTab] = useState<CityHallTab>('overview');
  const [isRationsVisible, setIsRationsVisible] = useState(false);

  const workers = useGameStore((state) => state.workers);
  const workerHunger = useGameStore((state) => state.workerHunger);
  const resources = useGameStore((state) => state.resources);
  const setSelectedSector = useGameStore((state) => state.setSelectedSector);

  const hasStarvingWorker = (Object.values(UnitKind) as UnitKind[]).some(
    (kind) => (workers[kind] || 0) > 0 && (workerHunger[kind] || 0) > 0
  );
  const hasStarvingAlert = hasStarvingWorker || (resources.food <= 0 && resources.rations < 10);

  const handleJumpToSector = (sector: SectorKind) => {
    setSelectedSector(sector);
    router.navigate('/');
  };

  return (
    <View style={styles.container}>
      <View style={styles.workspace}>
        <CityHallSidebar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          hasStarvingAlert={hasStarvingAlert}
        />

        <View style={styles.contentArea}>
          {activeTab === 'overview' && <OverviewPanel />}
          {activeTab === 'production' && (
            <ProductionFoodPanel onOpenRationsModal={() => setIsRationsVisible(true)} />
          )}
          {activeTab === 'sectors' && <SectorsPanel onJumpToSector={handleJumpToSector} />}
          {activeTab === 'almanac' && <AlmanacPanel />}
        </View>
      </View>

      <GameControlBar
        dayProgress={dayProgress}
        onOpenRationsModal={() => setIsRationsVisible(true)}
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
  contentArea: {
    flex: 1,
  },
});
