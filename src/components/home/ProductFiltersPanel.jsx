import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFilter, faXmark } from '@fortawesome/free-solid-svg-icons'

function ProductFiltersPanel({
  categories,
  selectedCategory,
  sortOption,
  pageSize,
  searchQuery,
  onCategoryChange,
  onSortOptionChange,
  onPageSizeChange,
  onResetFilters,
  onClose,
}) {
  const categoryLocked = Boolean(searchQuery)

  return (
    <section className="rounded-2xl border border-surface-0 bg-base p-4 shadow-soft sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-subtext-0">
          <FontAwesomeIcon icon={faFilter} />
          Filters
        </p>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-surface-1 bg-mantle px-2 py-1 text-xs font-semibold text-subtext-1 transition hover:border-overlay-0 hover:text-text lg:hidden"
          >
            <FontAwesomeIcon icon={faXmark} />
          </button>
        )}
      </div>

      <div className="space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Category</span>
          <select
            value={selectedCategory}
            onChange={(event) => onCategoryChange(event.target.value)}
            disabled={categoryLocked}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        {categoryLocked && (
          <p className="rounded-xl border border-yellow/20 bg-yellow/10 px-3 py-2 text-xs text-subtext-1">
            Category filter is disabled while a search query is active.
          </p>
        )}

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Sort By</span>
          <select
            value={sortOption}
            onChange={(event) => onSortOptionChange(event.target.value)}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating-desc">Rating: High to Low</option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-subtext-0">Items Per Page</span>
          <select
            value={String(pageSize)}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm text-text outline-none transition focus:border-blue/35"
          >
            <option value="6">6</option>
            <option value="9">9</option>
            <option value="12">12</option>
          </select>
        </label>

        <button
          type="button"
          onClick={onResetFilters}
          className="w-full rounded-xl border border-surface-1 bg-mantle px-3 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
        >
          Reset Filters
        </button>
      </div>
    </section>
  )
}

export default ProductFiltersPanel
