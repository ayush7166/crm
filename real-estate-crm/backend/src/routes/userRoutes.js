const express = require('express');
const router = express.Router();
const {
  controller,
  validateObjectId,
  validateCreateUser,
  validateUpdateUser,
  validateResetPassword,
} = require('../controllers/userController');
const authorize = require('../middleware/authorize');

// Accessible to all authenticated users — for agent/assigned-to dropdowns
router.get('/directory', controller.directory.bind(controller));

// All user management is admin-only (authenticate is applied globally in routes/index.js)
router.use(authorize('admin'));

router.get('/', controller.list.bind(controller));
router.post('/', validateCreateUser, controller.create.bind(controller));
router.put('/:id', validateObjectId, validateUpdateUser, controller.update.bind(controller));
router.post('/:id/reset-password', validateObjectId, validateResetPassword, controller.resetPassword.bind(controller));
router.delete('/:id', validateObjectId, controller.remove.bind(controller));

module.exports = router;
