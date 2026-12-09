export const DEMO_TARIFF_PER_KWH = 6;

export const DEMO_STATIC_READINGS = {
  voltage: 230,
  current: 5.2,
  activePowerW: 1100,
  powerFactor: 0.92,
  energyKwh: 4.8,
};

export const DEMO_LOAD_STATUS = [
  { id: 'lamp', name: 'Lamp', location: 'Room Light Circuit', status: 'ON' },
  { id: 'fan', name: 'Fan', location: 'Ceiling Fan Circuit', status: 'OFF' },
];

export const DEMO_PREDICTION_SAMPLE = {
  estimatedMonthlyKwh: 144.0,
  basisNote: 'Based on 4.8 kWh/day × 30 days',
};

export const DEMO_DAILY_CONSUMPTION = [
  { day: 'Mon', energyKwh: 4.2 },
  { day: 'Tue', energyKwh: 4.6 },
  { day: 'Wed', energyKwh: 3.9 },
  { day: 'Thu', energyKwh: 5.1 },
  { day: 'Fri', energyKwh: 4.5 },
  { day: 'Sat', energyKwh: 5.3 },
  { day: 'Today', energyKwh: 4.8 },
];

export const SIMULATION_PROFILES = {
  normal: {
    id: 'normal',
    label: 'Normal Facility Load',
    description: 'Balanced baseline HVAC, lighting, and workstation demand.',
    voltageRange: [228.5, 232.2],
    currentRange: [6.4, 8.6],
    pfRange: [0.92, 0.96],
    freqRange: [49.94, 50.06],
  },
  peak: {
    id: 'peak',
    label: 'Peak Demand / HVAC Surge',
    description: 'High inductive compressor & thermal load with slight voltage sag.',
    voltageRange: [224.0, 227.8],
    currentRange: [12.8, 16.4],
    pfRange: [0.86, 0.91],
    freqRange: [49.88, 50.02],
  },
  standby: {
    id: 'standby',
    label: 'Off-Peak / Standby',
    description: 'Minimal overnight standby circuits and network equipment.',
    voltageRange: [231.5, 234.4],
    currentRange: [1.5, 2.5],
    pfRange: [0.94, 0.98],
    freqRange: [49.98, 50.08],
  },
  low_pf: {
    id: 'low_pf',
    label: 'Poor Power Factor Fault',
    description: 'Uncompensated reactive motor load for threshold verification.',
    voltageRange: [223.2, 226.5],
    currentRange: [9.8, 12.2],
    pfRange: [0.71, 0.78],
    freqRange: [49.85, 50.01],
  },
};

export const REFRESH_INTERVAL_OPTIONS = [
  { value: 1000, label: '1 second' },
  { value: 2000, label: '2 seconds' },
  { value: 3000, label: '3 seconds (Default)' },
  { value: 5000, label: '5 seconds' },
  { value: 10000, label: '10 seconds' },
];

export const LIGHT_THEME_OPTIONS = [
  { value: 'standard', label: 'Standard Crisp Light' },
  { value: 'warm', label: 'Warm Off-White Paper' },
  { value: 'contrast', label: 'High-Contrast Industrial Light' },
];

export const DEFAULT_SETTINGS = {
  tariff: {
    ratePerKwh: 7.5,
    fixedCharge: 120,
    taxPercent: 5,
    billingCycleDays: 30,
    elapsedDays: 18,
  },
  refreshIntervalMs: 3000,
  simulationActive: true,
  simulationProfile: 'normal',
  lightThemeVariant: 'standard',
};

