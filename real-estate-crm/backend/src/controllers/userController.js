const { body, param, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const userService = require('../services/userService');

const handleErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

const validateObjectId = [
  param('id')
    .custom((v) => mongoose.Types.ObjectId.isValid(v))
    .withMessage('Invalid user ID'),
  handleErrors,
];

const validateCreateUser = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('role').optional().isIn(['admin', 'agent']).withMessage('Role must be admin or agent'),
  handleErrors,
];

const validateUpdateUser = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }),
  body('role').optional().isIn(['admin', 'agent']).withMessage('Role must be admin or agent'),
  body('isActive').optional().isBoolean().withMessage('isActive must be true or false'),
  handleErrors,
];

const validateResetPassword = [
  body('temporaryPassword')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  handleErrors,
];

class UserController {
  async list(req, res, next) {
    try {
      const users = await userService.listUsers();
      res.json({ success: true, data: users });
    } catch (err) { next(err); }
  }

  async create(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      res.status(201).json({ success: true, data: user });
    } catch (err) { next(err); }
  }

  async update(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body, req.user.id);
      res.json({ success: true, data: user });
    } catch (err) { next(err); }
  }

  async resetPassword(req, res, next) {
    try {
      await userService.resetPassword(req.params.id, req.body.temporaryPassword, req.user.id);
      res.json({ success: true, message: 'Password reset. User must change it on next login.' });
    } catch (err) { next(err); }
  }

  async remove(req, res, next) {
    try {
      await userService.deleteUser(req.params.id, req.user.id);
      res.json({ success: true, message: 'User deleted' });
    } catch (err) { next(err); }
  }

  async directory(req, res, next) {
    try {
      const users = await userService.getDirectory();
      res.json({ success: true, data: users });
    } catch (err) { next(err); }
  }
}

const controller = new UserController();
module.exports = {
  controller,
  validateObjectId,
  validateCreateUser,
  validateUpdateUser,
  validateResetPassword,
};
