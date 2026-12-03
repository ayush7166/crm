const User = require('../models/User');
const AppError = require('../utils/AppError');
const cacheService = require('./cacheService');

// Password must have: 8+ chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;

class UserService {
  async listUsers() {
    return User.find().sort({ createdAt: -1 }).select('-password');
  }

  async createUser({ name, email, password, role }) {
    if (!PASSWORD_REGEX.test(password)) {
      throw new AppError(
        'Password must contain uppercase, lowercase, a number, and a special character (@$!%*?&#)',
        400
      );
    }
    const existing = await User.findOne({ email });
    if (existing) throw new AppError('Email already in use', 409);

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'agent',
      isActive: true,
      mustChangePassword: true, // Forces password change on first login
    });
    return user;
  }

  async updateUser(id, updates, requesterId) {
    if (id === requesterId.toString()) {
      if (updates.role !== undefined) throw new AppError('You cannot change your own role', 403);
      if (updates.isActive === false) throw new AppError('You cannot deactivate your own account', 403);
    }

    const allowed = {};
    if (updates.name !== undefined) allowed.name = updates.name;
    if (updates.role !== undefined) allowed.role = updates.role;
    if (updates.isActive !== undefined) allowed.isActive = updates.isActive;

    const user = await User.findByIdAndUpdate(id, allowed, { new: true, runValidators: true });
    if (!user) throw new AppError('User not found', 404);

    // Immediately invalidate cached isActive status so deactivation takes effect at once
    if (updates.isActive !== undefined) {
      await cacheService.del(`user:active:${id}`);
    }
    return user;
  }

  async resetPassword(id, temporaryPassword, requesterId) {
    if (id === requesterId.toString()) {
      throw new AppError('Use the change-password endpoint to update your own password', 400);
    }
    if (!PASSWORD_REGEX.test(temporaryPassword)) {
      throw new AppError(
        'Password must contain uppercase, lowercase, a number, and a special character (@$!%*?&#)',
        400
      );
    }
    const user = await User.findById(id);
    if (!user) throw new AppError('User not found', 404);

    user.password = temporaryPassword;
    user.mustChangePassword = true;
    await user.save();
    return user;
  }

  async deleteUser(id, requesterId) {
    if (id === requesterId.toString()) {
      throw new AppError('You cannot delete your own account', 403);
    }
    const user = await User.findByIdAndDelete(id);
    if (!user) throw new AppError('User not found', 404);
    // Immediately evict the active-status cache so this user’s token is rejected on next request
    await cacheService.del(`user:active:${id}`);
    return user;
  }

  // Lightweight list for dropdowns — accessible to all authenticated users
  async getDirectory() {
    return User.find({ isActive: { $ne: false } })
      .select('name email role')
      .sort({ name: 1 })
      .lean();
  }
}

module.exports = new UserService();
