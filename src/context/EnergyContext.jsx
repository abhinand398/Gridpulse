import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_DAILY_HISTORY,
  SIMULATION_PROFILES,
} from '../data/mockEnergyData';
import {
  calculateMonthlyPrediction,
  computeElectricalMetrics,
  roundTo,
} from '../utils/calculations';
import { EnergyContext } from './useEnergy';

const STORAGE_KEY = 'gridpulse_frontend_settings_v1';

function randomInRange(min, max) {
  return min + Math.random() * (max - min);
}

function formatTimeLabel(date) {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

function generateReadingForProfile(profileId, previous = null) {
  const profile = SIMULATION_PROFILES[profileId] || SIMULATION_PROFILES.normal;

  const drift = (prevVal, [min, max], step) => {
    if (prevVal == null || prevVal < min || prevVal > max) {
      return randomInRange(min, max);
    }
    const delta = (Math.random() - 0.5) * step;
    return Math.min(max, Math.max(min, prevVal + delta));
  };

  const voltage = drift(previous?.voltage, profile.voltageRange, 1.4);
  const current = drift(previous?.current, profile.currentRange, 0.7);
  const powerFactor = drift(previous?.powerFactor, profile.pfRange, 0.015);
  const frequency = drift(previous?.frequency, profile.freqRange, 0.04);

  const metrics = computeElectricalMetrics({
    voltage,
    current,
    powerFactor,
    frequency,
  });

  const now = new Date();
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: now.toISOString(),
    timeLabel: formatTimeLabel(now),
    profileId,
    isSimulated: true,
    ...metrics,
  };
}

function createInitialHistory(profileId) {
  const baseSum = INITIAL_DAILY_HISTORY.reduce((sum, d) => sum + d.energyKwh, 0);
  let cumulative = baseSum;
  const rows = [];
  let prev = null;
  const nowMs = Date.now();

  for (let i = 11; i >= 0; i -= 1) {
    const reading = generateReadingForProfile(profileId, prev);
    const ts = new Date(nowMs - i * 3000);
    const deltaKwh = (reading.activePowerKw * 3) / 3600;
    cumulative = roundTo(cumulative + deltaKwh, 4);
    const entry = {
      ...reading,
      id: `init-${i}`,
      timestamp: ts.toISOString(),
      timeLabel: formatTimeLabel(ts),
      cumulativeKwh: roundTo(cumulative, 3),
    };
    rows.push(entry);
    prev = reading;
  }

  return {
    rows,
    cumulativeKwh: roundTo(cumulative, 3),
  };
}

function loadSavedSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { settings: DEFAULT_SETTINGS, error: null };
    const parsed = JSON.parse(raw);
    return {
      settings: {
        ...DEFAULT_SETTINGS,
        ...parsed,
        tariff: {
          ...DEFAULT_SETTINGS.tariff,
          ...(parsed.tariff || {}),
        },
      },
      error: null,
    };
  } catch {
    return {
      settings: DEFAULT_SETTINGS,
      error: 'Saved preferences could not be loaded; using default configuration.',
    };
  }
}

function persistSettings(nextSettings) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSettings));
    return null;
  } catch {
    return 'Browser storage is unavailable; settings changes apply for this session only.';
  }
}

