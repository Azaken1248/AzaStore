function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  let start = Math.max(1, currentPage - 2)
  let end = Math.min(totalPages, start + 4)

  if (end - start < 4) {
    start = Math.max(1, end - 4)
  }

  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
}

function PaginationControls({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  const visiblePages = getVisiblePages(currentPage, totalPages)

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue disabled:cursor-not-allowed disabled:opacity-60"
      >
        Prev
      </button>

      {visiblePages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
            page === currentPage
              ? 'border-blue/35 bg-blue/12 text-blue'
              : 'border-surface-1 bg-base text-subtext-1 hover:border-blue/35 hover:text-blue'
          }`}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue disabled:cursor-not-allowed disabled:opacity-60"
      >
        Next
      </button>
    </div>
  )
}

export default PaginationControls
