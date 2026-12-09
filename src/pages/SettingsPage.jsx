import { useMemo, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import ErrorState from '../components/ErrorState';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useEnergy } from '../context/useEnergy';
import {
  LIGHT_THEME_OPTIONS,
  REFRESH_INTERVAL_OPTIONS,
  SIMULATION_PROFILES,
} from '../data/mockEnergyData';
import { validateTariff } from '../utils/calculations';

function tariffToForm(tariff) {
  return {
    ratePerKwh: String(tariff.ratePerKwh),
    fixedCharge: String(tariff.fixedCharge),
    taxPercent: String(tariff.taxPercent),
    billingCycleDays: String(tariff.billingCycleDays),
    elapsedDays: String(tariff.elapsedDays),
  };
}

export default function SettingsPage() {
  const {
    settings,
    updateSettings,
    updateTariff,
    resetSimulationData,
    resetAllSettings,
  } = useEnergy();

  const [prevTariff, setPrevTariff] = useState(settings.tariff);
  const [tariffForm, setTariffForm] = useState(() => tariffToForm(settings.tariff));
  const [feedback, setFeedback] = useState('');

  if (prevTariff !== settings.tariff) {
    setPrevTariff(settings.tariff);
    setTariffForm(tariffToForm(settings.tariff));
  }

  const parsedTariff = useMemo(
    () => ({
      ratePerKwh: Number(tariffForm.ratePerKwh),
      fixedCharge: Number(tariffForm.fixedCharge),
      taxPercent: Number(tariffForm.taxPercent),
      billingCycleDays: Number(tariffForm.billingCycleDays),
      elapsedDays: Number(tariffForm.elapsedDays),
    }),
    [tariffForm]
  );

  const tariffErrors = useMemo(() => validateTariff(parsedTariff), [parsedTariff]);
  const hasTariffErrors = Object.keys(tariffErrors).length > 0;

  const handleSaveTariff = (e) => {
    e.preventDefault();
    if (hasTariffErrors) return;
    updateTariff(parsedTariff);
    setFeedback('Electricity tariff settings saved and synced across dashboard.');
  };

  return (
    <>
      <PageHeader
        title="Settings"
        subtitle="Configure electricity tariff, simulation refresh interval, simulation mode, and light theme preferences."
        actions={
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              resetAllSettings();
              setFeedback('All preferences restored to defaults.');
            }}
          >
            <RotateCcw size={14} /> Restore Defaults
          </button>
        }
      />

      {feedback && (
        <div
          role="status"
          style={{
            padding: '10px 14px',
            borderRadius: '8px',
            backgroundColor: 'var(--status-nominal-bg)',
            border: '1px solid var(--status-nominal-border)',
            color: 'var(--status-nominal-text)',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          {feedback}
        </div>
      )}

      <section className="grid-2">
        {/* Electricity Tariff Settings */}
        <section className="card" aria-label="Electricity tariff configuration">
          <div className="card-header">
            <div>
              <h2 className="card-title">Electricity Tariff Configuration</h2>
              <p className="card-subtitle">
                Changes automatically update Overview, Billing &amp; Prediction, and Reports
              </p>
            </div>
            <StatusBadge variant={hasTariffErrors ? 'danger' : 'nominal'}>
              {hasTariffErrors ? 'Invalid Input' : 'Active'}
            </StatusBadge>
          </div>

          <form onSubmit={handleSaveTariff} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {hasTariffErrors && (
              <ErrorState
                title="Tariff validation failed"
                description="Check that all tariff numbers fall within valid positive ranges."
              />
            )}

            <div className="form-group">
              <label htmlFor="settings-rate" className="form-label">
                Energy Rate (₹ / kWh)
              </label>
              <input
                id="settings-rate"
                type="number"
                step="0.1"
                className={`form-input mono ${tariffErrors.ratePerKwh ? 'form-input-error' : ''}`}
                value={tariffForm.ratePerKwh}
                onChange={(e) => setTariffForm((p) => ({ ...p, ratePerKwh: e.target.value }))}
              />
              {tariffErrors.ratePerKwh && (
                <span className="form-error-text">{tariffErrors.ratePerKwh}</span>
              )}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="settings-fixed" className="form-label">
                  Fixed Monthly Charge (₹)
                </label>
                <input
                  id="settings-fixed"
                  type="number"
                  step="1"
                  className={`form-input mono ${tariffErrors.fixedCharge ? 'form-input-error' : ''}`}
                  value={tariffForm.fixedCharge}
                  onChange={(e) => setTariffForm((p) => ({ ...p, fixedCharge: e.target.value }))}
                />
                {tariffErrors.fixedCharge && (
                  <span className="form-error-text">{tariffErrors.fixedCharge}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="settings-tax" className="form-label">
                  Electricity Duty / Tax (%)
                </label>
                <input
                  id="settings-tax"
                  type="number"
                  step="0.5"
                  className={`form-input mono ${tariffErrors.taxPercent ? 'form-input-error' : ''}`}
                  value={tariffForm.taxPercent}
                  onChange={(e) => setTariffForm((p) => ({ ...p, taxPercent: e.target.value }))}
                />
                {tariffErrors.taxPercent && (
                  <span className="form-error-text">{tariffErrors.taxPercent}</span>
                )}
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label htmlFor="settings-cycle-days" className="form-label">
                  Billing Cycle Days
                </label>
                <input
                  id="settings-cycle-days"
                  type="number"
                  step="1"
                  className={`form-input mono ${tariffErrors.billingCycleDays ? 'form-input-error' : ''}`}
                  value={tariffForm.billingCycleDays}
                  onChange={(e) =>
                    setTariffForm((p) => ({ ...p, billingCycleDays: e.target.value }))
                  }
                />
                {tariffErrors.billingCycleDays && (
                  <span className="form-error-text">{tariffErrors.billingCycleDays}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="settings-elapsed-days" className="form-label">
                  Elapsed Cycle Days
                </label>
                <input
                  id="settings-elapsed-days"
                  type="number"
                  step="1"
                  className={`form-input mono ${tariffErrors.elapsedDays ? 'form-input-error' : ''}`}
                  value={tariffForm.elapsedDays}
                  onChange={(e) => setTariffForm((p) => ({ ...p, elapsedDays: e.target.value }))}
                />
                {tariffErrors.elapsedDays && (
                  <span className="form-error-text">{tariffErrors.elapsedDays}</span>
                )}
              </div>
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={hasTariffErrors}>
                <Save size={14} /> Save Tariff Settings
              </button>
            </div>
          </form>
        </section>

        {/* Simulation & Theme Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <section className="card" aria-label="Simulation mode configuration">
            <div className="card-header">
              <div>
                <h2 className="card-title">Simulation Mode &amp; Refresh Interval</h2>
                <p className="card-subtitle">
                  Control local telemetry generation cadence and load profile
                </p>
              </div>
              <StatusBadge variant={settings.simulationActive ? 'nominal' : 'warning'} showDot>
                {settings.simulationActive ? 'Running' : 'Paused'}
              </StatusBadge>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label htmlFor="settings-sim-mode" className="form-label">
                  Simulation Mode
                </label>
                <select
                  id="settings-sim-mode"
                  className="form-select"
                  value={settings.simulationActive ? 'active' : 'paused'}
                  onChange={(e) => {
                    updateSettings({ simulationActive: e.target.value === 'active' });
                    setFeedback(
                      e.target.value === 'active'
                        ? 'Simulation mode enabled.'
                        : 'Simulation mode paused.'
                    );
                  }}
                >
                  <option value="active">Active — Periodic Simulated Telemetry</option>
                  <option value="paused">Paused — Hold Current Snapshot</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="settings-interval" className="form-label">
                  Simulation Refresh Interval
                </label>
                <select
                  id="settings-interval"
                  className="form-select"
                  value={settings.refreshIntervalMs}
                  onChange={(e) => {
                    const ms = Number(e.target.value);
                    updateSettings({ refreshIntervalMs: ms });
                    setFeedback(`Refresh interval updated to ${ms / 1000}s.`);
                  }}
                >
                  {REFRESH_INTERVAL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="settings-profile" className="form-label">
                  Simulated Load Profile
                </label>
                <select
                  id="settings-profile"
                  className="form-select"
                  value={settings.simulationProfile}
                  onChange={(e) => {
                    updateSettings({ simulationProfile: e.target.value });
                    setFeedback('Simulation load profile updated.');
                  }}
                >
                  {Object.values(SIMULATION_PROFILES).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
                <span className="form-hint">
                  {SIMULATION_PROFILES[settings.simulationProfile]?.description}
                </span>
              </div>

              <div>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    resetSimulationData();
                    setFeedback('Simulated telemetry stream and cycle baseline reset.');
                  }}
                >
                  <RotateCcw size={14} /> Reset Simulated Readings
                </button>
              </div>
            </div>
          </section>

          <section className="card" aria-label="Light theme appearance">
            <div className="card-header">
              <div>
                <h2 className="card-title">Light Theme Appearance</h2>
                <p className="card-subtitle">
                  Clean white and off-white industrial surface palette
                </p>
              </div>
              <StatusBadge variant="nominal">Light Theme</StatusBadge>
            </div>

            <div className="form-group">
              <label htmlFor="settings-theme" className="form-label">
                Surface Palette Variant
              </label>
              <select
                id="settings-theme"
                className="form-select"
                value={settings.lightThemeVariant}
                onChange={(e) => {
                  updateSettings({ lightThemeVariant: e.target.value });
                  setFeedback('Light theme surface variant updated.');
                }}
              >
                {LIGHT_THEME_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <span className="form-hint">
                Maintains charcoal typography and muted green primary accents on white/off-white surfaces.
              </span>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
