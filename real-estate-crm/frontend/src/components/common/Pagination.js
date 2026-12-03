import React from 'react';

export default function Pagination({ pagination, onPageChange }) {
  const { page, pages, total, limit } = pagination;
  if (!pages || pages <= 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const getPageNumbers = () => {
    const nums = [];
    const delta = 2;
    const range = [];
    for (let i = Math.max(1, page - delta); i <= Math.min(pages, page + delta); i++) {
      range.push(i);
    }
    if (range[0] > 1) { nums.push(1); if (range[0] > 2) nums.push('...'); }
    range.forEach((n) => nums.push(n));
    if (range[range.length - 1] < pages) {
      if (range[range.length - 1] < pages - 1) nums.push('...');
      nums.push(pages);
    }
    return nums;
  };

  return (
    <div className="pagination">
      <span className="pagination-info">
        Showing {from}–{to} of {total} leads
      </span>
      <div className="pagination-controls">
        <button className="page-btn" disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          ‹
        </button>
        {getPageNumbers().map((num, idx) =>
          num === '...' ? (
            <span key={`ellipsis-${idx}`} style={{ padding: '0 4px', color: 'var(--gray-400)' }}>…</span>
          ) : (
            <button
              key={num}
              className={`page-btn${num === page ? ' active' : ''}`}
              onClick={() => onPageChange(num)}
            >
              {num}
            </button>
          )
        )}
        <button className="page-btn" disabled={page === pages} onClick={() => onPageChange(page + 1)}>
          ›
        </button>
      </div>
    </div>
  );
}
