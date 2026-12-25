export default function Pagination({ page, pageCount, onPageChange, label }) {
  if (pageCount <= 1) return null;

  return (
    <nav className="pagination" aria-label={`${label} pagination`}>
      <button type="button" onClick={() => onPageChange(page - 1)} disabled={page === 1}>
        Previous
      </button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
        <button
          type="button"
          key={pageNumber}
          className={pageNumber === page ? "current" : ""}
          aria-current={pageNumber === page ? "page" : undefined}
          aria-label={`Page ${pageNumber}`}
          onClick={() => onPageChange(pageNumber)}
        >
          {pageNumber}
        </button>
      ))}
      <button type="button" onClick={() => onPageChange(page + 1)} disabled={page === pageCount}>
        Next
      </button>
    </nav>
  );
}
