import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../utils/auth';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'vb-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'system',
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'vb-ui' }
  )
);

interface SymptomCheckerState {
  currentStep: number;
  symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe';
  relevantHistory: string[];
  freeTextNotes: string;
  setStep: (step: number) => void;
  setSymptoms: (symptoms: string[]) => void;
  addSymptom: (symptom: string) => void;
  removeSymptom: (symptom: string) => void;
  setDuration: (duration: string) => void;
  setSeverity: (severity: 'mild' | 'moderate' | 'severe') => void;
  setRelevantHistory: (history: string[]) => void;
  setFreeTextNotes: (notes: string) => void;
  reset: () => void;
  getPayload: () => {
    symptoms: string[];
    duration: string;
    severity: 'mild' | 'moderate' | 'severe';
    relevantHistory: string[];
    freeTextNotes: string;
  };
}

const initialState = {
  currentStep: 1,
  symptoms: [],
  duration: '',
  severity: 'mild' as const,
  relevantHistory: [],
  freeTextNotes: '',
};

export const useSymptomCheckerStore = create<SymptomCheckerState>()(
  persist(
    (set, get) => ({
      ...initialState,
      setStep: (currentStep) => set({ currentStep }),
      setSymptoms: (symptoms) => set({ symptoms }),
      addSymptom: (symptom) => set((state) => ({ symptoms: [...state.symptoms, symptom] })),
      removeSymptom: (symptom) => set((state) => ({ symptoms: state.symptoms.filter(s => s !== symptom) })),
      setDuration: (duration) => set({ duration }),
      setSeverity: (severity) => set({ severity }),
      setRelevantHistory: (relevantHistory) => set({ relevantHistory }),
      setFreeTextNotes: (freeTextNotes) => set({ freeTextNotes }),
      reset: () => set(initialState),
      getPayload: () => {
        const state = get();
        return {
          symptoms: state.symptoms,
          duration: state.duration,
          severity: state.severity,
          relevantHistory: state.relevantHistory,
          freeTextNotes: state.freeTextNotes,
        };
      },
    }),
    { name: 'vb-symptom-checker' }
  )
);