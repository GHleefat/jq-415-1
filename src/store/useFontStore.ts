import { create } from 'zustand';
import {
  type FontDisplayValue,
  DEFAULT_FONT_URL,
  DEFAULT_TEST_TEXT,
  DEFAULT_NETWORK_DELAY_MS,
} from '@/lib/fontStrategies';

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

export type SimulationStatus = 'idle' | 'playing' | 'paused' | 'finished';

interface FontStore {
  fontUrl: string;
  testText: string;
  networkDelayMs: number;
  selectedStrategies: FontDisplayValue[];
  playbackSpeed: PlaybackSpeed;
  simulationStatus: SimulationStatus;
  currentMs: number;
  totalDurationMs: number;
  fontLoaded: boolean;
  fontLoadError: boolean;

  setFontUrl: (url: string) => void;
  setTestText: (text: string) => void;
  setNetworkDelayMs: (ms: number) => void;
  setSelectedStrategies: (strategies: FontDisplayValue[]) => void;
  toggleStrategy: (strategy: FontDisplayValue) => void;
  setPlaybackSpeed: (speed: PlaybackSpeed) => void;
  setCurrentMs: (ms: number) => void;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resetSimulation: () => void;
  finishSimulation: () => void;
  setFontLoaded: (loaded: boolean) => void;
  setFontLoadError: (error: boolean) => void;
}

export const useFontStore = create<FontStore>((set, get) => ({
  fontUrl: DEFAULT_FONT_URL,
  testText: DEFAULT_TEST_TEXT,
  networkDelayMs: DEFAULT_NETWORK_DELAY_MS,
  selectedStrategies: ['block', 'swap', 'fallback', 'optional'],
  playbackSpeed: 1,
  simulationStatus: 'idle',
  currentMs: 0,
  totalDurationMs: DEFAULT_NETWORK_DELAY_MS + 500,
  fontLoaded: false,
  fontLoadError: false,

  setFontUrl: (url) => set({ fontUrl: url }),
  setTestText: (text) => set({ testText: text }),
  setNetworkDelayMs: (ms) => set((state) => ({
    networkDelayMs: ms,
    totalDurationMs: ms + 500,
    simulationStatus: state.simulationStatus === 'idle' ? 'idle' : state.simulationStatus,
  })),
  setSelectedStrategies: (strategies) => set({ selectedStrategies: strategies }),
  toggleStrategy: (strategy) => set((state) => {
    const current = state.selectedStrategies;
    if (current.includes(strategy)) {
      if (current.length <= 1) return state;
      return { selectedStrategies: current.filter((s) => s !== strategy) };
    }
    return { selectedStrategies: [...current, strategy] };
  }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setCurrentMs: (ms) => set({ currentMs: ms }),
  startSimulation: () => set((state) => {
    if (state.simulationStatus === 'paused') {
      return { simulationStatus: 'playing' };
    }
    return {
      simulationStatus: 'playing',
      currentMs: 0,
      totalDurationMs: state.networkDelayMs + 500,
      fontLoaded: false,
      fontLoadError: false,
    };
  }),
  pauseSimulation: () => set({ simulationStatus: 'paused' }),
  resetSimulation: () => set({
    simulationStatus: 'idle',
    currentMs: 0,
    fontLoaded: false,
    fontLoadError: false,
  }),
  finishSimulation: () => set({ simulationStatus: 'finished' }),
  setFontLoaded: (loaded) => set({ fontLoaded: loaded }),
  setFontLoadError: (error) => set({ fontLoadError: error }),
}));