// 18-day cycle-to-date daily summary (simulated historical baseline)
// Sum of energyKwh = 248.40 kWh -> daily avg = 13.80 kWh/day -> 30-day projection = 414.00 kWh
export const INITIAL_DAILY_HISTORY = [
  { date: '2026-11-22', dayLabel: 'Nov 22', energyKwh: 12.4, peakKw: 2.35, avgPf: 0.94, peakSharePct: 58 },
  { date: '2026-11-23', dayLabel: 'Nov 23', energyKwh: 11.8, peakKw: 2.12, avgPf: 0.95, peakSharePct: 54 },
  { date: '2026-11-24', dayLabel: 'Nov 24', energyKwh: 14.2, peakKw: 2.84, avgPf: 0.93, peakSharePct: 62 },
  { date: '2026-11-25', dayLabel: 'Nov 25', energyKwh: 13.9, peakKw: 2.71, avgPf: 0.93, peakSharePct: 60 },
  { date: '2026-11-26', dayLabel: 'Nov 26', energyKwh: 14.8, peakKw: 3.10, avgPf: 0.91, peakSharePct: 65 },
  { date: '2026-11-27', dayLabel: 'Nov 27', energyKwh: 13.6, peakKw: 2.64, avgPf: 0.94, peakSharePct: 59 },
  { date: '2026-11-28', dayLabel: 'Nov 28', energyKwh: 15.1, peakKw: 3.24, avgPf: 0.90, peakSharePct: 66 },
  { date: '2026-11-29', dayLabel: 'Nov 29', energyKwh: 12.9, peakKw: 2.41, avgPf: 0.95, peakSharePct: 56 },
  { date: '2026-11-30', dayLabel: 'Nov 30', energyKwh: 12.1, peakKw: 2.18, avgPf: 0.95, peakSharePct: 53 },
  { date: '2026-12-01', dayLabel: 'Dec 01', energyKwh: 14.5, peakKw: 2.95, avgPf: 0.92, peakSharePct: 63 },
  { date: '2026-12-02', dayLabel: 'Dec 02', energyKwh: 13.8, peakKw: 2.68, avgPf: 0.93, peakSharePct: 61 },
  { date: '2026-12-03', dayLabel: 'Dec 03', energyKwh: 14.6, peakKw: 3.04, avgPf: 0.92, peakSharePct: 64 },
  { date: '2026-12-04', dayLabel: 'Dec 04', energyKwh: 13.7, peakKw: 2.62, avgPf: 0.94, peakSharePct: 58 },
  { date: '2026-12-05', dayLabel: 'Dec 05', energyKwh: 15.4, peakKw: 3.38, avgPf: 0.90, peakSharePct: 67 },
  { date: '2026-12-06', dayLabel: 'Dec 06', energyKwh: 13.1, peakKw: 2.49, avgPf: 0.94, peakSharePct: 57 },
  { date: '2026-12-07', dayLabel: 'Dec 07', energyKwh: 12.6, peakKw: 2.31, avgPf: 0.95, peakSharePct: 55 },
  { date: '2026-12-08', dayLabel: 'Dec 08', energyKwh: 14.9, peakKw: 3.15, avgPf: 0.92, peakSharePct: 64 },
  { date: '2026-12-09', dayLabel: 'Dec 09', energyKwh: 15.0, peakKw: 3.08, avgPf: 0.93, peakSharePct: 63 },
];

