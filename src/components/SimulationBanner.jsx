import { Info, Pause, Play } from 'lucide-react';
import { useEnergy } from '../context/useEnergy';
import { SIMULATION_PROFILES } from '../data/mockEnergyData';
import StatusBadge from './StatusBadge';

export default function SimulationBanner({ customNote }) {
  const { settings, toggleSimulation } = useEnergy();
  const profile = SIMULATION_PROFILES[settings.simulationProfile] || SIMULATION_PROFILES.normal;

  return (
    <div className="sim-banner" role="region" aria-label="Simulation mode notice">
      <div className="sim-banner-left">
        <Info size={16} color="var(--accent-primary)" aria-hidden="true" />
        <span>
          <strong>Simulated Telemetry Environment:</strong>{' '}
          {customNote ||
            `Readings are locally generated using the "${profile.label}" load profile (${settings.refreshIntervalMs / 1000}s interval). Predictions are linear run-rate estimates, not ML forecasts.`}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <StatusBadge variant={settings.simulationActive ? 'nominal' : 'warning'} showDot>
          {settings.simulationActive ? 'Simulation Running' : 'Simulation Paused'}
        </StatusBadge>
        <button
          type="button"
          className="btn btn-sm btn-subtle"
          onClick={toggleSimulation}
        >
          {settings.simulationActive ? (
            <>
              <Pause size={13} /> Pause
            </>
          ) : (
            <>
              <Play size={13} /> Resume
            </>
          )}
        </button>
      </div>
    </div>
  );
}
