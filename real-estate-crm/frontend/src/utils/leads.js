// Shared lead constants and utilities used across AddLead, EditLead, LeadDetail, Leads

export const PROPERTY_TYPES = ['1BHK', '2BHK', '3BHK', 'Plot', 'Villa', 'Commercial', 'Other'];
export const SOURCES  = ['Facebook', 'Google', 'Referral', 'Walk-in', 'Website', 'Other'];
export const STATUSES = ['New', 'Contacted', 'Site Visit', 'Closed'];

export const formatBudget = (val) =>
  val ? `₹${Number(val).toLocaleString('en-IN')}` : '—';

export function validate(data) {
  const errors = {};

  if (!data.name.trim()) errors.name = 'Name is required';
  else if (data.name.trim().length < 2) errors.name = 'Name must be at least 2 characters';

  if (!data.phone.trim()) {
    errors.phone = 'Phone number is required';
  } else if (!/^[+\d\s\-().]+$/.test(data.phone.trim())) {
    errors.phone = 'Phone may only contain digits, +, spaces, hyphens, or parentheses';
  } else {
    const digits = data.phone.replace(/\D/g, '');
    if (digits.length < 10) errors.phone = 'Phone number must have at least 10 digits';
    else if (digits.length > 15) errors.phone = 'Phone number cannot exceed 15 digits';
  }

  if (!data.email.trim()) errors.email = 'Email is required';
  else if (!/^\S+@\S+\.\S+$/.test(data.email)) errors.email = 'Valid email is required';

  if (data.budget && isNaN(Number(data.budget))) errors.budget = 'Budget must be a number';
  if (data.budget && Number(data.budget) < 0)    errors.budget = 'Budget cannot be negative';

  return errors;
}
