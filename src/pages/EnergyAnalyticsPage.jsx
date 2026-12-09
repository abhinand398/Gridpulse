import { useMemo, useState } from 'react';
import { BarChart3, Clock, Flame, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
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
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import SimulationBanner from '../components/SimulationBanner';
import StatusBadge from '../components/StatusBadge';
import { useEnergy } from '../context/useEnergy';
import {
  HOURLY_CONSUMPTION_DATA,
  MONTHLY_COMPARISON_DATA,
  WEEKLY_TREND_DATA,
} from '../data/mockEnergyData';
import { formatNumber } from '../utils/calculations';

export default function EnergyAnalyticsPage() {
  const { dailyHistory, cycleEnergyKwh } = useEnergy();
  const [hourlyFilter, setHourlyFilter] = useState('all');

  const stats = useMemo(() => {
    const total = dailyHistory.reduce((acc, d) => acc + d.energyKwh, 0);
    const avgDaily = total / Math.max(1, dailyHistory.length);
    const maxDay = dailyHistory.reduce(
      (best, d) => (d.energyKwh > best.energyKwh ? d : best),
      dailyHistory[0]
    );
    const minDay = dailyHistory.reduce(
      (best, d) => (d.energyKwh < best.energyKwh ? d : best),
      dailyHistory[0]
    );
    const peakDemandDay = dailyHistory.reduce(
      (best, d) => (d.peakKw > best.peakKw ? d : best),
      dailyHistory[0]
    );
    const avgPf =
      dailyHistory.reduce((acc, d) => acc + d.avgPf, 0) / Math.max(1, dailyHistory.length);
    const peakHourly = HOURLY_CONSUMPTION_DATA.reduce(
      (best, h) => (h.kwh > best.kwh ? h : best),
      HOURLY_CONSUMPTION_DATA[0]
    );
    const loadFactorPct = (avgDaily / 24 / Math.max(0.1, peakDemandDay.peakKw)) * 100;

    return {
      avgDaily,
      maxDay,
      minDay,
      peakDemandDay,
      avgPf,
      peakHourly,
      loadFactorPct,
    };
  }, [dailyHistory]);

  const filteredHourly = useMemo(() => {
    if (hourlyFilter === 'all') return HOURLY_CONSUMPTION_DATA;
    return HOURLY_CONSUMPTION_DATA.filter(
      (h) => h.period.toLowerCase() === hourlyFilter
    );
  }, [hourlyFilter]);

  return (
    <>
      <PageHeader
        title="Energy Analytics"
        subtitle="Daily load curves, weekly consumption trends, monthly comparisons, and peak demand statistics."
      />

      <SimulationBanner customNote="Historical daily, weekly, and monthly comparisons use representative mock datasets combined with your active simulated cycle." />

      {/* Consumption Statistics */}
      <section className="grid-kpi-4" aria-label="Consumption statistics">
        <MetricCard
          label="Daily Average"
          value={formatNumber(stats.avgDaily, 2)}
          unit="kWh/day"
          icon={BarChart3}
          footerText={`Across ${dailyHistory.length} elapsed days`}
          badgeText="Cycle Avg"
          badgeVariant="neutral"
        />
        <MetricCard
          label="Peak Recorded Demand"
          value={formatNumber(stats.peakDemandDay.peakKw, 2)}
          unit="kW"
          icon={Flame}
          footerText={`Recorded on ${stats.peakDemandDay.dayLabel}`}
          badgeText="Peak Load"
          badgeVariant="warning"
        />
        <MetricCard
          label="Peak Hour Window"
          value={stats.peakHourly.hour}
          icon={Clock}
          footerText={`${formatNumber(stats.peakHourly.kwh, 2)} kWh hourly peak`}
          badgeText="Evening Peak"
          badgeVariant="neutral"
        />
        <MetricCard
          label="Cycle Load Factor"
          value={formatNumber(stats.loadFactorPct, 1)}
          unit="%"
          icon={TrendingUp}
          footerText={`Avg Power Factor: ${formatNumber(stats.avgPf, 3)}`}
          badgeText="Efficiency"
          badgeVariant="nominal"
        />
      </section>

      {/* Hourly Daily Consumption + Weekly Trend */}
      <section className="grid-2">
        <ChartCard
          title="Daily Hourly Load Profile"
          subtitle="24-hour energy consumption (kWh) segmented by tariff period"
          rightSlot={
            <div className="tabs" role="tablist" aria-label="Hourly period filter">
              {['all', 'peak', 'shoulder', 'off-peak'].map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`tab-btn ${hourlyFilter === key ? 'active' : ''}`}
                  onClick={() => setHourlyFilter(key)}
                >
                  {key === 'all' ? 'All' : key === 'off-peak' ? 'Off-Peak' : key[0].toUpperCase() + key.slice(1)}
                </button>
              ))}
            </div>
          }
        >
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredHourly} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="hour"
                  tick={{ fill: '#6B7280', fontSize: 11 }}
                  minTickGap={16}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit=" kWh"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E7E5',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                  }}
                  formatter={(value) => [`${formatNumber(value, 2)} kWh`, 'Hourly Usage']}
                />
                <Area
                  type="monotone"
                  dataKey="kwh"
                  stroke="#2A6B57"
                  strokeWidth={2}
                  fill="#EDF4F1"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Weekly Consumption Trends"
          subtitle="Total weekly kWh and daily average over the past 6 weeks"
        >
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={WEEKLY_TREND_DATA} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="week"
                  tick={{ fill: '#6B7280', fontSize: 11 }}
                  tickFormatter={(v) => v.split(' ')[0] + ' ' + v.split(' ')[1]}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fill: '#6B7280', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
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
                  dataKey="energyKwh"
                  name="Weekly Total (kWh)"
                  stroke="#2A6B57"
                  strokeWidth={2.2}
                  dot={{ r: 3, fill: '#2A6B57' }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="avgDailyKwh"
                  name="Daily Avg (kWh)"
                  stroke="#6B7280"
                  strokeWidth={1.8}
                  strokeDasharray="4 3"
                  dot={{ r: 3, fill: '#6B7280' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </section>

      {/* Monthly Comparisons + Statistical Breakdown */}
      <section className="grid-main-aside">
        <ChartCard
          title="Monthly Comparison (Current vs Previous Year)"
          subtitle="Monthly kWh totals; Dec* includes linear run-rate projection for remaining days"
        >
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={MONTHLY_COMPARISON_DATA}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={{ stroke: '#E5E7EB' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit=" kWh"
                />
                <Tooltip
                  cursor={{ fill: '#F1F4F2' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E3E7E5',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="currentYearKwh"
                  name="Current Year (kWh)"
                  fill="#2A6B57"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="previousYearKwh"
                  name="Previous Year (kWh)"
                  fill="#CBD5D0"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <section className="card" aria-label="Cycle summary statistics">
          <div className="card-header">
            <div>
              <h2 className="card-title">Consumption Statistics</h2>
              <p className="card-subtitle">Summary across simulated billing cycle</p>
            </div>
            <StatusBadge variant="neutral">Mock Dataset</StatusBadge>
          </div>

          <div className="breakdown-list">
            <div className="breakdown-row">
              <span className="breakdown-label">Cycle Total Energy</span>
              <span className="breakdown-value mono">{formatNumber(cycleEnergyKwh, 2)} kWh</span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Highest Consumption Day</span>
              <span className="breakdown-value mono">
                {stats.maxDay.dayLabel} ({formatNumber(stats.maxDay.energyKwh, 2)} kWh)
              </span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Lowest Consumption Day</span>
              <span className="breakdown-value mono">
                {stats.minDay.dayLabel} ({formatNumber(stats.minDay.energyKwh, 2)} kWh)
              </span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Peak Demand Observed</span>
              <span className="breakdown-value mono">
                {formatNumber(stats.peakDemandDay.peakKw, 2)} kW
              </span>
            </div>
            <div className="breakdown-row">
              <span className="breakdown-label">Cycle Average Power Factor</span>
              <span className="breakdown-value mono">{formatNumber(stats.avgPf, 3)}</span>
            </div>
            <div className="breakdown-row">
              <div>
                <div className="breakdown-label">Est. Grid CO₂ Equivalent</div>
                <div className="breakdown-formula">Using standard 0.82 kg CO₂/kWh factor</div>
              </div>
              <span className="breakdown-value mono">
                {formatNumber(cycleEnergyKwh * 0.82, 1)} kg
              </span>
            </div>
          </div>
        </section>
      </section>
    </>
  );
}