export function EnergyProvider({ children }) {
  const initialSaved = useMemo(() => loadSavedSettings(), []);
  const [settings, setSettings] = useState(initialSaved.settings);
  const [storageWarning, setStorageWarning] = useState(initialSaved.error);

  const initialSeed = useMemo(
    () => createInitialHistory(initialSaved.settings.simulationProfile),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [liveHistory, setLiveHistory] = useState(initialSeed.rows);
  const [liveReading, setLiveReading] = useState(
    initialSeed.rows[initialSeed.rows.length - 1]
  );
  const [recentReadings, setRecentReadings] = useState([...initialSeed.rows].reverse());
  const [cycleEnergyKwh, setCycleEnergyKwh] = useState(initialSeed.cumulativeKwh);
  const [dailyHistory, setDailyHistory] = useState(INITIAL_DAILY_HISTORY);
  const [tickCount, setTickCount] = useState(0);

  const latestReadingRef = useRef(initialSeed.rows[initialSeed.rows.length - 1]);

  // Apply light theme variant attribute on document root
  useEffect(() => {
    const variant = settings.lightThemeVariant || 'standard';
    if (variant === 'standard') {
      document.documentElement.removeAttribute('data-theme-variant');
    } else {
      document.documentElement.setAttribute('data-theme-variant', variant);
    }
  }, [settings.lightThemeVariant]);

  const advanceSimulationTick = useCallback(
    (profileOverride = null) => {
      const activeProfile = profileOverride || settings.simulationProfile;
      const next = generateReadingForProfile(activeProfile, latestReadingRef.current);

      const intervalHours = (settings.refreshIntervalMs || 3000) / 3600000;
      const deltaKwh = next.activePowerKw * intervalHours;

      setCycleEnergyKwh((prevTotal) => {
        const updatedTotal = roundTo(prevTotal + deltaKwh, 4);
        const enriched = {
          ...next,
          cumulativeKwh: roundTo(updatedTotal, 3),
        };
        latestReadingRef.current = enriched;
        setLiveReading(enriched);
        setLiveHistory((prev) => [...prev.slice(-29), enriched]);
        setRecentReadings((prev) => [enriched, ...prev].slice(0, 25));
        return updatedTotal;
      });

      setDailyHistory((prev) => {
        if (prev.length === 0) return prev;
        const copy = [...prev];
        const last = { ...copy[copy.length - 1] };
        last.energyKwh = roundTo(last.energyKwh + deltaKwh, 3);
        last.peakKw = roundTo(Math.max(last.peakKw, next.activePowerKw), 2);
        copy[copy.length - 1] = last;
        return copy;
      });

      setTickCount((c) => c + 1);
    },
    [settings.refreshIntervalMs, settings.simulationProfile]
  );

  useEffect(() => {
    if (!settings.simulationActive) return undefined;
    const timer = window.setInterval(() => {
      advanceSimulationTick();
    }, settings.refreshIntervalMs);
    return () => window.clearInterval(timer);
  }, [settings.simulationActive, settings.refreshIntervalMs, advanceSimulationTick]);

  const updateSettings = useCallback((partial) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      const warning = persistSettings(next);
      if (warning) setStorageWarning(warning);
      return next;
    });
  }, []);

  const updateTariff = useCallback((partialTariff) => {
    setSettings((prev) => {
      const next = {
        ...prev,
        tariff: {
          ...prev.tariff,
          ...partialTariff,
        },
      };
      const warning = persistSettings(next);
      if (warning) setStorageWarning(warning);
      return next;
    });
  }, []);

  const toggleSimulation = useCallback(() => {
    setSettings((prev) => {
      const next = { ...prev, simulationActive: !prev.simulationActive };
      const warning = persistSettings(next);
      if (warning) setStorageWarning(warning);
      return next;
    });
  }, []);

  const clearRecentReadings = useCallback(() => {
    setRecentReadings([]);
  }, []);

  const restoreSampleReadings = useCallback(() => {
    const seed = createInitialHistory(settings.simulationProfile);
    const latest = seed.rows[seed.rows.length - 1];
    latestReadingRef.current = latest;
    setLiveReading(latest);
    setLiveHistory(seed.rows);
    setRecentReadings([...seed.rows].reverse());
  }, [settings.simulationProfile]);

  const resetSimulationData = useCallback(() => {
    const seed = createInitialHistory(settings.simulationProfile);
    const latest = seed.rows[seed.rows.length - 1];
    latestReadingRef.current = latest;
    setLiveReading(latest);
    setDailyHistory(INITIAL_DAILY_HISTORY);
    setCycleEnergyKwh(seed.cumulativeKwh);
    setLiveHistory(seed.rows);
    setRecentReadings([...seed.rows].reverse());
    setTickCount(0);
  }, [settings.simulationProfile]);

  const resetAllSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    const warning = persistSettings(DEFAULT_SETTINGS);
    setStorageWarning(warning);
  }, []);

  const billingSummary = useMemo(
    () => calculateMonthlyPrediction(cycleEnergyKwh, settings.tariff),
    [cycleEnergyKwh, settings.tariff]
  );

  const value = useMemo(
    () => ({
      settings,
      storageWarning,
      dismissStorageWarning: () => setStorageWarning(null),
      liveReading,
      liveHistory,
      recentReadings,
      dailyHistory,
      cycleEnergyKwh,
      tickCount,
      billingSummary,
      updateSettings,
      updateTariff,
      toggleSimulation,
      triggerManualTick: () => advanceSimulationTick(),
      clearRecentReadings,
      restoreSampleReadings,
      resetSimulationData,
      resetAllSettings,
    }),
    [
      settings,
      storageWarning,
      liveReading,
      liveHistory,
      recentReadings,
      dailyHistory,
      cycleEnergyKwh,
      tickCount,
      billingSummary,
      updateSettings,
      updateTariff,
      toggleSimulation,
      advanceSimulationTick,
      clearRecentReadings,
      restoreSampleReadings,
      resetSimulationData,
      resetAllSettings,
    ]
  );

  return <EnergyContext.Provider value={value}>{children}</EnergyContext.Provider>;
}
