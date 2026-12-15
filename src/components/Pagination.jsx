// Page numbers to show: first, last, and the pages around the current one,
// with "…" where pages are skipped. e.g. 1 … 4 5 6 … 16
function pageList(current, total) {
  const wanted = new Set([1, total, current - 1, current, current + 1])
  if (current <= 3) [2, 3, 4].forEach((n) => wanted.add(n))
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => wanted.add(n))

  const pages = [...wanted].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out = []
  pages.forEach((n, i) => {
    const gap = i > 0 ? n - pages[i - 1] : 0
    if (gap === 2) out.push(n - 1) // a single skipped page: just show it
    else if (gap > 2) out.push('gap-' + n)
    out.push(n)
  })
  return out
}

const Arrow = ({ dir }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === 'prev' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} />
  </svg>
)

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="pagination__btn pagination__arrow"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
      >
        <Arrow dir="prev" />
        <span>Previous</span>
      </button>

      <ul className="pagination__pages">
        {pageList(page, totalPages).map((n) =>
          typeof n === 'string' ? (
            <li key={n} className="pagination__gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <button
                type="button"
                className={`pagination__btn${n === page ? ' pagination__btn--active' : ''}`}
                onClick={() => onChange(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? 'page' : undefined}
              >
                {n}
              </button>
            </li>
          ),
        )}
      </ul>

      <button
        type="button"
        className="pagination__btn pagination__arrow"
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        aria-label="Next page"
      >
        <span>Next</span>
        <Arrow dir="next" />
      </button>
    </nav>
  )
}
