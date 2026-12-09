/**
 * Deterministic electrical and billing calculation utilities.
 * All projections use transparent linear run-rate arithmetic (no ML/AI claims).
 */

export function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
}

export function formatCurrency(amount, currencySymbol = '₹') {
  const numeric = Number.isFinite(amount) ? amount : 0;
  return `${currencySymbol}${numeric.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatNumber(value, decimals = 2) {
  const numeric = Number.isFinite(value) ? value : 0;
  return numeric.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function computeElectricalMetrics({ voltage, current, powerFactor, frequency }) {
  const apparentPowerVA = voltage * current;
  const activePowerW = apparentPowerVA * powerFactor;
  const reactivePowerVAR = Math.sqrt(
    Math.max(0, apparentPowerVA * apparentPowerVA - activePowerW * activePowerW)
  );
  const phaseAngleDeg = Math.acos(Math.min(1, Math.max(-1, powerFactor))) * (180 / Math.PI);
  // Reference rated capacity: 230V * 20A = 4.6 kVA single-phase feeder
  const loadPercent = Math.min(100, (apparentPowerVA / 4600) * 100);

  return {
    voltage: roundTo(voltage, 1),
    current: roundTo(current, 2),
    powerFactor: roundTo(powerFactor, 3),
    frequency: roundTo(frequency, 2),
    activePowerW: roundTo(activePowerW, 1),
    activePowerKw: roundTo(activePowerW / 1000, 3),
    apparentPowerVA: roundTo(apparentPowerVA, 1),
    apparentPowerKva: roundTo(apparentPowerVA / 1000, 3),
    reactivePowerVAR: roundTo(reactivePowerVAR, 1),
    reactivePowerKvar: roundTo(reactivePowerVAR / 1000, 3),
    phaseAngleDeg: roundTo(phaseAngleDeg, 1),
    loadPercent: roundTo(loadPercent, 1),
  };
}

export function calculateEstimatedBill(energyKwh, tariff) {
  const kwh = Math.max(0, Number(energyKwh) || 0);
  const rate = Math.max(0, Number(tariff.ratePerKwh) || 0);
  const fixed = Math.max(0, Number(tariff.fixedCharge) || 0);
  const taxPct = Math.max(0, Number(tariff.taxPercent) || 0);

  const energyCharge = kwh * rate;
  const subtotal = energyCharge + fixed;
  const taxAmount = subtotal * (taxPct / 100);
  const totalBill = subtotal + taxAmount;

  return {
    energyKwh: roundTo(kwh, 2),
    ratePerKwh: roundTo(rate, 2),
    energyCharge: roundTo(energyCharge, 2),
    fixedCharge: roundTo(fixed, 2),
    subtotal: roundTo(subtotal, 2),
    taxPercent: roundTo(taxPct, 2),
    taxAmount: roundTo(taxAmount, 2),
    totalBill: roundTo(totalBill, 2),
  };
}

/**
 * Projects end-of-cycle consumption and bill using a transparent linear daily run-rate.
 */
export function calculateMonthlyPrediction(cycleEnergyKwh, tariff) {
  const totalDays = Math.max(1, Number(tariff.billingCycleDays) || 30);
  const elapsedDays = Math.min(totalDays, Math.max(1, Number(tariff.elapsedDays) || 18));
  const currentKwh = Math.max(0, Number(cycleEnergyKwh) || 0);

  const dailyAverageKwh = currentKwh / elapsedDays;
  const remainingDays = Math.max(0, totalDays - elapsedDays);
  const projectedRemainingKwh = dailyAverageKwh * remainingDays;
  const predictedMonthlyKwh = currentKwh + projectedRemainingKwh;

  const currentBill = calculateEstimatedBill(currentKwh, tariff);
  const predictedBill = calculateEstimatedBill(predictedMonthlyKwh, tariff);

  return {
    elapsedDays,
    totalCycleDays: totalDays,
    remainingDays,
    dailyAverageKwh: roundTo(dailyAverageKwh, 2),
    projectedRemainingKwh: roundTo(projectedRemainingKwh, 2),
    predictedMonthlyKwh: roundTo(predictedMonthlyKwh, 2),
    currentBill,
    predictedBill,
  };
}

export function validateTariff(tariff) {
  const errors = {};
  const rate = Number(tariff.ratePerKwh);
  const fixed = Number(tariff.fixedCharge);
  const tax = Number(tariff.taxPercent);
  const cycleDays = Number(tariff.billingCycleDays);
  const elapsed = Number(tariff.elapsedDays);

  if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
    errors.ratePerKwh = 'Enter a valid rate between ₹0 and ₹100 / kWh.';
  }
  if (!Number.isFinite(fixed) || fixed < 0 || fixed > 10000) {
    errors.fixedCharge = 'Fixed charge must be between ₹0 and ₹10,000.';
  }
  if (!Number.isFinite(tax) || tax < 0 || tax > 50) {
    errors.taxPercent = 'Electricity duty / tax must be between 0% and 50%.';
  }
  if (!Number.isInteger(cycleDays) || cycleDays < 1 || cycleDays > 90) {
    errors.billingCycleDays = 'Billing cycle length must be a whole number (1–90 days).';
  }
  if (!Number.isInteger(elapsed) || elapsed < 1 || elapsed > cycleDays) {
    errors.elapsedDays = `Elapsed days must be between 1 and ${Number.isInteger(cycleDays) ? cycleDays : 90}.`;
  }

  return errors;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCsv(filename, headers, rows) {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  const csvContent = [headerLine, ...bodyLines].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