export const HOURLY_CONSUMPTION_DATA = [
  { hour: '00:00', kwh: 0.34, kw: 0.34, period: 'Off-Peak' },
  { hour: '01:00', kwh: 0.31, kw: 0.31, period: 'Off-Peak' },
  { hour: '02:00', kwh: 0.29, kw: 0.29, period: 'Off-Peak' },
  { hour: '03:00', kwh: 0.28, kw: 0.28, period: 'Off-Peak' },
  { hour: '04:00', kwh: 0.30, kw: 0.30, period: 'Off-Peak' },
  { hour: '05:00', kwh: 0.38, kw: 0.38, period: 'Off-Peak' },
  { hour: '06:00', kwh: 0.52, kw: 0.52, period: 'Shoulder' },
  { hour: '07:00', kwh: 0.68, kw: 0.68, period: 'Shoulder' },
  { hour: '08:00', kwh: 0.84, kw: 0.84, period: 'Shoulder' },
  { hour: '09:00', kwh: 1.12, kw: 1.12, period: 'Peak' },
  { hour: '10:00', kwh: 1.38, kw: 1.38, period: 'Peak' },
  { hour: '11:00', kwh: 1.54, kw: 1.54, period: 'Peak' },
  { hour: '12:00', kwh: 1.62, kw: 1.62, period: 'Peak' },
  { hour: '13:00', kwh: 1.48, kw: 1.48, period: 'Peak' },
  { hour: '14:00', kwh: 1.66, kw: 1.66, period: 'Peak' },
  { hour: '15:00', kwh: 1.58, kw: 1.58, period: 'Peak' },
  { hour: '16:00', kwh: 1.42, kw: 1.42, period: 'Peak' },
  { hour: '17:00', kwh: 1.36, kw: 1.36, period: 'Peak' },
  { hour: '18:00', kwh: 1.72, kw: 1.72, period: 'Peak' },
  { hour: '19:00', kwh: 1.84, kw: 1.84, period: 'Peak' },
  { hour: '20:00', kwh: 1.69, kw: 1.69, period: 'Peak' },
  { hour: '21:00', kwh: 1.24, kw: 1.24, period: 'Shoulder' },
  { hour: '22:00', kwh: 0.78, kw: 0.78, period: 'Shoulder' },
  { hour: '23:00', kwh: 0.46, kw: 0.46, period: 'Off-Peak' },
];

export const WEEKLY_TREND_DATA = [
  { week: 'Week 45 (Nov 02–08)', energyKwh: 89.4, avgDailyKwh: 12.77, peakKw: 2.74, avgPf: 0.94 },
  { week: 'Week 46 (Nov 09–15)', energyKwh: 93.8, avgDailyKwh: 13.40, peakKw: 2.98, avgPf: 0.93 },
  { week: 'Week 47 (Nov 16–22)', energyKwh: 91.2, avgDailyKwh: 13.03, peakKw: 2.86, avgPf: 0.93 },
  { week: 'Week 48 (Nov 23–29)', energyKwh: 96.3, avgDailyKwh: 13.76, peakKw: 3.24, avgPf: 0.93 },
  { week: 'Week 49 (Nov 30–Dec 06)', energyKwh: 97.2, avgDailyKwh: 13.89, peakKw: 3.38, avgPf: 0.93 },
  { week: 'Week 50 (Partial)', energyKwh: 42.5, avgDailyKwh: 14.17, peakKw: 3.15, avgPf: 0.93 },
];

export const MONTHLY_COMPARISON_DATA = [
  { month: 'Jan', currentYearKwh: 382, previousYearKwh: 364, avgPf: 0.94 },
  { month: 'Feb', currentYearKwh: 348, previousYearKwh: 340, avgPf: 0.94 },
  { month: 'Mar', currentYearKwh: 396, previousYearKwh: 378, avgPf: 0.93 },
  { month: 'Apr', currentYearKwh: 432, previousYearKwh: 412, avgPf: 0.92 },
  { month: 'May', currentYearKwh: 478, previousYearKwh: 455, avgPf: 0.91 },
  { month: 'Jun', currentYearKwh: 465, previousYearKwh: 448, avgPf: 0.91 },
  { month: 'Jul', currentYearKwh: 442, previousYearKwh: 430, avgPf: 0.92 },
  { month: 'Aug', currentYearKwh: 438, previousYearKwh: 421, avgPf: 0.92 },
  { month: 'Sep', currentYearKwh: 410, previousYearKwh: 398, avgPf: 0.93 },
  { month: 'Oct', currentYearKwh: 394, previousYearKwh: 386, avgPf: 0.93 },
  { month: 'Nov', currentYearKwh: 404, previousYearKwh: 390, avgPf: 0.93 },
  { month: 'Dec*', currentYearKwh: 414, previousYearKwh: 401, avgPf: 0.93, isProjected: true },
];
