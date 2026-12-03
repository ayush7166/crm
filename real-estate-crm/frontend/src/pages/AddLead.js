import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leadAPI, userAPI } from '../services/api';
import { PROPERTY_TYPES, SOURCES, STATUSES, validate } from '../utils/leads';

const INITIAL = {
  name: '', phone: '', email: '', budget: '', location: '',
  propertyType: 'Other', source: 'Other', status: 'New', assignedAgent: '', followUpDate: '',
};

export default function AddLead() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(INITIAL);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [dupWarning, setDupWarning] = useState(null); // { id, name }
  const [agents, setAgents] = useState([]);

  useEffect(() => {
    userAPI.getDirectory()
      .then(({ data }) => setAgents(data.data))
      .catch(() => {}); // non-critical
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handlePhoneBlur = async (e) => {
    const phone = e.target.value.trim();
    if (!phone || phone.replace(/\D/g, '').length < 10) return;
    try {
      const { data } = await leadAPI.getAll({ search: phone, limit: 1 });
      const match = data.leads?.find(
        (l) => l.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')
      );
      setDupWarning(match ? { id: match._id, name: match.name } : null);
    } catch { /* non-critical */ }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate(formData);
    if (Object.keys(validationErrors).length) { setErrors(validationErrors); return; }

    setSubmitting(true);
    setApiError('');
    try {
      const payload = { ...formData };
      if (!payload.budget) delete payload.budget;
      if (!payload.followUpDate) delete payload.followUpDate;
      const { data } = await leadAPI.create(payload);
      navigate(`/leads/${data.data._id}`);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <span style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => navigate('/leads')}>Leads</span>
            {' / Add New'}
          </div>
          <h2>Add New Lead</h2>
        </div>
      </div>

      {apiError && <div className="alert alert-error">⚠ {apiError}</div>}

      {dupWarning && (
        <div className="alert alert-warning">
          ⚠ A lead with this phone already exists: <strong>{dupWarning.name}</strong>.{' '}
          <span style={{ cursor: 'pointer', textDecoration: 'underline' }}
            onClick={() => navigate(`/leads/${dupWarning.id}`)}>
            View existing lead →
          </span>
        </div>
      )}

      <div className="card">
        <div className="card-header"><h3>Lead Information</h3></div>
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              {/* Name */}
              <div className="form-group">
                <label>Full Name *</label>
                <input name="name" className={`form-control${errors.name ? ' error' : ''}`}
                  placeholder="e.g. Priya Sharma" value={formData.name} onChange={handleChange} />
                {errors.name && <span className="error-msg">{errors.name}</span>}
              </div>

              <div className="form-group">
                <label>Phone Number *</label>
                <input name="phone" className={`form-control${errors.phone ? ' error' : ''}`}
                  placeholder="e.g. +91 98765 43210" value={formData.phone}
                  onChange={handleChange} onBlur={handlePhoneBlur} />
                {errors.phone && <span className="error-msg">{errors.phone}</span>}
              </div>

              {/* Email */}
              <div className="form-group">
                <label>Email Address *</label>
                <input name="email" type="email" className={`form-control${errors.email ? ' error' : ''}`}
                  placeholder="e.g. priya@example.com" value={formData.email} onChange={handleChange} />
                {errors.email && <span className="error-msg">{errors.email}</span>}
              </div>

              {/* Budget */}
              <div className="form-group">
                <label>Budget (₹)</label>
                <input name="budget" type="number" min="0" className={`form-control${errors.budget ? ' error' : ''}`}
                  placeholder="e.g. 5000000" value={formData.budget} onChange={handleChange} />
                {errors.budget && <span className="error-msg">{errors.budget}</span>}
              </div>

              {/* Location */}
              <div className="form-group">
                <label>Preferred Location</label>
                <input name="location" className="form-control"
                  placeholder="e.g. Koramangala, Bangalore" value={formData.location} onChange={handleChange} />
              </div>

              {/* Property Type */}
              <div className="form-group">
                <label>Property Type</label>
                <select name="propertyType" className="form-control" value={formData.propertyType} onChange={handleChange}>
                  {PROPERTY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              {/* Source */}
              <div className="form-group">
                <label>Lead Source</label>
                <select name="source" className="form-control" value={formData.source} onChange={handleChange}>
                  {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Status */}
              <div className="form-group">
                <label>Status</label>
                <select name="status" className="form-control" value={formData.status} onChange={handleChange}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Assigned Agent */}
              <div className="form-group">
                <label>Assigned Agent</label>
                <select name="assignedAgent" className="form-control" value={formData.assignedAgent} onChange={handleChange}>
                  <option value="">— Unassigned —</option>
                  {agents.map((a) => (
                    <option key={a._id} value={a.name}>{a.name} ({a.role})</option>
                  ))}
                </select>
              </div>

              {/* Follow-up Date */}
              <div className="form-group">
                <label>Follow-up Date</label>
                <input name="followUpDate" type="datetime-local" className="form-control"
                  value={formData.followUpDate} onChange={handleChange} />
                <span className="field-hint">When to next contact this lead</span>
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving…' : '✓ Save Lead'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => navigate('/leads')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
