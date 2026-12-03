const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const AppError = require('../utils/AppError');

// Password must have: 8+ chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

class AuthService {
  /**
   * Creates the very first admin account.
   * Fails with 403 if any admin already exists — preventing account takeover.
   */
  async bootstrap({ name, email, password }) {
    const adminExists = await User.exists({ role: 'admin' });
    if (adminExists) {
      throw new AppError(
        'Setup already complete. An admin account exists. Contact your admin to manage users.',
        403
      );
    }
    if (!PASSWORD_REGEX.test(password)) {
      throw new AppError(
        'Password must contain uppercase, lowercase, a number, and a special character (@$!%*?&#)',
        400
      );
    }
    const user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      isActive: true,
      mustChangePassword: false,
    });
    return this._buildResponse(user);
  }

  async login({ email, password }) {
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError('Invalid email or password', 401);
    }
    if (!user.isActive) {
      throw new AppError('Your account has been deactivated. Contact your admin.', 403);
    }
    return this._buildResponse(user);
  }

  async changePassword(userId, { currentPassword, newPassword }) {
    const user = await User.findById(userId).select('+password');
    if (!user) throw new AppError('User not found', 404);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) throw new AppError('Current password is incorrect', 401);

    if (!PASSWORD_REGEX.test(newPassword)) {
      throw new AppError(
        'Password must contain uppercase, lowercase, a number, and a special character (@$!%*?&#)',
        400
      );
    }
    if (currentPassword === newPassword) {
      throw new AppError('New password must be different from the current password', 400);
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    await user.save();
    return this._buildResponse(user);
  }

  async getMe(userId) {
    const user = await User.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  _buildResponse(user) {
    const token = jwt.sign(
      { id: user._id, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    return {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        mustChangePassword: user.mustChangePassword,
      },
    };
  }
}

module.exports = new AuthService();
