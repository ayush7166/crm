const { body, param, validationResult } = require('express-validator');
const mongoose = require('mongoose');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  next();
};

const validateLead = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .trim()
    .notEmpty().withMessage('Phone number is required')
    .matches(/^[+\d\s\-().]+$/).withMessage('Phone may only contain digits, +, spaces, hyphens, or parentheses')
    .custom((value) => {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10) throw new Error('Phone number must have at least 10 digits');
      if (digits.length > 15) throw new Error('Phone number cannot exceed 15 digits');
      return true;
    }),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Valid email is required')
    .normalizeEmail(),
  body('budget')
    .optional({ nullable: true })
    .isFloat({ min: 0 }).withMessage('Budget must be a non-negative number'),
  body('location')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 200 }).withMessage('Location cannot exceed 200 characters'),
  body('propertyType')
    .optional()
    .isIn(['1BHK', '2BHK', '3BHK', 'Plot', 'Villa', 'Commercial', 'Other'])
    .withMessage('Invalid property type'),
  body('source')
    .optional()
    .isIn(['Facebook', 'Google', 'Referral', 'Walk-in', 'Website', 'Other'])
    .withMessage('Invalid source'),
  body('status')
    .optional()
    .isIn(['New', 'Contacted', 'Site Visit', 'Closed'])
    .withMessage('Invalid status'),
  body('assignedAgent')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 }).withMessage('Agent name cannot exceed 100 characters'),
  body('followUpDate')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || value === '') return true;
      if (isNaN(Date.parse(value))) throw new Error('followUpDate must be a valid ISO date');
      return true;
    }),
  handleValidationErrors,
];

const validateNote = [
  body('content')
    .trim()
    .notEmpty().withMessage('Note content is required')
    .isLength({ max: 1000 }).withMessage('Note cannot exceed 1000 characters'),
  body('createdBy')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Author name cannot exceed 100 characters'),
  handleValidationErrors,
];

const validateObjectId = [
  param('id').custom((value) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
      throw new Error('Invalid ID format');
    }
    return true;
  }),
  handleValidationErrors,
];

module.exports = { validateLead, validateNote, validateObjectId };
