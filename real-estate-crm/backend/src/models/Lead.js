const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    content: { type: String, required: true, trim: true },
    createdBy: { type: String, default: 'Agent', trim: true },
  },
  { timestamps: true }
);

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [20, 'Phone cannot exceed 20 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    budget: {
      type: Number,
      min: [0, 'Budget cannot be negative'],
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
    },
    propertyType: {
      type: String,
      enum: ['1BHK', '2BHK', '3BHK', 'Plot', 'Villa', 'Commercial', 'Other'],
      default: 'Other',
    },
    source: {
      type: String,
      enum: ['Facebook', 'Google', 'Referral', 'Walk-in', 'Website', 'Other'],
      default: 'Other',
    },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'Site Visit', 'Closed'],
      default: 'New',
    },
    assignedAgent: {
      type: String,
      trim: true,
      maxlength: [100, 'Agent name cannot exceed 100 characters'],
    },
    followUpDate: {
      type: Date,
      default: null,
    },
    activities: [
      {
        action: {
          type: String,
          enum: ['created', 'status_changed', 'note_added', 'field_updated'],
          required: true,
        },
        detail:      { type: String, trim: true, maxlength: 500 },
        performedBy: { type: String, default: 'System', trim: true },
        createdAt:   { type: Date, default: Date.now },
      },
    ],
    notes: [noteSchema],
  },
  { timestamps: true }
);

// Compound indexes for common query patterns
leadSchema.index({ name: 1 });
leadSchema.index({ phone: 1 });
leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ source: 1, createdAt: -1 });
leadSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);
