import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadAPI } from '../services/api';
import StatusBadge from '../components/common/StatusBadge';
import Pagination from '../components/common/Pagination';
import { SOURCES, STATUSES, formatBudget } from '../utils/leads';

const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Newest First' },
  { value: 'createdAt:asc',  label: 'Oldest First' },
  { value: 'budget:desc',   label: 'Budget: High–Low' },
  { value: 'budget:asc',    label: 'Budget: Low–High' },
  { value: 'name:asc',      label: 'Name: A–Z' },
  { value: 'followUpDate:asc', label: 'Follow-up: Soonest' },
];

function FollowUpCell({ date }) {
  if (!date) return <span className="text-muted">—</span>;
  const d = new Date(date);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const tomorrow = new Date(today.getTime() + 86400000);
  if (d < today)     return <span className="followup-overdue">🔴 {d.toLocaleDateString('en-IN')}</span>;
  if (d < tomorrow)  return <span className="followup-today">🟡 Today</span>;
  return <span className="followup-future">{d.toLocaleDateString('en-IN')}</span>;
}

export default function Leads() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    search: '',
    source: '',
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 10,
  });

  const fetchLeads = useCallback(async (f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...f };
      Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
      const { data } = await leadAPI.getAll(params);
      setLeads(data.leads);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchLeads(); }, []); // eslint-disable-line

  const handleFilter = (key, value) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);
    fetchLeads(updated);
  };

  const handleSort = (e) => {
    const [sortBy, sortOrder] = e.target.value.split(':');
    const updated = { ...filters, sortBy, sortOrder, page: 1 };
    setFilters(updated);
    fetchLeads(updated);
  };

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'blur') {
      const updated = { ...filters, search: e.target.value, page: 1 };
      setFilters(updated);
      fetchLeads(updated);
    }
  };

  const handleSearchChange = (e) => {
    setFilters((f) => ({ ...f, search: e.target.value }));
    if (e.target.value === '') {
      const updated = { ...filters, search: '', page: 1 };
      setFilters(updated);
      fetchLeads(updated);
    }
  };

  const handlePageChange = (page) => {
    const updated = { ...filters, page };
    setFilters(updated);
    fetchLeads(updated);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this lead? This cannot be undone.')) return;
    try {
      await leadAPI.delete(id);
      fetchLeads();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExport = async () => {
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      if (filters.source) params.source = filters.source;
      if (filters.status) params.status = filters.status;
      const response = await leadAPI.export(params);
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Export failed: ' + err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">Home / Leads</div>
          <h2>All Leads {!loading && <span className="text-muted">({pagination.total})</span>}</h2>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={handleExport} title="Export current filters as CSV">
            ⬇ Export CSV
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/leads/new')}>
            + Add Lead
          </button>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="filters-bar">
            {/* Search */}
            <div className="search-input-wrapper">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="form-control search-input"
                placeholder="Search name, phone, email…"
                value={filters.search}
                onChange={handleSearchChange}
                onKeyDown={handleSearch}
                onBlur={handleSearch}
              />
            </div>

            {/* Source filter */}
            <select
              className="filter-select"
              value={filters.source}
              onChange={(e) => handleFilter('source', e.target.value)}
            >
              <option value="">All Sources</option>
              {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Status filter */}
            <select
              className="filter-select"
              value={filters.status}
              onChange={(e) => handleFilter('status', e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Sort */}
            <select
              className="filter-select"
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={handleSort}
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="loading-container"><div className="spinner" /><p>Loading leads…</p></div>
        ) : error ? (
          <div style={{ padding: '16px' }}><div className="alert alert-error">⚠ {error}</div></div>
        ) : leads.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No leads found. Try adjusting filters or add a new lead.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Contact</th>
                  <th>Budget</th>
                  <th>Location</th>
                  <th>Property</th>
                  <th>Source</th>
                  <th>Status</th>
                  <th>Follow-up</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id}>
                    <td>
                      <div className="fw-600">{lead.name}</div>
                      {lead.assignedAgent && (
                        <div className="text-muted">{lead.assignedAgent}</div>
                      )}
                    </td>
                    <td>
                      <div>{lead.phone}</div>
                      <div className="text-muted">{lead.email}</div>
                    </td>
                    <td>{formatBudget(lead.budget)}</td>
                    <td>{lead.location || '—'}</td>
                    <td>{lead.propertyType || '—'}</td>
                    <td><StatusBadge value={lead.source} /></td>
                    <td><StatusBadge value={lead.status} /></td>
                    <td><FollowUpCell date={lead.followUpDate} /></td>
                    <td className="text-muted" style={{whiteSpace:'nowrap'}}>{new Date(lead.createdAt).toLocaleDateString('en-IN')}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-secondary btn-sm btn-icon" title="View" onClick={() => navigate(`/leads/${lead._id}`)}>👁</button>
                        <button className="btn btn-secondary btn-sm btn-icon" title="Edit" onClick={() => navigate(`/leads/${lead._id}/edit`)}>✏️</button>
                        <button className="btn btn-danger btn-sm btn-icon" title="Delete" onClick={() => handleDelete(lead._id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && leads.length > 0 && (
          <Pagination pagination={pagination} onPageChange={handlePageChange} />
        )}
      </div>
    </div>
  );
}
