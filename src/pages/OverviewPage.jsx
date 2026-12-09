import {
  Activity,
  BatteryCharging,
  Cpu,
  Gauge,
  Receipt,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react';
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
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import {
  DEMO_DAILY_CONSUMPTION,
  DEMO_PREDICTION_SAMPLE,
  DEMO_STATIC_READINGS,
  DEMO_TARIFF_PER_KWH,
} from '../data/mockEnergyData';
import { formatCurrency } from '../utils/calculations';

export default function OverviewPage() {
  const { voltage, current, activePowerW, energyKwh } = DEMO_STATIC_READINGS;
  const estimatedBill = energyKwh * DEMO_TARIFF_PER_KWH;
  const avgDailyEnergyKwh =
    DEMO_DAILY_CONSUMPTION.reduce((sum, item) => sum + item.energyKwh, 0) /
    DEMO_DAILY_CONSUMPTION.length;
  const avgPowerW = Math.round((energyKwh * 1000) / 24);

  return (
    <>
      <PageHeader
        title="Energy Overview"
        subtitle="Monitor electrical readings, daily energy consumption, and estimated electricity bill."
      />

      {/* Top Section: Four Metric Cards */}
      <section className="grid-kpi-4" aria-label="Electrical and energy readings">
        <MetricCard
          label="Voltage"
          value={voltage}
          unit="V"
          icon={Zap}
          footerText="Standard AC supply"
        />
        <MetricCard
          label="Current"
          value={current.toFixed(1)}
          unit="A"
          icon={Activity}
          footerText="Active circuit draw"
        />
        <MetricCard
          label="Active Power"
          value={activePowerW.toLocaleString('en-IN')}
          unit="W"
          icon={Cpu}
          footerText="Instantaneous load"
        />
        <MetricCard
          label="Energy Consumed"
          value={energyKwh.toFixed(1)}
          unit="kWh"
          icon={BatteryCharging}
          footerText="Sample daily usage"
        />
      </section>

      {/* Middle Section: Daily Consumption Chart + Load Status (Lamp & Fan) */}
      <section className="grid-main-aside">
        <ChartCard
          title="Daily Energy Consumption"
          subtitle="Fixed sample electricity usage across the week (kWh)"
        >
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEMO_DAILY_CONSUMPTION}
                margin={{ top: 10, right: 16, left: 4, bottom: 18 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                  label={{
                    value: 'Day',
                    position: 'insideBottom',
                    offset: -10,
                    fill: '#6B7280',
                    fontSize: 12,
                  }}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  domain={[0, 6]}
                  label={{
                    value: 'Energy (kWh)',
                    angle: -90,
                    position: 'insideLeft',
                    offset: 6,
                    fill: '#6B7280',
                    fontSize: 12,
                  }}
                />
                <Tooltip
                  cursor={{ fill: '#F1F4F2' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E7E5',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                  }}
                  formatter={(value) => [`${Number(value).toFixed(1)} kWh`, 'Energy Consumed']}
                />
                <Bar
                  dataKey="energyKwh"
                  fill="#2A6B57"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={42}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <section className="card" aria-label="Average power consumption">
          <div className="card-header">
            <div>
              <h2 className="card-title">Average Power Consumption</h2>
              <p className="card-subtitle">Summary from sample daily usage</p>
            </div>
            <span className="metric-icon" aria-hidden="true">
              <Gauge size={16} strokeWidth={1.9} />
            </span>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <div className="metric-value-row">
              <span className="metric-value">{avgPowerW}</span>
              <span className="metric-unit">W</span>
            </div>
            <p className="card-subtitle" style={{ marginTop: '4px' }}>
              24-hour average load ({energyKwh.toFixed(1)} kWh &divide; 24 hrs)
            </p>
          </div>

          <div className="breakdown-list">
            <div className="breakdown-row">
              <span className="breakdown-label">Current Active Power</span>
              <span className="breakdown-value mono">
                {activePowerW.toLocaleString('en-IN')} W
              </span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">7-Day Average Usage</span>
              <span className="breakdown-value mono">{avgDailyEnergyKwh.toFixed(2)} kWh/day</span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Highest Sample Day</span>
              <span className="breakdown-value mono">5.3 kWh (Sat)</span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Lowest Sample Day</span>
              <span className="breakdown-value mono">3.9 kWh (Wed)</span>
            </div>
          </div>
        </section>
      </section>

      {/* Bottom Section: Three Compact Information Cards */}
      <section className="grid-kpi-3" aria-label="Prediction, anomaly detection, and bill estimation">
        <article className="info-card">
          <div className="info-card-header">
            <div className="info-card-title">
              <TrendingUp size={16} color="var(--accent-primary)" aria-hidden="true" />
              <span>Prediction</span>
            </div>
            <StatusBadge variant="info">Sample Prediction</StatusBadge>
          </div>
          <div>
            <div className="info-card-main">
              {DEMO_PREDICTION_SAMPLE.estimatedMonthlyKwh.toFixed(1)} kWh
            </div>
            <p className="info-card-sub" style={{ marginTop: '4px' }}>
              Estimated 30-day energy consumption ({DEMO_PREDICTION_SAMPLE.basisNote})
            </p>
          </div>
        </article>

        <article className="info-card">
          <div className="info-card-header">
            <div className="info-card-title">
              <ShieldCheck size={16} color="var(--accent-primary)" aria-hidden="true" />
              <span>Anomaly Detection</span>
            </div>
            <StatusBadge variant="warning">Illustrative Demo</StatusBadge>
          </div>
          <div>
            <div className="info-card-main" style={{ fontSize: '17px' }}>
              No unusual usage detected
            </div>
            <p className="info-card-sub" style={{ marginTop: '4px' }}>
              Sample usage falls within expected daily limits.
            </p>
          </div>
        </article>

        <article className="info-card">
          <div className="info-card-header">
            <div className="info-card-title">
              <Receipt size={16} color="var(--accent-primary)" aria-hidden="true" />
              <span>Bill Estimation</span>
            </div>
            <StatusBadge variant="nominal">Estimate</StatusBadge>
          </div>
          <div>
            <div className="info-card-main">{formatCurrency(estimatedBill)}</div>
            <p className="info-card-sub" style={{ marginTop: '4px' }}>
              {energyKwh.toFixed(1)} kWh &times; ₹{DEMO_TARIFF_PER_KWH} per unit ={' '}
              {formatCurrency(estimatedBill)}
            </p>
          </div>
        </article>
      </section>
    </>
  );
}
