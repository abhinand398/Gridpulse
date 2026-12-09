import {
  Activity,
  Cpu,
  Gauge,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Sliders,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ChartCard from '../components/ChartCard';
import EmptyState from '../components/EmptyState';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import SimulationBanner from '../components/SimulationBanner';
import StatusBadge from '../components/StatusBadge';
import { useEnergy } from '../context/useEnergy';
import { SIMULATION_PROFILES } from '../data/mockEnergyData';
import { formatNumber } from '../utils/calculations';

export default function LiveMonitoringPage() {
  const {
    settings,
    liveReading,
    liveHistory,
    recentReadings,
    cycleEnergyKwh,
    tickCount,
    updateSettings,
    toggleSimulation,
    triggerManualTick,
  } = useEnergy();

  const profile =
    SIMULATION_PROFILES[settings.simulationProfile] || SIMULATION_PROFILES.normal;

  return (
    <>
      <PageHeader
        title="Live Monitoring"
        subtitle="Real-time simulated electrical parameters updating periodically in the frontend."
        actions={
          <>
            <button type="button" className="btn btn-sm" onClick={triggerManualTick}>
              <RefreshCw size={14} /> Step Sample
            </button>
            <button
              type="button"
              className={`btn btn-sm ${settings.simulationActive ? '' : 'btn-primary'}`}
              onClick={toggleSimulation}
            >
              {settings.simulationActive ? (
                <>
                  <Pause size={14} /> Pause Stream
                </>
              ) : (
                <>
                  <Play size={14} /> Resume Stream
                </>
              )}
            </button>
          </>
        }
      />

      <SimulationBanner
        customNote={`Live telemetry stream is locally simulated (Tick #${tickCount}, refreshing every ${settings.refreshIntervalMs / 1000}s). No physical ESP32 or meter hardware is connected.`}
      />

      {/* Load Profile Switcher */}
      <section className="card" aria-label="Simulation load profile controls">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Sliders size={17} color="var(--accent-primary)" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>Active Simulation Load Profile</div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                {profile.description}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <label htmlFor="live-profile-select" className="form-label" style={{ margin: 0 }}>
              Profile:
            </label>
            <select
              id="live-profile-select"
              className="form-select"
              value={settings.simulationProfile}
              onChange={(e) => updateSettings({ simulationProfile: e.target.value })}
            >
              {Object.values(SIMULATION_PROFILES).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Detailed Electrical Parameters */}
      <section className="grid-kpi-4" aria-label="Primary live parameters">
        <MetricCard
          label="RMS Voltage (L-N)"
          value={formatNumber(liveReading.voltage, 1)}
          unit="V"
          icon={Zap}
          footerText="Nominal: 230.0 V"
          badgeText="Simulated"
          badgeVariant="neutral"
        />
        <MetricCard
          label="RMS Current"
          value={formatNumber(liveReading.current, 2)}
          unit="A"
          icon={Activity}
          footerText="Rated breaker: 20.0 A"
          badgeText="Simulated"
          badgeVariant="neutral"
        />
        <MetricCard
          label="Active Power (P)"
          value={formatNumber(liveReading.activePowerW, 1)}
          unit="W"
          icon={Cpu}
          footerText={`${formatNumber(liveReading.activePowerKw, 3)} kW`}
          badgeText={settings.simulationActive ? 'Live' : 'Paused'}
          badgeVariant={settings.simulationActive ? 'nominal' : 'warning'}
        />
        <MetricCard
          label="Power Factor (cos φ)"
          value={formatNumber(liveReading.powerFactor, 3)}
          icon={Gauge}
          footerText={`Phase angle: ${formatNumber(liveReading.phaseAngleDeg, 1)}°`}
          badgeText={liveReading.powerFactor < 0.85 ? 'Low PF' : 'Healthy'}
          badgeVariant={liveReading.powerFactor < 0.85 ? 'danger' : 'nominal'}
        />
      </section>

      <section className="grid-kpi-4" aria-label="Secondary electrical parameters">
        <MetricCard
          label="Apparent Power (S)"
          value={formatNumber(liveReading.apparentPowerVA, 1)}
          unit="VA"
          icon={Radio}
          footerText={`${formatNumber(liveReading.apparentPowerKva, 3)} kVA`}
        />
        <MetricCard
          label="Reactive Power (Q)"
          value={formatNumber(liveReading.reactivePowerVAR, 1)}
          unit="VAR"
          icon={Radio}
          footerText={`${formatNumber(liveReading.reactivePowerKvar, 3)} kVAR`}
        />
        <MetricCard
          label="Grid Frequency"
          value={formatNumber(liveReading.frequency, 2)}
          unit="Hz"
          icon={Activity}
          footerText="Nominal band: 49.9–50.1 Hz"
        />
        <MetricCard
          label="Cumulative Energy"
          value={formatNumber(cycleEnergyKwh, 3)}
          unit="kWh"
          icon={Zap}
          footerText={`Feeder Load: ${formatNumber(liveReading.loadPercent, 1)}%`}
        />
      </section>

      {/* Live Streaming Trend Charts */}
      <section className="grid-2">
        <ChartCard
          title="Live Power Trend (W)"
          subtitle="Active Power (W) vs Apparent Power (VA) over recent simulated ticks"
        >
          {liveHistory.length === 0 ? (
            <EmptyState title="Waiting for samples" description="Resume or step simulation to plot live power." />
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveHistory} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    minTickGap={24}
                    axisLine={{ stroke: '#E5E7EB' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E3E7E5',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    type="monotone"
                    dataKey="activePowerW"
                    name="Active Power (W)"
                    stroke="#2A6B57"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="apparentPowerVA"
                    name="Apparent Power (VA)"
                    stroke="#6B7280"
                    strokeWidth={1.75}
                    strokeDasharray="4 3"
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>

        <ChartCard
          title="Voltage & Current Stability"
          subtitle="Simulated RMS Voltage (V) and Current (A) window"
        >
          {liveHistory.length === 0 ? (
            <EmptyState title="Waiting for samples" description="Resume or step simulation to plot voltage and current." />
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={liveHistory} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                  <XAxis
                    dataKey="timeLabel"
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    minTickGap={24}
                    axisLine={{ stroke: '#E5E7EB' }}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    domain={[215, 240]}
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 20]}
                    tick={{ fill: '#6B7280', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E3E7E5',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="voltage"
                    name="Voltage (V)"
                    stroke="#2A6B57"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="current"
                    name="Current (A)"
                    stroke="#92580A"
                    strokeWidth={1.75}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </section>

      {/* Full Live Telemetry Buffer */}
      <section className="card" aria-label="Live telemetry buffer table">
        <div className="card-header">
          <div>
            <h2 className="card-title">Live Telemetry Stream Log</h2>
            <p className="card-subtitle">
              Most recent {Math.min(recentReadings.length, 12)} simulated samples
            </p>
          </div>
          <StatusBadge variant="neutral">Simulated Buffer</StatusBadge>
        </div>

        {recentReadings.length === 0 ? (
          <EmptyState
            title="Live stream log is empty"
            description="Click Step Sample or resume simulation to generate new simulated readings."
            action={
              <button type="button" className="btn btn-sm btn-primary" onClick={triggerManualTick}>
                Generate Sample
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th className="text-right">Voltage (V)</th>
                  <th className="text-right">Current (A)</th>
                  <th className="text-right">Active (W)</th>
                  <th className="text-right">Apparent (VA)</th>
                  <th className="text-right">Reactive (VAR)</th>
                  <th className="text-right">PF</th>
                  <th className="text-right">Freq (Hz)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentReadings.slice(0, 12).map((row) => (
                  <tr key={row.id}>
                    <td className="mono">{row.timeLabel}</td>
                    <td className="text-right mono">{formatNumber(row.voltage, 1)}</td>
                    <td className="text-right mono">{formatNumber(row.current, 2)}</td>
                    <td className="text-right mono">{formatNumber(row.activePowerW, 1)}</td>
                    <td className="text-right mono">{formatNumber(row.apparentPowerVA, 1)}</td>
                    <td className="text-right mono">{formatNumber(row.reactivePowerVAR, 1)}</td>
                    <td className="text-right mono">{formatNumber(row.powerFactor, 3)}</td>
                    <td className="text-right mono">{formatNumber(row.frequency, 2)}</td>
                    <td>
                      <StatusBadge variant={row.powerFactor < 0.85 ? 'warning' : 'nominal'}>
                        {row.powerFactor < 0.85 ? 'Low PF' : 'Simulated OK'}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
