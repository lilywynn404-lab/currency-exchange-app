import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { CurrencyPair } from "@/types/currency";

interface FavoritesState {
  favorites: CurrencyPair[];
  addFavorite: (pair: CurrencyPair) => void;
  removeFavorite: (pair: CurrencyPair) => void;
  isFavorite: (pair: CurrencyPair) => boolean;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (pair) =>
        set((state) => ({
          favorites: [...state.favorites, pair],
        })),
      removeFavorite: (pair) =>
        set((state) => ({
          favorites: state.favorites.filter(
            (f) => !(f.from === pair.from && f.to === pair.to)
          ),
        })),
      isFavorite: (pair) =>
        get().favorites.some((f) => f.from === pair.from && f.to === pair.to),
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Shared currency selection store - syncs across converter and history screens
interface CurrencySelectionState {
  from: string;
  to: string;
  setFrom: (currency: string) => void;
  setTo: (currency: string) => void;
  setCurrencyPair: (from: string, to: string) => void;
  swapCurrencies: () => void;
}

export const useCurrencySelectionStore = create<CurrencySelectionState>()(
  persist(
    (set) => ({
      from: "USD",
      to: "THB",
      setFrom: (currency) => set({ from: currency }),
      setTo: (currency) => set({ to: currency }),
      setCurrencyPair: (from, to) => set({ from, to }),
      swapCurrencies: () =>
        set((state) => ({ from: state.to, to: state.from })),
    }),
    {
      name: "currency-selection-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
