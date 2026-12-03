import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leadAPI, userAPI } from '../services/api';
import { PROPERTY_TYPES, SOURCES, STATUSES, validate } from '../utils/leads';

export default function EditLead() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    userAPI.getDirectory()
      .then(({ data }) => setAgents(data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    leadAPI.getById(id)
      .then(({ data }) => {
        const l = data.data;
        // Format followUpDate for datetime-local input (YYYY-MM-DDTHH:MM)
        const followUpDate = l.followUpDate
          ? new Date(l.followUpDate).toISOString().slice(0, 16)
          : '';
        setFormData({
          name: l.name || '',
          phone: l.phone || '',
          email: l.email || '',
          budget: l.budget ?? '',
          location: l.location || '',
          propertyType: l.propertyType || 'Other',
          source: l.source || 'Other',
          status: l.status || 'New',
          assignedAgent: l.assignedAgent || '',
          followUpDate,
        });
      })
      .catch((err) => setApiError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return; }

    setSubmitting(true);
    setApiError('');
    try {
      const payload = { ...formData };
      if (payload.budget === '' || payload.budget === null) delete payload.budget;
      if (!payload.followUpDate) delete payload.followUpDate;
      await leadAPI.update(id, payload);
      navigate(`/leads/${id}`);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner" /><p>Loading…</p></div>;
  if (!formData) return <div className="alert alert-error">⚠ {apiError || 'Lead not found'}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <span style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => navigate('/leads')}>Leads</span>
            {' / Edit'}
          </div>
          <h2>Edit Lead</h2>
        </div>
      </div>

      {apiError && <div className="alert alert-error">⚠ {apiError}</div>}

      <div className="card">
        <div className="card-header"><h3>Edit Lead Information</h3></div>
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-group">
                <label>Full Name *</label>
                <input name="name" className={`form-control${errors.name ? ' error' : ''}`}
                  value={formData.name} onChange={handleChange} />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>
              <div className="form-group">
                <label>Phone Number *</label>
                <input name="phone" className={`form-control${errors.phone ? ' error' : ''}`}
                  value={formData.phone} onChange={handleChange} />
                {errors.phone && <span className="error-msg">{errors.phone}</span>}
              </div>
              <div className="form-group">
                <label>Email Address *</label>
                <input name="email" type="email" className={`form-control${errors.email ? ' error' : ''}`}
                  value={formData.email} onChange={handleChange} />
                {errors.email && <span className="error-msg">{errors.email}</span>}
              </div>
              <div className="form-group">
                <label>Budget (₹)</label>
                <input name="budget" type="number" min="0" className={`form-control${errors.budget ? ' error' : ''}`}
                  value={formData.budget} onChange={handleChange} />
                {errors.budget && <span className="error-msg">{errors.budget}</span>}
              </div>
              <div className="form-group">
                <label>Preferred Location</label>
                <input name="location" className="form-control"
                  value={formData.location} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Property Type</label>
                <select name="propertyType" className="form-control" value={formData.propertyType} onChange={handleChange}>
                  {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Lead Source</label>
                <select name="source" className="form-control" value={formData.source} onChange={handleChange}>
                  {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select name="status" className="form-control" value={formData.status} onChange={handleChange}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Assigned Agent</label>
                <select name="assignedAgent" className="form-control" value={formData.assignedAgent} onChange={handleChange}>
                  <option value="">— Unassigned —</option>
                  {agents.map((a) => (
                    <option key={a._id} value={a.name}>{a.name} ({a.role})</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Follow-up Date</label>
                <input name="followUpDate" type="datetime-local" className="form-control"
                  value={formData.followUpDate} onChange={handleChange} />
                <span className="field-hint">When to next contact this lead</span>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : '✓ Save Changes'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate(`/leads/${id}`)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
