import { useMemo, useState } from 'react';
import { BatteryCharging, Calculator, CalendarClock, Receipt, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import ErrorState from '../components/ErrorState';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import SimulationBanner from '../components/SimulationBanner';
import StatusBadge from '../components/StatusBadge';
import { useEnergy } from '../context/useEnergy';
import { DEFAULT_SETTINGS } from '../data/mockEnergyData';
import {
  calculateEstimatedBill,
  formatCurrency,
  formatNumber,
  validateTariff,
} from '../utils/calculations';

function tariffToDraft(tariff) {
  return {
    ratePerKwh: String(tariff.ratePerKwh),
    fixedCharge: String(tariff.fixedCharge),
    taxPercent: String(tariff.taxPercent),
    billingCycleDays: String(tariff.billingCycleDays),
    elapsedDays: String(tariff.elapsedDays),
  };
}

export default function BillingPredictionPage() {
  const { settings, cycleEnergyKwh, billingSummary, updateTariff } = useEnergy();

  const [prevTariff, setPrevTariff] = useState(settings.tariff);
  const [draft, setDraft] = useState(() => tariffToDraft(settings.tariff));
  const [savedNotice, setSavedNotice] = useState('');

  if (prevTariff !== settings.tariff) {
    setPrevTariff(settings.tariff);
    setDraft(tariffToDraft(settings.tariff));
  }

  const parsedDraft = useMemo(
    () => ({
      ratePerKwh: Number(draft.ratePerKwh),
      fixedCharge: Number(draft.fixedCharge),
      taxPercent: Number(draft.taxPercent),
      billingCycleDays: Number(draft.billingCycleDays),
      elapsedDays: Number(draft.elapsedDays),
    }),
    [draft]
  );

  const errors = useMemo(() => validateTariff(parsedDraft), [parsedDraft]);
  const hasErrors = Object.keys(errors).length > 0;

  const handleFieldChange = (field, value) => {
    setSavedNotice('');
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleApplyTariff = (e) => {
    e.preventDefault();
    if (hasErrors) return;
    updateTariff(parsedDraft);
    setSavedNotice('Tariff parameters applied. All estimated and predicted bills updated.');
  };

  const handleResetTariff = () => {
    updateTariff(DEFAULT_SETTINGS.tariff);
    setSavedNotice('Tariff parameters reset to default baseline.');
  };

  // Sensitivity comparison across tariff rates around active tariff
  const sensitivityData = useMemo(() => {
    const baseRate = settings.tariff.ratePerKwh;
    const multipliers = [0.8, 0.9, 1.0, 1.1, 1.2];
    return multipliers.map((m) => {
      const rate = Math.max(0, baseRate * m);
      const bill = calculateEstimatedBill(billingSummary.predictedMonthlyKwh, {
        ...settings.tariff,
        ratePerKwh: rate,
      });
      return {
        label: `₹${formatNumber(rate, 2)}/kWh`,
        projectedBill: bill.totalBill,
        isCurrent: m === 1.0,
      };
    });
  }, [billingSummary.predictedMonthlyKwh, settings.tariff]);

  const { currentBill, predictedBill } = billingSummary;

  return (
    <>
      <PageHeader
        title="Billing & Prediction"
        subtitle="Editable electricity tariff, cycle-to-date billing estimate, and transparent run-rate projection."
      />

      <SimulationBanner customNote="Monthly consumption and bill predictions are calculated deterministically from your daily average run-rate (Cycle kWh ÷ Elapsed Days × Cycle Days). No trained machine-learning model is used." />

      {/* Top Billing KPIs */}
      <section className="grid-kpi-4" aria-label="Billing summary KPIs">
        <MetricCard
          label="Cycle Energy Consumed"
          value={formatNumber(cycleEnergyKwh, 2)}
          unit="kWh"
          icon={BatteryCharging}
          footerText={`Daily avg: ${formatNumber(billingSummary.dailyAverageKwh, 2)} kWh/day`}
          badgeText={`Day ${billingSummary.elapsedDays}/${billingSummary.totalCycleDays}`}
          badgeVariant="neutral"
        />
        <MetricCard
          label="Estimated Bill (To-Date)"
          value={formatCurrency(currentBill.totalBill)}
          icon={Receipt}
          footerText={`Energy: ${formatCurrency(currentBill.energyCharge)} + Fixed & Tax`}
          badgeText="Estimated"
          badgeVariant="neutral"
        />
        <MetricCard
          label="Predicted Monthly Usage"
          value={formatNumber(billingSummary.predictedMonthlyKwh, 1)}
          unit="kWh"
          icon={Calculator}
          footerText={`+${formatNumber(billingSummary.projectedRemainingKwh, 1)} kWh remaining (${billingSummary.remainingDays}d)`}
          badgeText="Run-Rate"
          badgeVariant="warning"
        />
        <MetricCard
          label="Predicted Monthly Bill"
          value={formatCurrency(predictedBill.totalBill)}
          icon={CalendarClock}
          footerText={`At ₹${formatNumber(settings.tariff.ratePerKwh, 2)}/kWh tariff`}
          badgeText="Projected"
          badgeVariant="warning"
        />
      </section>

      {/* Editable Tariff Form + Transparent Calculation Breakdown */}
      <section className="grid-2">
        <section className="card" aria-label="Editable tariff configuration">
          <div className="card-header">
            <div>
              <h2 className="card-title">Editable Electricity Tariff</h2>
              <p className="card-subtitle">
                Modify rates below to immediately recalculate estimated and projected bills
              </p>
            </div>
            <StatusBadge variant={hasErrors ? 'danger' : 'nominal'}>
              {hasErrors ? 'Validation Error' : 'Synced'}
            </StatusBadge>
          </div>

          <form onSubmit={handleApplyTariff} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {hasErrors && (
              <ErrorState
                title="Invalid tariff input"
                description="Please correct the highlighted fields before applying updated billing rates."
              />
            )}

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="ratePerKwh" className="form-label">
                  Energy Tariff Rate (₹ / kWh)
                </label>
                <input
                  id="ratePerKwh"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  className={`form-input mono ${errors.ratePerKwh ? 'form-input-error' : ''}`}
                  value={draft.ratePerKwh}
                  onChange={(e) => handleFieldChange('ratePerKwh', e.target.value)}
                />
                {errors.ratePerKwh && <span className="form-error-text">{errors.ratePerKwh}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="fixedCharge" className="form-label">
                  Fixed Meter Charge (₹ / cycle)
                </label>
                <input
                  id="fixedCharge"
                  type="number"
                  step="1"
                  min="0"
                  max="10000"
                  className={`form-input mono ${errors.fixedCharge ? 'form-input-error' : ''}`}
                  value={draft.fixedCharge}
                  onChange={(e) => handleFieldChange('fixedCharge', e.target.value)}
                />
                {errors.fixedCharge && <span className="form-error-text">{errors.fixedCharge}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="taxPercent" className="form-label">
                  Electricity Duty / Tax (%)
                </label>
                <input
                  id="taxPercent"
                  type="number"
                  step="0.5"
                  min="0"
                  max="50"
                  className={`form-input mono ${errors.taxPercent ? 'form-input-error' : ''}`}
                  value={draft.taxPercent}
                  onChange={(e) => handleFieldChange('taxPercent', e.target.value)}
                />
                {errors.taxPercent && <span className="form-error-text">{errors.taxPercent}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="billingCycleDays" className="form-label">
                  Billing Cycle Length (Days)
                </label>
                <input
                  id="billingCycleDays"
                  type="number"
                  step="1"
                  min="1"
                  max="90"
                  className={`form-input mono ${errors.billingCycleDays ? 'form-input-error' : ''}`}
                  value={draft.billingCycleDays}
                  onChange={(e) => handleFieldChange('billingCycleDays', e.target.value)}
                />
                {errors.billingCycleDays && (
                  <span className="form-error-text">{errors.billingCycleDays}</span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="elapsedDays" className="form-label">
                Elapsed Days in Current Cycle
              </label>
              <input
                id="elapsedDays"
                type="number"
                step="1"
                min="1"
                max="90"
                className={`form-input mono ${errors.elapsedDays ? 'form-input-error' : ''}`}
                value={draft.elapsedDays}
                onChange={(e) => handleFieldChange('elapsedDays', e.target.value)}
              />
              <span className="form-hint">
                Used to compute daily run-rate: Cycle Consumption ÷ Elapsed Days.
              </span>
              {errors.elapsedDays && <span className="form-error-text">{errors.elapsedDays}</span>}
            </div>

            {savedNotice && (
              <div
                role="status"
                style={{
                  padding: '9px 12px',
                  borderRadius: '6px',
                  backgroundColor: 'var(--status-nominal-bg)',
                  border: '1px solid var(--status-nominal-border)',
                  color: 'var(--status-nominal-text)',
                  fontSize: '12.5px',
                  fontWeight: 500,
                }}
              >
                {savedNotice}
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '4px' }}>
              <button type="submit" className="btn btn-primary" disabled={hasErrors}>
                Apply Tariff Changes
              </button>
              <button type="button" className="btn" onClick={handleResetTariff}>
                <RotateCcw size={14} /> Reset Default Tariff
              </button>
            </div>
          </form>
        </section>

        {/* Transparent Calculation Breakdown */}
        <section className="card" aria-label="Transparent billing calculation breakdown">
          <div className="card-header">
            <div>
              <h2 className="card-title">Transparent Calculation Breakdown</h2>
              <p className="card-subtitle">
                Step-by-step arithmetic for current estimate and end-of-cycle projection
              </p>
            </div>
            <StatusBadge variant="neutral">Deterministic Formula</StatusBadge>
          </div>

          <div className="breakdown-list">
            <div className="breakdown-row">
              <div>
                <div className="breakdown-label">1. Daily Consumption Run-Rate</div>
                <div className="breakdown-formula">
                  {formatNumber(cycleEnergyKwh, 2)} kWh ÷ {billingSummary.elapsedDays} days
                </div>
              </div>
              <span className="breakdown-value mono">
                {formatNumber(billingSummary.dailyAverageKwh, 2)} kWh/day
              </span>
            </div>

            <div className="breakdown-row">
              <div>
                <div className="breakdown-label">2. Projected Cycle Consumption</div>
                <div className="breakdown-formula">
                  {formatNumber(billingSummary.dailyAverageKwh, 2)} kWh/day ×{' '}
                  {billingSummary.totalCycleDays} days
                </div>
              </div>
              <span className="breakdown-value mono">
                {formatNumber(billingSummary.predictedMonthlyKwh, 2)} kWh
              </span>
            </div>

            <div className="breakdown-row">
              <div>
                <div className="breakdown-label">3. Current Energy Charge (To-Date)</div>
                <div className="breakdown-formula">
                  {formatNumber(currentBill.energyKwh, 2)} kWh × ₹
                  {formatNumber(currentBill.ratePerKwh, 2)}/kWh
                </div>
              </div>
              <span className="breakdown-value mono">{formatCurrency(currentBill.energyCharge)}</span>
            </div>

            <div className="breakdown-row">
              <div>
                <div className="breakdown-label">4. Fixed Charge + Electricity Duty ({currentBill.taxPercent}%)</div>
                <div className="breakdown-formula">
                  ₹{formatNumber(currentBill.fixedCharge, 2)} fixed +{' '}
                  {formatCurrency(currentBill.taxAmount)} duty
                </div>
              </div>
              <span className="breakdown-value mono">
                {formatCurrency(currentBill.fixedCharge + currentBill.taxAmount)}
              </span>
            </div>

            <div className="breakdown-row breakdown-row-total">
              <span className="breakdown-label">Estimated Bill (To-Date)</span>
              <span className="breakdown-value mono">{formatCurrency(currentBill.totalBill)}</span>
            </div>

            <div className="breakdown-row" style={{ paddingTop: '14px' }}>
              <div>
                <div className="breakdown-label" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Projected Energy Charge ({billingSummary.totalCycleDays}d)
                </div>
                <div className="breakdown-formula">
                  {formatNumber(predictedBill.energyKwh, 2)} kWh × ₹
                  {formatNumber(predictedBill.ratePerKwh, 2)} + ₹
                  {formatNumber(predictedBill.fixedCharge, 2)} + {predictedBill.taxPercent}% duty (
                  {formatCurrency(predictedBill.taxAmount)})
                </div>
              </div>
              <span
                className="breakdown-value mono"
                style={{ fontSize: '16px', color: 'var(--accent-primary)' }}
              >
                {formatCurrency(predictedBill.totalBill)}
              </span>
            </div>
          </div>
        </section>
      </section>

      {/* Tariff Sensitivity Chart */}
      <ChartCard
        title="Tariff Rate Sensitivity Analysis"
        subtitle="Projected monthly bill across ±20% tariff variations at current consumption pace"
      >
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sensitivityData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#6B7280', fontSize: 12 }}
                axisLine={{ stroke: '#E5E7EB' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6B7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}`}
              />
              <Tooltip
                cursor={{ fill: '#F1F4F2' }}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E3E7E5',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                }}
                formatter={(value) => [formatCurrency(value), 'Projected Monthly Bill']}
              />
              <Bar dataKey="projectedBill" fill="#2A6B57" radius={[4, 4, 0, 0]} maxBarSize={52} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </>
  );
}
