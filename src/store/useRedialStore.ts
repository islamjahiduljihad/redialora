import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SimInfo } from '../native/RedialModule';

export interface RedialHistoryItem {
  id: string;
  phoneNumber: string;
  totalAttempts: number;
  maxAttempts: number;
  durationSec: number;
  status: 'COMPLETED' | 'STOPPED';
  timestamp: string;
  simCarrier: string;
  simSlot: number;
}

export interface SpeedDialPreset {
  id: string;
  name: string;
  phoneNumber: string;
  attempts: number;
  intervalSec: number;
  simSlot: number;
}

export interface ScheduledRedial {
  id: string;
  label: string;
  phoneNumber: string;
  time: string;
  days: string[];
  attempts: number;
  intervalSec: number;
  simSlot: number;
  enabled: boolean;
}

interface RedialState {
  phoneNumber: string;
  attempts: number; // 0 = Infinite
  intervalSec: number;
  ringDurationSec: number;
  simSlot: number;
  availableSims: SimInfo[];
  autoSpeaker: boolean;
  vibrateOnConnect: boolean;
  autoHangup: boolean;
  history: RedialHistoryItem[];
  presets: SpeedDialPreset[];
  schedules: ScheduledRedial[];

  setPhoneNumber: (num: string) => void;
  setAttempts: (count: number) => void;
  setIntervalSec: (sec: number) => void;
  setRingDurationSec: (sec: number) => void;
  setSimSlot: (slot: number) => void;
  setAvailableSims: (sims: SimInfo[]) => void;
  toggleAutoSpeaker: () => void;
  toggleVibrateOnConnect: () => void;
  toggleAutoHangup: () => void;

  addHistoryItem: (item: Omit<RedialHistoryItem, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;

  addPreset: (preset: Omit<SpeedDialPreset, 'id'>) => void;
  removePreset: (id: string) => void;

  addSchedule: (schedule: Omit<ScheduledRedial, 'id'>) => void;
  toggleSchedule: (id: string) => void;
  removeSchedule: (id: string) => void;
  resetConfig: () => void;
}

export const useRedialStore = create<RedialState>()(
  persist(
    set => ({
      phoneNumber: '',
      attempts: 10,
      intervalSec: 5,
      ringDurationSec: 25,
      simSlot: 0,
      availableSims: [],
      autoSpeaker: true,
      vibrateOnConnect: true,
      autoHangup: true,
      history: [],
      presets: [
        {
          id: 'p1',
          name: 'Support',
          phoneNumber: '121',
          attempts: 15,
          intervalSec: 3,
          simSlot: 0,
        },
        {
          id: 'p2',
          name: 'Emergency',
          phoneNumber: '999',
          attempts: 5,
          intervalSec: 2,
          simSlot: 0,
        },
      ],
      schedules: [],

      setPhoneNumber: phoneNumber => set({ phoneNumber }),
      setAttempts: attempts =>
        set({
          attempts: Math.max(0, Math.min(999, Math.floor(attempts || 0))),
        }),
      setIntervalSec: intervalSec =>
        set({
          intervalSec: Math.max(1, Math.min(600, Math.floor(intervalSec || 1))),
        }),
      setRingDurationSec: ringDurationSec =>
        set({
          ringDurationSec: Math.max(
            5,
            Math.min(180, Math.floor(ringDurationSec || 5)),
          ),
        }),
      setSimSlot: simSlot => set({ simSlot }),
      setAvailableSims: availableSims =>
        set(state => ({
          availableSims,
          simSlot:
            availableSims.length === 1
              ? availableSims[0].slotIndex
              : state.simSlot,
        })),
      toggleAutoSpeaker: () => set(s => ({ autoSpeaker: !s.autoSpeaker })),
      toggleVibrateOnConnect: () =>
        set(s => ({ vibrateOnConnect: !s.vibrateOnConnect })),
      toggleAutoHangup: () => set(s => ({ autoHangup: !s.autoHangup })),

      addHistoryItem: item =>
        set(state => ({
          history: [
            {
              ...item,
              id: Date.now().toString(),
              timestamp: new Date().toISOString(),
            },
            ...state.history,
          ].slice(0, 100),
        })),
      clearHistory: () => set({ history: [] }),

      addPreset: preset =>
        set(state => ({
          presets: [{ ...preset, id: Date.now().toString() }, ...state.presets],
        })),
      removePreset: id =>
        set(state => ({
          presets: state.presets.filter(p => p.id !== id),
        })),

      addSchedule: schedule =>
        set(state => ({
          schedules: [
            { ...schedule, id: Date.now().toString() },
            ...state.schedules,
          ],
        })),
      toggleSchedule: id =>
        set(state => ({
          schedules: state.schedules.map(s =>
            s.id === id ? { ...s, enabled: !s.enabled } : s,
          ),
        })),
      removeSchedule: id =>
        set(state => ({
          schedules: state.schedules.filter(s => s.id !== id),
        })),

      resetConfig: () =>
        set({
          attempts: 10,
          intervalSec: 5,
          ringDurationSec: 25,
          simSlot: 0,
          autoSpeaker: true,
          vibrateOnConnect: true,
          autoHangup: true,
        }),
    }),
    {
      name: 'redialora-v2-store',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        attempts: state.attempts,
        intervalSec: state.intervalSec,
        ringDurationSec: state.ringDurationSec,
        simSlot: state.simSlot,
        autoSpeaker: state.autoSpeaker,
        vibrateOnConnect: state.vibrateOnConnect,
        autoHangup: state.autoHangup,
        history: state.history,
        presets: state.presets,
        schedules: state.schedules,
      }),
    },
  ),
);
