import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { dashboardAPI } from '../services/api';

// ─── Colour palettes ─────────────────────────────────────────────────────────
const STATUS_COLORS = {
  New: '#3182ce',
  Contacted: '#dd6b20',
  'Site Visit': '#805ad5',
  Closed: '#38a169',
};
const CHART_COLORS = ['#3182ce', '#dd6b20', '#805ad5', '#38a169', '#d69e2e', '#e53e3e', '#319795'];

// ─── Stat card configuration ─────────────────────────────────────────────────
// To add a new stat: add one entry here + return the field from the backend API.
//   key      → field name in the API response
//   format   → 'number' | 'percent' | 'currency'
//   color    → 'blue' | 'green' | 'orange' | 'purple' | 'teal' | 'red'
//   hint     → optional small subtitle (shown below the label)
const STAT_CARDS = [
  { key: 'total',            label: 'Total Leads',       icon: '👥', color: 'blue',   format: 'number'   },
  { key: 'newCount',         label: 'New',               icon: '✨', color: 'blue',   format: 'number'   },
  { key: 'contactedCount',   label: 'Contacted',         icon: '📞', color: 'orange', format: 'number'   },
  { key: 'siteVisitCount',   label: 'Site Visits',       icon: '🏠', color: 'purple', format: 'number'   },
  { key: 'closedCount',      label: 'Closed / Won',      icon: '✅', color: 'green',  format: 'number'   },
  { key: 'overdueFollowUps', label: 'Overdue Follow-ups',icon: '🔴', color: 'red',    format: 'number',   hint: 'Past due, not yet closed' },
  { key: 'todayFollowUps',   label: "Today's Follow-ups",icon: '🟡', color: 'orange', format: 'number',   hint: 'Scheduled for today' },
  { key: 'staleLeads',       label: 'Stale Leads',       icon: '⏰', color: 'red',    format: 'number',   hint: 'No activity in 7+ days' },
  { key: 'conversionRate',   label: 'Conversion Rate',   icon: '📈', color: 'green',  format: 'percent'  },
  { key: 'contactRate',      label: 'Engagement Rate',   icon: '🎯', color: 'orange', format: 'percent',  hint: 'Contacted + Visited + Won' },
  { key: 'avgBudget',        label: 'Avg. Budget',        icon: '💰', color: 'teal',   format: 'currency' },
  { key: 'totalPipeline',    label: 'Open Pipeline',     icon: '💼', color: 'teal',   format: 'currency', hint: 'Budget of non-closed leads' },
];

// ─── Value formatter ─────────────────────────────────────────────────────────
function formatValue(value, format) {
  if (value == null) return '—';
  switch (format) {
    case 'percent':  return `${value}%`;
    case 'currency': {
      if (value === 0)           return '₹0';
      if (value >= 10_000_000)   return `₹${(value / 10_000_000).toFixed(1)}Cr`;
      if (value >= 100_000)      return `₹${(value / 100_000).toFixed(1)}L`;
      if (value >= 1_000)        return `₹${(value / 1_000).toFixed(1)}K`;
      return `₹${value}`;
    }
    default: return value;
  }
}

// ─── Custom pie label — shows % only for large-enough slices ─────────────────
const PIE_RADIAN = Math.PI / 180;
function PieLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }) {
  if (percent < 0.07) return null; // skip labels on tiny slices
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + radius * Math.cos(-midAngle * PIE_RADIAN);
  const y = cy + radius * Math.sin(-midAngle * PIE_RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
      style={{ fontSize: 11, fontWeight: 600 }}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export default function Dashboard() {
  const [stats, setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardAPI.getStats()
      .then(({ data }) => setStats(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="loading-container"><div className="spinner" /><p>Loading dashboard…</p></div>
  );
  if (error) return (
    <div className="alert alert-error">⚠ {error}</div>
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">Home</div>
          <h2>Dashboard</h2>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/leads/new')}>
          + Add New Lead
        </button>
      </div>

      {/* ── Stat Cards — add/remove/reorder via STAT_CARDS array above ── */}
      <div className="stats-grid">
        {STAT_CARDS.map(({ key, label, icon, color, format, hint }) => (
          <div key={key} className="stat-card">
            <div className={`stat-icon ${color}`}>{icon}</div>
            <div className="stat-info">
              <div className="stat-value">{formatValue(stats?.[key], format)}</div>
              <div className="stat-label">{label}</div>
              {hint && <div className="stat-hint">{hint}</div>}
            </div>
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div className="charts-grid">

        {/* Status Distribution — vertical bar */}
        <div className="card">
          <div className="card-header"><h3>Lead Status Distribution</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={stats?.statusDistribution || []}
                margin={{ top: 4, right: 8, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#edf2f7" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f7fafc' }} />
                <Bar dataKey="value" name="Leads" radius={[4, 4, 0, 0]} maxBarSize={56}>
                  {(stats?.statusDistribution || []).map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#718096'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leads by Source — donut with legend, no overlapping inline labels */}
        <div className="card">
          <div className="card-header"><h3>Leads by Source</h3></div>
          <div className="card-body">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={stats?.sourceDistribution || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="44%"
                  innerRadius={45}
                  outerRadius={78}
                  labelLine={false}
                  label={<PieLabel />}
                >
                  {(stats?.sourceDistribution || []).map((entry, i) => (
                    <Cell key={entry.name} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: 12, paddingTop: 4 }}
                  formatter={(value) => <span style={{ color: '#4a5568' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Type Interest — horizontal bar */}
        {(stats?.propertyTypeDistribution?.length > 0) && (
          <div className="card">
            <div className="card-header"><h3>Property Type Interest</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={stats.propertyTypeDistribution}
                  layout="vertical"
                  margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2f7" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false}
                    axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }}
                    width={72} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#f7fafc' }} />
                  <Bar dataKey="value" name="Leads" radius={[0, 4, 4, 0]}
                    maxBarSize={18} fill="#805ad5" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Leads Over Time — full width */}
        {(stats?.leadsOverTime?.length > 0) && (
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card-header"><h3>Leads Over Time</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={stats.leadsOverTime}
                  margin={{ top: 4, right: 16, left: -10, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf2f7" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false}
                    axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="count" name="Leads"
                    stroke="#3182ce" strokeWidth={2}
                    dot={{ r: 4, fill: '#3182ce' }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

