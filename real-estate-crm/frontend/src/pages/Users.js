import React, { useEffect, useState, useCallback } from 'react';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROLES = ['agent', 'admin'];
const PASSWORD_HINT = 'Min 8 chars, uppercase, lowercase, number, special char (@$!%*?&#)';

function UserBadge({ role }) {
  return <span className={`badge role-badge-${role}`}>{role}</span>;
}

function StatusBadge({ isActive }) {
  return <span className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}>{isActive ? 'Active' : 'Inactive'}</span>;
}

const emptyForm = { name: '', email: '', password: '', role: 'agent' };
const emptyResetForm = { temporaryPassword: '' };

export default function Users() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create user modal
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState(emptyForm);
  const [createErrors, setCreateErrors] = useState({});
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  // Reset password modal
  const [resetTarget, setResetTarget] = useState(null); // { id, name }
  const [resetForm, setResetForm] = useState(emptyResetForm);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await userAPI.getAll();
      setUsers(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ---------- Create User ----------
  function validateCreate(f) {
    const e = {};
    if (!f.name.trim()) e.name = 'Name is required';
    if (!f.email.trim()) e.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = 'Valid email required';
    if (!f.password) e.password = 'Password is required';
    else if (f.password.length < 8) e.password = 'Min 8 characters';
    return e;
  }

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreateError('');
    const errs = validateCreate(createForm);
    if (Object.keys(errs).length) { setCreateErrors(errs); return; }
    setCreating(true);
    try {
      await userAPI.create(createForm);
      setShowCreate(false);
      setCreateForm(emptyForm);
      setCreateErrors({});
      fetchUsers();
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  };

  // ---------- Toggle Active ----------
  const handleToggleActive = async (u) => {
    try {
      await userAPI.update(u._id, { isActive: !u.isActive });
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  // ---------- Reset Password ----------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setResetError('');
    if (!resetForm.temporaryPassword || resetForm.temporaryPassword.length < 8) {
      setResetError('Password must be at least 8 characters');
      return;
    }
    setResetting(true);
    try {
      await userAPI.resetPassword(resetTarget.id, resetForm.temporaryPassword);
      setResetTarget(null);
      setResetForm(emptyResetForm);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetting(false);
    }
  };

  // ---------- Delete ----------
  const handleDelete = async (u) => {
    if (!window.confirm(`Delete ${u.name}? This cannot be undone.`)) return;
    try {
      await userAPI.delete(u._id);
      fetchUsers();
    } catch (err) {
      setError(err.message);
    }
  };

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'admin').length,
    agents: users.filter(u => u.role === 'agent').length,
    inactive: users.filter(u => !u.isActive).length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="breadcrumb">Admin</div>
          <h2>User Management</h2>
        </div>
        <button className="btn btn-primary" onClick={() => { setShowCreate(true); setCreateError(''); setCreateErrors({}); }}>
          + Add User
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Users', value: stats.total, icon: '👥', color: 'blue' },
          { label: 'Admins', value: stats.admins, icon: '🔑', color: 'purple' },
          { label: 'Agents', value: stats.agents, icon: '👤', color: 'green' },
          { label: 'Inactive', value: stats.inactive, icon: '🚫', color: 'orange' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-container">
          {loading ? (
            <div className="loading-container"><div className="spinner" /><p>Loading users…</p></div>
          ) : users.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">👥</div><p>No users found.</p></div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const isSelf = u._id === currentUser?.id;
                  return (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="user-avatar">{u.name.charAt(0).toUpperCase()}</div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{u.name}</div>
                            {u.mustChangePassword && <span className="badge badge-warning-soft">must change pw</span>}
                          </div>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td><UserBadge role={u.role} /></td>
                      <td><StatusBadge isActive={u.isActive} /></td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className={`btn btn-sm ${u.isActive ? 'btn-secondary' : 'btn-success'}`}
                            onClick={() => handleToggleActive(u)}
                            disabled={isSelf}
                            title={isSelf ? 'Cannot deactivate your own account' : (u.isActive ? 'Deactivate' : 'Activate')}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            className="btn btn-sm btn-secondary"
                            onClick={() => { setResetTarget({ id: u._id, name: u.name }); setResetForm(emptyResetForm); setResetError(''); }}
                            disabled={isSelf}
                            title="Reset password"
                          >
                            Reset PW
                          </button>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(u)}
                            disabled={isSelf}
                            title={isSelf ? 'Cannot delete your own account' : 'Delete user'}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create User Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New User</h3>
              <button className="modal-close" onClick={() => setShowCreate(false)}>✕</button>
            </div>
            <form onSubmit={handleCreate} noValidate>
              <div className="modal-body">
                {createError && <div className="alert alert-error">{createError}</div>}
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text" className={`form-control${createErrors.name ? ' error' : ''}`}
                    value={createForm.name}
                    onChange={e => { setCreateForm(p => ({ ...p, name: e.target.value })); setCreateErrors(p => ({ ...p, name: '' })); }}
                    placeholder="Jane Doe"
                  />
                  {createErrors.name && <span className="error-msg">{createErrors.name}</span>}
                </div>
                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email" className={`form-control${createErrors.email ? ' error' : ''}`}
                    value={createForm.email}
                    onChange={e => { setCreateForm(p => ({ ...p, email: e.target.value })); setCreateErrors(p => ({ ...p, email: '' })); }}
                    placeholder="jane@company.com"
                  />
                  {createErrors.email && <span className="error-msg">{createErrors.email}</span>}
                </div>
                <div className="form-group">
                  <label>Temporary Password *</label>
                  <input
                    type="text" className={`form-control${createErrors.password ? ' error' : ''}`}
                    value={createForm.password}
                    onChange={e => { setCreateForm(p => ({ ...p, password: e.target.value })); setCreateErrors(p => ({ ...p, password: '' })); }}
                    placeholder="e.g. Welcome@2024"
                    autoComplete="off"
                  />
                  {createErrors.password
                    ? <span className="error-msg">{createErrors.password}</span>
                    : <span className="field-hint">{PASSWORD_HINT}. User must change on first login.</span>
                  }
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-control" value={createForm.role}
                    onChange={e => setCreateForm(p => ({ ...p, role: e.target.value }))}>
                    {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? 'Creating…' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="modal-overlay" onClick={() => setResetTarget(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Reset Password — {resetTarget.name}</h3>
              <button className="modal-close" onClick={() => setResetTarget(null)}>✕</button>
            </div>
            <form onSubmit={handleResetPassword} noValidate>
              <div className="modal-body">
                {resetError && <div className="alert alert-error">{resetError}</div>}
                <div className="alert" style={{ background: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e', borderRadius: 6 }}>
                  The user will be required to change this password on next login.
                </div>
                <div className="form-group" style={{ marginTop: 12 }}>
                  <label>Temporary Password *</label>
                  <input
                    type="text" className="form-control"
                    value={resetForm.temporaryPassword}
                    onChange={e => setResetForm({ temporaryPassword: e.target.value })}
                    placeholder="e.g. Temp@2024"
                    autoComplete="off"
                  />
                  <span className="field-hint">{PASSWORD_HINT}</span>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setResetTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger" disabled={resetting}>
                  {resetting ? 'Resetting…' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
