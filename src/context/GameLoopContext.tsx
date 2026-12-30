import React, { createContext, useContext } from 'react';
import { useGameLoop } from '../hooks/useGameLoop';
import { DayResult } from '../types/game';

interface GameLoopContextValue {
  dayProgress: number;
  isPaused: boolean;
  timeSpeed: number;
  latestDayResult: DayResult | null;
  clearLatestDayResult: () => void;
}

const GameLoopContext = createContext<GameLoopContextValue>({
  dayProgress: 0,
  isPaused: false,
  timeSpeed: 1,
  latestDayResult: null,
  clearLatestDayResult: () => {},
});

export const GameLoopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loop = useGameLoop();
  return <GameLoopContext.Provider value={loop}>{children}</GameLoopContext.Provider>;
};

export const useGameLoopContext = (): GameLoopContextValue => {
  return useContext(GameLoopContext);
};
