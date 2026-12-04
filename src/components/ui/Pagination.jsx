import Icon from './Icon';

function buildPages(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);

  const wanted = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...wanted].filter((page) => page >= 1 && page <= total).sort((a, b) => a - b);

  const result = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(`gap-${page}`);
    result.push(page);
  });

  return result;
}

export default function Pagination({ page, pageCount, onPageChange, rangeLabel }) {
  const pages = buildPages(page, pageCount);

  return (
    <nav className="pager" aria-label="Findings pagination">
      <span className="pager__range">{rangeLabel}</span>

      <div className="pager__pages">
        <button
          type="button"
          className="pager__btn"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <Icon name="chevronLeft" size={14} />
        </button>

        {pages.map((entry) =>
          typeof entry === 'number' ? (
            <button
              key={entry}
              type="button"
              className="pager__btn"
              aria-current={entry === page ? 'page' : undefined}
              onClick={() => onPageChange(entry)}
            >
              {entry}
            </button>
          ) : (
            <span key={entry} className="pager__gap" aria-hidden="true">
              …
            </span>
          ),
        )}

        <button
          type="button"
          className="pager__btn"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <Icon name="chevronRight" size={14} />
        </button>
      </div>
    </nav>
  );
}
