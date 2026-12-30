import { useEffect, useRef, useState, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';
import { DAY_LENGTH_SECONDS } from '../constants/game';
import { DayResult } from '../types/game';

interface GameLoopResult {
  dayProgress: number; // 0 to 1
  isPaused: boolean;
  timeSpeed: number;
  latestDayResult: DayResult | null;
  clearLatestDayResult: () => void;
}

export function useGameLoop(): GameLoopResult {
  const timeSpeed = useGameStore((state) => state.timeSpeed);
  const nextDayTick = useGameStore((state) => state.nextDayTick);

  const [dayProgress, setDayProgress] = useState(0);
  const [latestDayResult, setLatestDayResult] = useState<DayResult | null>(null);

  const progressRef = useRef(0);
  const lastTimeRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const isAppActiveRef = useRef(true);

  const clearLatestDayResult = useCallback(() => {
    setLatestDayResult(null);
  }, []);

  // Listen to AppState (background / active)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      isAppActiveRef.current = nextAppState === 'active';
      if (!isAppActiveRef.current) {
        lastTimeRef.current = null;
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  // Animation frame loop
  useEffect(() => {
    if (timeSpeed === 0) {
      lastTimeRef.current = null;
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const targetDayDurationMs = (DAY_LENGTH_SECONDS / timeSpeed) * 1000;

    const tick = (currentTime: number) => {
      if (!isAppActiveRef.current) {
        lastTimeRef.current = null;
        animationFrameRef.current = requestAnimationFrame(tick);
        return;
      }

      if (lastTimeRef.current !== null) {
        const deltaMs = currentTime - lastTimeRef.current;
        const addedProgress = deltaMs / targetDayDurationMs;
        const newProgress = progressRef.current + addedProgress;

        if (newProgress >= 1) {
          progressRef.current = newProgress % 1;
          const result = nextDayTick();
          setLatestDayResult(result);

          if (result.starvingWorkersCount > 0 || result.deadWorkersCount > 0) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
          }
        } else {
          progressRef.current = newProgress;
        }

        setDayProgress(progressRef.current);
      }

      lastTimeRef.current = currentTime;
      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      lastTimeRef.current = null;
    };
  }, [timeSpeed, nextDayTick]);

  return {
    dayProgress,
    isPaused: timeSpeed === 0,
    timeSpeed,
    latestDayResult,
    clearLatestDayResult,
  };
}
