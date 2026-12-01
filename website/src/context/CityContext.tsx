"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useCart } from "@/context/CartContext";
import type { City, CityId } from "@/lib/types";

const STORAGE_KEY = "tv-city";
const MANUAL_KEY = "tv-city-manual";

type CityContextValue = {
  cityId: CityId;
  city: City;
  cities: City[];
  setCityId: (id: CityId, manual?: boolean) => void;
  isManual: boolean;
  geoPromptOpen: boolean;
  setGeoPromptOpen: (open: boolean) => void;
  suggestCityId: CityId | null;
  setSuggestCityId: (id: CityId | null) => void;
};

const CityContext = createContext<CityContextValue | null>(null);

export function CityProvider({
  cities,
  defaultCityId = "ekb",
  children,
}: {
  cities: City[];
  defaultCityId?: CityId;
  children: React.ReactNode;
}) {
  const { clear: clearCart } = useCart();
  const [cityId, setCityIdState] = useState<CityId>(defaultCityId);
  const [isManual, setIsManual] = useState(false);
  const [geoPromptOpen, setGeoPromptOpen] = useState(false);
  const [suggestCityId, setSuggestCityId] = useState<CityId | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | undefined;

    queueMicrotask(() => {
      if (cancelled) return;
      const saved = localStorage.getItem(STORAGE_KEY) as CityId | null;
      const manual = localStorage.getItem(MANUAL_KEY) === "1";
      if (saved && cities.some((c) => c.city_id === saved)) {
        setCityIdState(saved);
        setIsManual(manual);
      }
      setHydrated(true);
      if (!manual && !saved) {
        // Soft geo offer after a short delay — never aggressive on first paint
        timeoutId = window.setTimeout(() => setGeoPromptOpen(true), 2200);
      }
    });

    return () => {
      cancelled = true;
      if (timeoutId != null) window.clearTimeout(timeoutId);
    };
  }, [cities]);

  const setCityId = useCallback(
    (id: CityId, manual = true) => {
      setCityIdState((prev) => {
        if (manual && prev !== id) {
          queueMicrotask(() => clearCart());
        }
        return id;
      });
      localStorage.setItem(STORAGE_KEY, id);
      if (manual) {
        setIsManual(true);
        localStorage.setItem(MANUAL_KEY, "1");
      }
    },
    [clearCart],
  );

  const city = useMemo(
    () => cities.find((c) => c.city_id === cityId) ?? cities[0],
    [cities, cityId],
  );

  const value = useMemo(
    () => ({
      cityId,
      city,
      cities,
      setCityId,
      isManual,
      geoPromptOpen: hydrated && geoPromptOpen && !isManual,
      setGeoPromptOpen,
      suggestCityId,
      setSuggestCityId,
    }),
    [
      cityId,
      city,
      cities,
      setCityId,
      isManual,
      geoPromptOpen,
      hydrated,
      suggestCityId,
    ],
  );

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>;
}

export function useCity() {
  const ctx = useContext(CityContext);
  if (!ctx) throw new Error("useCity must be used within CityProvider");
  return ctx;
}
