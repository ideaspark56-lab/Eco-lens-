import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ActionType = 'reuse' | 'recycle' | 'compost' | 'repair' | 'dispose';

export interface ScanResult {
  id: string;
  date: string;
  imageUrl: string;
  object: string;
  material: string;
  category: string;
  confidence: number;
  environmentalConcern: string;
  bestAction: {
    type: ActionType;
    title: string;
    reason: string;
  };
  alternatives: {
    type: ActionType;
    title: string;
    reason: string;
  }[];
  reuseIdeas: {
    title: string;
    description: string;
    difficulty: string;
    materials: string[];
  }[];
  whatIfScenarios: {
    choice: string;
    consequence: string;
  }[];
  safetyNotes: string[];
  completedAction?: ActionType;
  userDescription?: string;
}

export interface UserStats {
  xp: number;
  level: number;
  itemsScanned: number;
  betterActions: number;
  itemsReused: number;
  itemsRecycled: number;
}

interface AppState {
  scans: ScanResult[];
  stats: UserStats;
  isChatbotOpen: boolean;
  addScan: (scan: Omit<ScanResult, 'id' | 'date'>) => string;
  markActionComplete: (scanId: string, actionType: ActionType) => void;
  clearData: () => void;
  toggleChatbot: (open?: boolean) => void;
}

const defaultStats: UserStats = {
  xp: 0,
  level: 1,
  itemsScanned: 0,
  betterActions: 0,
  itemsReused: 0,
  itemsRecycled: 0,
};

const calculateLevel = (xp: number) => {
  if (xp < 50) return 1; // Seedling
  if (xp < 150) return 2; // Eco Starter
  if (xp < 300) return 3; // Green Explorer
  if (xp < 600) return 4; // Eco Explorer
  return 5; // Planet Builder
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      scans: [],
      stats: defaultStats,
      isChatbotOpen: false,

      addScan: (scan) => {
        const id = Math.random().toString(36).substring(2, 9);
        const newScan: ScanResult = {
          ...scan,
          id,
          date: new Date().toISOString(),
        };

        set((state) => {
          const newXp = state.stats.xp + 5;
          return {
            scans: [newScan, ...state.scans],
            stats: {
              ...state.stats,
              xp: newXp,
              level: calculateLevel(newXp),
              itemsScanned: state.stats.itemsScanned + 1,
            },
          };
        });

        return id;
      },

      markActionComplete: (scanId, actionType) => {
        set((state) => {
          const newScans = state.scans.map((s) => {
            if (s.id === scanId && !s.completedAction) {
              return { ...s, completedAction: actionType };
            }
            return s;
          });

          const isBetter = actionType !== 'dispose';
          const xpGain = isBetter ? 20 : 5;
          const newXp = state.stats.xp + xpGain;

          return {
            scans: newScans,
            stats: {
              ...state.stats,
              xp: newXp,
              level: calculateLevel(newXp),
              betterActions: isBetter ? state.stats.betterActions + 1 : state.stats.betterActions,
              itemsReused: actionType === 'reuse' ? state.stats.itemsReused + 1 : state.stats.itemsReused,
              itemsRecycled: actionType === 'recycle' ? state.stats.itemsRecycled + 1 : state.stats.itemsRecycled,
            },
          };
        });
      },

      toggleChatbot: (open) => set((state) => ({ 
        isChatbotOpen: open !== undefined ? open : !state.isChatbotOpen 
      })),

      clearData: () => set({ scans: [], stats: defaultStats }),
    }),
    {
      name: 'ecolens-storage',
      partialize: (state) => ({ scans: state.scans, stats: state.stats }), // Don't persist isChatbotOpen
    }
  )
);
