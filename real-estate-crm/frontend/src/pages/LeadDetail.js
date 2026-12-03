import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { leadAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import { STATUSES, formatBudget } from '../utils/leads';
const formatDate   = (d)   => d ? new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '—';

const ACTIVITY_ICONS = {
  created:        '🌟',
  status_changed: '🔄',
  note_added:     '📝',
  field_updated:  '✏️',
};

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [noteContent, setNoteContent] = useState('');
  const [noteAuthor, setNoteAuthor] = useState('');
  const [noteAdding, setNoteAdding] = useState(false);
  const [noteError, setNoteError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Auto-fill author from logged-in user
  useEffect(() => { if (user?.name) setNoteAuthor(user.name); }, [user]);

  const fetchLead = () => {
    setLoading(true);
    leadAPI.getById(id)
      .then(({ data }) => setLead(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLead(); }, [id]); // eslint-disable-line

  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    setStatusUpdating(true);
    try {
      const { data } = await leadAPI.update(id, { status: newStatus });
      setLead(data.data);
      setSuccessMsg('Status updated');
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err) {
      alert(err.message);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteContent.trim()) { setNoteError('Note content is required'); return; }
    setNoteError('');
    setNoteAdding(true);
    try {
      const { data } = await leadAPI.addNote(id, {
        content: noteContent.trim(),
        createdBy: noteAuthor.trim() || 'Agent',
      });
      setLead(data.data);
      setNoteContent('');
      setNoteAuthor('');
      setSuccessMsg('Note added');
      setTimeout(() => setSuccessMsg(''), 2000);
    } catch (err) {
      setNoteError(err.message);
    } finally {
      setNoteAdding(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this lead permanently?')) return;
    try {
      await leadAPI.delete(id);
      navigate('/leads');
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner" /><p>Loading…</p></div>;
  if (error) return <div className="alert alert-error">⚠ {error}</div>;
  if (!lead) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <span style={{ cursor: 'pointer', color: 'var(--accent)' }} onClick={() => navigate('/leads')}>Leads</span>
            {' / '}{lead.name}
          </div>
          <h2>{lead.name}</h2>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary" onClick={() => navigate(`/leads/${id}/edit`)}>✏️ Edit</button>
          <button className="btn btn-danger" onClick={handleDelete}>🗑 Delete</button>
        </div>
      </div>

      {successMsg && <div className="alert alert-success">✓ {successMsg}</div>}

      <div className="detail-grid">
        {/* Left: Lead Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <h3>Lead Information</h3>
              <StatusBadge value={lead.status} />
            </div>
            <div className="card-body">
              <dl className="detail-info-grid">
                <div className="detail-field"><dt>Full Name</dt><dd>{lead.name}</dd></div>
                <div className="detail-field">
                  <dt>Phone</dt>
                  <dd style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {lead.phone}
                    <a
                      href={`https://wa.me/${lead.phone.replace(/\D/g, '')}`}
                      target="_blank" rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                      title="Open in WhatsApp"
                      style={{ fontSize: '0.75rem', padding: '2px 8px' }}
                    >
                      💬 WhatsApp
                    </a>
                  </dd>
                </div>
                <div className="detail-field">
                  <dt>Email</dt>
                  <dd><a href={`mailto:${lead.email}`} style={{ color: 'var(--accent)' }}>{lead.email}</a></dd>
                </div>
                <div className="detail-field"><dt>Budget</dt><dd>{formatBudget(lead.budget)}</dd></div>
                <div className="detail-field"><dt>Location</dt><dd>{lead.location || '—'}</dd></div>
                <div className="detail-field"><dt>Property Type</dt><dd>{lead.propertyType || '—'}</dd></div>
                <div className="detail-field"><dt>Lead Source</dt><dd><StatusBadge value={lead.source} /></dd></div>
                <div className="detail-field"><dt>Assigned Agent</dt><dd>{lead.assignedAgent || '—'}</dd></div>
                <div className="detail-field">
                  <dt>Follow-up Date</dt>
                  <dd>{lead.followUpDate ? formatDate(lead.followUpDate) : '—'}</dd>
                </div>
                <div className="detail-field"><dt>Created</dt><dd>{formatDate(lead.createdAt)}</dd></div>
                <div className="detail-field"><dt>Last Updated</dt><dd>{formatDate(lead.updatedAt)}</dd></div>
              </dl>
            </div>
          </div>

          {/* Notes list */}
          <div className="card">
            <div className="card-header">
              <h3>Notes</h3>
              <span className="badge badge-other">{lead.notes?.length || 0}</span>
            </div>
            <div className="card-body">
              {lead.notes?.length === 0 ? (
                <p className="text-muted">No notes yet. Add the first note below.</p>
              ) : (
                <div className="notes-list">
                  {lead.notes.map((note) => (
                    <div key={note._id} className="note-item">
                      <div className="note-meta">
                        <span className="note-author">👤 {note.createdBy}</span>
                        <span className="note-date">{formatDate(note.createdAt)}</span>
                      </div>
                      <p className="note-content">{note.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Activity Timeline */}
          {lead.activities?.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3>Activity Timeline</h3>
                <span className="badge badge-other">{lead.activities.length}</span>
              </div>
              <div className="card-body" style={{ padding: '12px 20px' }}>
                <div className="timeline">
                  {[...lead.activities].reverse().map((act, i) => (
                    <div key={i} className="timeline-item">
                      <span className="timeline-icon">{ACTIVITY_ICONS[act.action] || '📌'}</span>
                      <div className="timeline-body">
                        <div className="timeline-detail">{act.detail}</div>
                        <div className="timeline-meta">
                          <span>{act.performedBy}</span>
                          <span>{formatDate(act.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Status Update */}
          <div className="card">
            <div className="card-header"><h3>Update Status</h3></div>
            <div className="card-body">
              <div className="form-group">
                <label>Current Status</label>
                <select
                  className="form-control"
                  value={lead.status}
                  onChange={handleStatusChange}
                  disabled={statusUpdating}
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              {statusUpdating && <p className="text-muted mt-16">Updating…</p>}
              <div style={{ marginTop: 16 }}>
                {STATUSES.map((s) => (
                  <div
                    key={s}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '6px 0', borderBottom: '1px solid var(--gray-100)',
                    }}
                  >
                    <span style={{
                      width: 10, height: 10, borderRadius: '50%',
                      background: lead.status === s ? 'var(--success)' : 'var(--gray-300)',
                      flexShrink: 0,
                    }} />
                    <span style={{ fontSize: '0.85rem', color: lead.status === s ? 'var(--gray-800)' : 'var(--gray-500)', fontWeight: lead.status === s ? 600 : 400 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Add Note */}
          <div className="card">
            <div className="card-header"><h3>Add Note</h3></div>
            <div className="card-body">
              <form onSubmit={handleAddNote}>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label>Author (optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Rahul Singh"
                    value={noteAuthor}
                    onChange={(e) => setNoteAuthor(e.target.value)}
                    maxLength={100}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label>Note *</label>
                  <textarea
                    className={`form-control${noteError ? ' error' : ''}`}
                    rows={4}
                    placeholder="Enter note or follow-up details…"
                    value={noteContent}
                    onChange={(e) => { setNoteContent(e.target.value); setNoteError(''); }}
                    maxLength={1000}
                  />
                  {noteError && <span className="error-msg">{noteError}</span>}
                </div>
                <button type="submit" className="btn btn-primary" disabled={noteAdding} style={{ width: '100%' }}>
                  {noteAdding ? 'Adding…' : '+ Add Note'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
