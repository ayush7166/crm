import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PASSWORD_HINT = 'Min 8 chars, uppercase, lowercase, number, and special character (@$!%*?&#)';

function validate({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Current password is required';
  if (!newPassword) errors.newPassword = 'New password is required';
  else if (newPassword.length < 8) errors.newPassword = 'Password must be at least 8 characters';
  if (!confirmPassword) errors.confirmPassword = 'Please confirm your new password';
  else if (newPassword !== confirmPassword) errors.confirmPassword = 'Passwords do not match';
  if (currentPassword && newPassword && currentPassword === newPassword) {
    errors.newPassword = 'New password must be different from the current password';
  }
  return errors;
}

export default function ChangePassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, updateAuth } = useAuth();

  const isForced = user?.mustChangePassword || location.state?.forced;

  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setLoading(true);
    try {
      const { data } = await authAPI.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      // Update stored token + user so mustChangePassword is cleared
      updateAuth(data.data.token, data.data.user);
      navigate(user?.role === 'admin' ? '/' : '/leads', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="change-password-page">
      <div className="change-password-card">
        <div className="change-password-header">
          <h2>🔐 Change Password</h2>
          {isForced ? (
            <div className="alert alert-warning">
              You must set a new password before continuing.
            </div>
          ) : (
            <p>Update your account password.</p>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {serverError && <div className="alert alert-error">{serverError}</div>}

          <div className="form-group">
            <label htmlFor="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              className={`form-control${errors.currentPassword ? ' error' : ''}`}
              value={form.currentPassword}
              onChange={handleChange}
              autoFocus
              autoComplete="current-password"
            />
            {errors.currentPassword && <span className="error-msg">{errors.currentPassword}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="newPassword">New Password</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              className={`form-control${errors.newPassword ? ' error' : ''}`}
              value={form.newPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.newPassword
              ? <span className="error-msg">{errors.newPassword}</span>
              : <span className="field-hint">{PASSWORD_HINT}</span>
            }
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm New Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className={`form-control${errors.confirmPassword ? ' error' : ''}`}
              value={form.confirmPassword}
              onChange={handleChange}
              autoComplete="new-password"
            />
            {errors.confirmPassword && <span className="error-msg">{errors.confirmPassword}</span>}
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
            {!isForced && (
              <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
