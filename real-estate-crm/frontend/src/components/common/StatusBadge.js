import React from 'react';

export default function StatusBadge({ value, type = 'status' }) {
  if (!value) return <span className="badge badge-other">—</span>;

  const key = value.toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-${key}`}>{value}</span>;
}
