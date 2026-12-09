import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import MetricCard from '../components/MetricCard';
import PageHeader from '../components/PageHeader';
import SimulationBanner from '../components/SimulationBanner';
import StatusBadge from '../components/StatusBadge';
import { useEnergy } from '../context/useEnergy';
import { MONTHLY_COMPARISON_DATA, WEEKLY_TREND_DATA } from '../data/mockEnergyData';
import {
  calculateEstimatedBill,
  exportToCsv,
  formatCurrency,
  formatNumber,
} from '../utils/calculations';

export default function ReportsPage() {
  const { settings, dailyHistory, recentReadings, cycleEnergyKwh, billingSummary } = useEnergy();
  const [activeTab, setActiveTab] = useState('daily');
  const [searchQuery, setSearchQuery] = useState('');
  const [exportStatus, setExportStatus] = useState('');

  // Enrich daily, weekly, and monthly summaries with current tariff cost
  const dailyRows = useMemo(
    () =>
      dailyHistory.map((d) => {
        const energyCost = d.energyKwh * settings.tariff.ratePerKwh;
        return {
          ...d,
          estimatedCost: energyCost,
        };
      }),
    [dailyHistory, settings.tariff.ratePerKwh]
  );

  const weeklyRows = useMemo(
    () =>
      WEEKLY_TREND_DATA.map((w) => ({
        ...w,
        estimatedCost: w.energyKwh * settings.tariff.ratePerKwh,
      })),
    [settings.tariff.ratePerKwh]
  );

  const monthlyRows = useMemo(
    () =>
      MONTHLY_COMPARISON_DATA.map((m) => {
        const bill = calculateEstimatedBill(m.currentYearKwh, settings.tariff);
        const variancePct =
          ((m.currentYearKwh - m.previousYearKwh) / Math.max(1, m.previousYearKwh)) * 100;
        return {
          ...m,
          estimatedBill: bill.totalBill,
          variancePct,
        };
      }),
    [settings.tariff]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (activeTab === 'daily') {
      return q
        ? dailyRows.filter(
            (r) =>
              r.date.toLowerCase().includes(q) ||
              r.dayLabel.toLowerCase().includes(q)
          )
        : dailyRows;
    }
    if (activeTab === 'weekly') {
      return q
        ? weeklyRows.filter((r) => r.week.toLowerCase().includes(q))
        : weeklyRows;
    }
    return q
      ? monthlyRows.filter((r) => r.month.toLowerCase().includes(q))
      : monthlyRows;
  }, [activeTab, searchQuery, dailyRows, weeklyRows, monthlyRows]);

  const handleExportActiveCsv = () => {
    if (activeTab === 'daily') {
      exportToCsv(
        'gridpulse-daily-summary.csv',
        ['Date', 'Day', 'Energy (kWh)', 'Peak Demand (kW)', 'Avg Power Factor', 'Peak Share (%)', 'Energy Cost (INR)', 'Source'],
        filteredRows.map((r) => [
          r.date,
          r.dayLabel,
          formatNumber(r.energyKwh, 2),
          formatNumber(r.peakKw, 2),
          formatNumber(r.avgPf, 3),
          `${r.peakSharePct}%`,
          formatNumber(r.estimatedCost, 2),
          'Simulated',
        ])
      );
      setExportStatus(`Exported ${filteredRows.length} daily records to gridpulse-daily-summary.csv`);
      return;
    }

    if (activeTab === 'weekly') {
      exportToCsv(
        'gridpulse-weekly-summary.csv',
        ['Week', 'Total Energy (kWh)', 'Daily Average (kWh)', 'Peak Demand (kW)', 'Avg Power Factor', 'Energy Cost (INR)', 'Source'],
        filteredRows.map((r) => [
          r.week,
          formatNumber(r.energyKwh, 2),
          formatNumber(r.avgDailyKwh, 2),
          formatNumber(r.peakKw, 2),
          formatNumber(r.avgPf, 3),
          formatNumber(r.estimatedCost, 2),
          'Mock / Simulated',
        ])
      );
      setExportStatus(`Exported ${filteredRows.length} weekly records to gridpulse-weekly-summary.csv`);
      return;
    }

    exportToCsv(
      'gridpulse-monthly-summary.csv',
      ['Month', 'Current Year (kWh)', 'Previous Year (kWh)', 'YoY Change (%)', 'Avg Power Factor', 'Estimated Bill incl. Fixed & Duty (INR)', 'Type'],
      filteredRows.map((r) => [
        r.month,
        r.currentYearKwh,
        r.previousYearKwh,
        `${formatNumber(r.variancePct, 1)}%`,
        formatNumber(r.avgPf, 2),
        formatNumber(r.estimatedBill, 2),
        r.isProjected ? 'Projected' : 'Mock Historical',
      ])
    );
    setExportStatus(`Exported ${filteredRows.length} monthly records to gridpulse-monthly-summary.csv`);
  };

  const handleExportTelemetryCsv = () => {
    exportToCsv(
      'gridpulse-live-telemetry.csv',
      ['Timestamp', 'Voltage (V)', 'Current (A)', 'Active Power (W)', 'Apparent Power (VA)', 'Power Factor', 'Frequency (Hz)', 'Cycle Total (kWh)', 'Source'],
      recentReadings.map((r) => [
        r.timestamp,
        r.voltage,
        r.current,
        r.activePowerW,
        r.apparentPowerVA,
        r.powerFactor,
        r.frequency,
        r.cumulativeKwh,
        'Simulated',
      ])
    );
    setExportStatus(`Exported ${recentReadings.length} telemetry samples to gridpulse-live-telemetry.csv`);
  };

  return (
    <>
      <PageHeader
        title="Reports & CSV Export"
        subtitle="Daily, weekly, and monthly consumption summaries with client-side CSV export."
        actions={
          <>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleExportTelemetryCsv}
              disabled={recentReadings.length === 0}
            >
              <Download size={14} /> Export Telemetry Log
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary"
              onClick={handleExportActiveCsv}
              disabled={filteredRows.length === 0}
            >
              <Download size={14} /> Export {activeTab[0].toUpperCase() + activeTab.slice(1)} CSV
            </button>
          </>
        }
      />

      <SimulationBanner customNote="Reports reflect local mock datasets and active simulated cycle data using your configured tariff." />

      {exportStatus && (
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
          {exportStatus}
        </div>
      )}

      {/* Billing Summary Strip */}
      <section className="grid-kpi-4" aria-label="Billing report summary">
        <MetricCard
          label="Active Cycle Consumption"
          value={formatNumber(cycleEnergyKwh, 2)}
          unit="kWh"
          footerText={`${billingSummary.elapsedDays} elapsed days`}
        />
        <MetricCard
          label="Applied Energy Rate"
          value={formatCurrency(settings.tariff.ratePerKwh)}
          unit="/ kWh"
          footerText={`Fixed: ₹${settings.tariff.fixedCharge} | Duty: ${settings.tariff.taxPercent}%`}
        />
        <MetricCard
          label="Estimated Bill (Cycle)"
          value={formatCurrency(billingSummary.currentBill.totalBill)}
          footerText="Calculated from cycle-to-date kWh"
          badgeText="Estimated"
          badgeVariant="neutral"
        />
        <MetricCard
          label="Projected End-of-Cycle Bill"
          value={formatCurrency(billingSummary.predictedBill.totalBill)}
          footerText={`Based on ${formatNumber(billingSummary.predictedMonthlyKwh, 1)} kWh run-rate`}
          badgeText="Projected"
          badgeVariant="warning"
        />
      </section>

      {/* Report Table Card */}
      <section className="card" aria-label="Summary report tables">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '16px',
          }}
        >
          <div className="tabs" role="tablist" aria-label="Report granularity">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'daily'}
              className={`tab-btn ${activeTab === 'daily' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('daily');
                setSearchQuery('');
              }}
            >
              Daily Summary
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'weekly'}
              className={`tab-btn ${activeTab === 'weekly' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('weekly');
                setSearchQuery('');
              }}
            >
              Weekly Summary
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'monthly'}
              className={`tab-btn ${activeTab === 'monthly' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('monthly');
                setSearchQuery('');
              }}
            >
              Monthly Summary
            </button>
          </div>

          <div style={{ position: 'relative', minWidth: '220px' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '10px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
              aria-hidden="true"
            />
            <input
              type="search"
              className="form-input"
              style={{ paddingLeft: '32px', width: '100%' }}
              placeholder={`Filter ${activeTab} records...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter summary rows"
            />
          </div>
        </div>

        {filteredRows.length === 0 ? (
          <EmptyState
            title="No matching summary records"
            description={`No ${activeTab} rows matched "${searchQuery}".`}
            action={
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => setSearchQuery('')}
              >
                Clear Filter
              </button>
            }
          />
        ) : (
          <div className="table-wrap">
            {activeTab === 'daily' && (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Day</th>
                    <th className="text-right">Energy (kWh)</th>
                    <th className="text-right">Peak Demand (kW)</th>
                    <th className="text-right">Avg Power Factor</th>
                    <th className="text-right">Peak Window Share</th>
                    <th className="text-right">Est. Energy Cost</th>
                    <th>Classification</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.date}>
                      <td className="mono">{row.date}</td>
                      <td>{row.dayLabel}</td>
                      <td className="text-right mono">{formatNumber(row.energyKwh, 2)}</td>
                      <td className="text-right mono">{formatNumber(row.peakKw, 2)}</td>
                      <td className="text-right mono">{formatNumber(row.avgPf, 3)}</td>
                      <td className="text-right mono">{row.peakSharePct}%</td>
                      <td className="text-right mono">{formatCurrency(row.estimatedCost)}</td>
                      <td>
                        <StatusBadge variant="neutral">Simulated</StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'weekly' && (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Week Period</th>
                    <th className="text-right">Total Energy (kWh)</th>
                    <th className="text-right">Daily Average (kWh)</th>
                    <th className="text-right">Peak Demand (kW)</th>
                    <th className="text-right">Avg Power Factor</th>
                    <th className="text-right">Est. Energy Cost</th>
                    <th>Classification</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.week}>
                      <td>{row.week}</td>
                      <td className="text-right mono">{formatNumber(row.energyKwh, 2)}</td>
                      <td className="text-right mono">{formatNumber(row.avgDailyKwh, 2)}</td>
                      <td className="text-right mono">{formatNumber(row.peakKw, 2)}</td>
                      <td className="text-right mono">{formatNumber(row.avgPf, 3)}</td>
                      <td className="text-right mono">{formatCurrency(row.estimatedCost)}</td>
                      <td>
                        <StatusBadge variant="neutral">Mock Summary</StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {activeTab === 'monthly' && (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th className="text-right">Current Year (kWh)</th>
                    <th className="text-right">Previous Year (kWh)</th>
                    <th className="text-right">YoY Variance</th>
                    <th className="text-right">Avg Power Factor</th>
                    <th className="text-right">Est. Monthly Bill (incl. Fixed &amp; Duty)</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row) => (
                    <tr key={row.month}>
                      <td>{row.month}</td>
                      <td className="text-right mono">{formatNumber(row.currentYearKwh, 0)}</td>
                      <td className="text-right mono">{formatNumber(row.previousYearKwh, 0)}</td>
                      <td className="text-right mono">
                        {row.variancePct >= 0 ? '+' : ''}
                        {formatNumber(row.variancePct, 1)}%
                      </td>
                      <td className="text-right mono">{formatNumber(row.avgPf, 2)}</td>
                      <td className="text-right mono">{formatCurrency(row.estimatedBill)}</td>
                      <td>
                        <StatusBadge variant={row.isProjected ? 'warning' : 'neutral'}>
                          {row.isProjected ? 'Projected' : 'Mock Historical'}
                        </StatusBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </>
  );
}
