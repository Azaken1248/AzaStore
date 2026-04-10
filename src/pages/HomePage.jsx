import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSliders, faXmark } from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import HomeHeroBanner from '../components/home/HomeHeroBanner.jsx'
import PaginationControls from '../components/home/PaginationControls.jsx'
import ProductCard from '../components/home/ProductCard.jsx'
import ProductFiltersPanel from '../components/home/ProductFiltersPanel.jsx'
import ProductsLoader from '../components/home/ProductsLoader.jsx'
import {
  fetchCategoryList,
  fetchProductsByCategory,
  fetchProductsWithParams,
  searchProducts,
} from '../services/api.js'

const DEFAULT_PAGE_SIZE = 9

const SORT_LABELS = {
  featured: 'Featured',
  'price-asc': 'Price: Low to High',
  'price-desc': 'Price: High to Low',
  'rating-desc': 'Top Rated',
}

function normalizeCategories(response) {
  if (!Array.isArray(response)) return []

  return response
    .map((entry) => {
      if (typeof entry === 'string') return entry
      if (entry && typeof entry === 'object') return entry.slug || entry.name || ''
      return ''
    })
    .filter(Boolean)
}

function sortProducts(products, sortOption) {
  const nextProducts = [...products]

  if (sortOption === 'price-asc') {
    return nextProducts.sort((left, right) => Number(left.price ?? 0) - Number(right.price ?? 0))
  }

  if (sortOption === 'price-desc') {
    return nextProducts.sort((left, right) => Number(right.price ?? 0) - Number(left.price ?? 0))
  }

  if (sortOption === 'rating-desc') {
    return nextProducts.sort((left, right) => Number(right.rating ?? 0) - Number(left.rating ?? 0))
  }

  return nextProducts
}

function HomePage({ searchMeta }) {
  const [rawProducts, setRawProducts] = useState([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortOption, setSortOption] = useState('featured')
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [currentPage, setCurrentPage] = useState(1)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const searchQuery = useMemo(() => {
    if (searchMeta?.context !== 'products') return ''
    return searchMeta?.query?.trim() || ''
  }, [searchMeta?.context, searchMeta?.query])

  const products = useMemo(() => sortProducts(rawProducts, sortOption), [rawProducts, sortOption])
  const totalPages = useMemo(() => {
    if (totalProducts <= 0) return 1
    return Math.max(1, Math.ceil(totalProducts / pageSize))
  }, [pageSize, totalProducts])

  useEffect(() => {
    if (!filtersOpen || typeof document === 'undefined') return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [filtersOpen])

  useEffect(() => {
    let isCurrent = true

    async function loadCategories() {
      try {
        const response = await fetchCategoryList()
        if (!isCurrent) return
        setCategories(normalizeCategories(response))
      } catch {
        if (isCurrent) setCategories([])
      }
    }

    loadCategories()

    return () => {
      isCurrent = false
    }
  }, [])

  useEffect(() => {
    let isCurrent = true

    async function loadProducts() {
      setIsLoading(true)
      setError('')

      try {
        const skip = (currentPage - 1) * pageSize
        const isCategoryActive = selectedCategory !== 'all' && !searchQuery

        const response = searchQuery
          ? await searchProducts(searchQuery, { limit: pageSize, skip })
          : isCategoryActive
            ? await fetchProductsByCategory(selectedCategory, { limit: pageSize, skip })
            : await fetchProductsWithParams({ limit: pageSize, skip })

        if (!isCurrent) return

        const nextProducts = Array.isArray(response?.products) ? response.products : []
        setRawProducts(nextProducts)
        setTotalProducts(response?.total ?? nextProducts.length)
      } catch {
        if (!isCurrent) return
        setRawProducts([])
        setTotalProducts(0)
        setError('Unable to load products right now. Please try again in a moment.')
        toast.error('Unable to load products right now. Please try again shortly.', {
          toastId: 'products-load-error',
        })
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadProducts()

    return () => {
      isCurrent = false
    }
  }, [currentPage, pageSize, searchQuery, selectedCategory])

  const handleCategoryChange = (nextCategory) => {
    setSelectedCategory(nextCategory)
    setCurrentPage(1)
    if (!searchQuery) {
      toast.info(
        nextCategory === 'all'
          ? 'Showing all categories.'
          : `Category changed to ${nextCategory}.`,
        { toastId: 'filter-category' },
      )
    }
  }

  const handleSortChange = (nextSortOption) => {
    setSortOption(nextSortOption)
    toast.info(`Sort changed to ${SORT_LABELS[nextSortOption] || 'Featured'}.`, {
      toastId: 'filter-sort',
    })
  }

  const handlePageSizeChange = (nextPageSize) => {
    setPageSize(nextPageSize)
    setCurrentPage(1)
    toast.info(`Showing ${nextPageSize} products per page.`, {
      toastId: 'filter-page-size',
    })
  }

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSortOption('featured')
    setPageSize(DEFAULT_PAGE_SIZE)
    setCurrentPage(1)
    toast.info('Filters reset to default.', { toastId: 'filter-reset' })
  }

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return
    setCurrentPage(nextPage)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const activeCategoryText = selectedCategory === 'all' || searchQuery ? 'All Categories' : selectedCategory

  const hasResults = products.length > 0

  return (
    <Motion.main
      className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
    >
      {searchQuery && (
        <Motion.div
          className="rounded-2xl border border-sky/35 bg-sky/10 px-4 py-2 text-sm text-teal"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        >
          Showing product results for "{searchQuery}" ({totalProducts} found).
        </Motion.div>
      )}

      <HomeHeroBanner totalProducts={totalProducts} />

      <Motion.section
        className="space-y-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: 'easeOut', delay: 0.03 }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-text sm:text-2xl">Trending Products</h2>
            <p className="mt-1 text-sm text-subtext-0">
              {totalProducts} available • {activeCategoryText}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            className="inline-flex items-center gap-2 rounded-xl border border-surface-1 bg-base px-3 py-2 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue lg:hidden"
          >
            <FontAwesomeIcon icon={filtersOpen ? faXmark : faSliders} className="text-xs" />
            {filtersOpen ? 'Close Filters' : 'Open Filters'}
          </button>
        </div>

        <AnimatePresence>
          {filtersOpen && (
          <div
            className="fixed inset-0 z-50 bg-overlay-0/35 backdrop-blur-[1px] lg:hidden"
            onClick={() => setFiltersOpen(false)}
          >
            <Motion.div
              className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto px-4 pb-4 pt-3"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
            >
              <ProductFiltersPanel
                categories={categories}
                selectedCategory={selectedCategory}
                sortOption={sortOption}
                pageSize={pageSize}
                searchQuery={searchQuery}
                onCategoryChange={handleCategoryChange}
                onSortOptionChange={handleSortChange}
                onPageSizeChange={handlePageSizeChange}
                onResetFilters={handleResetFilters}
                onClose={() => setFiltersOpen(false)}
              />
            </Motion.div>
          </div>
          )}
        </AnimatePresence>

        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="lg:sticky lg:top-24">
              <ProductFiltersPanel
                categories={categories}
                selectedCategory={selectedCategory}
                sortOption={sortOption}
                pageSize={pageSize}
                searchQuery={searchQuery}
                onCategoryChange={handleCategoryChange}
                onSortOptionChange={handleSortChange}
                onPageSizeChange={handlePageSizeChange}
                onResetFilters={handleResetFilters}
                onClose={() => setFiltersOpen(false)}
              />
            </div>
          </aside>

          <div className="space-y-4">
            {error && (
              <Motion.div
                className="rounded-2xl border border-red/20 bg-red/10 px-4 py-3 text-sm font-medium text-red"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                {error}
              </Motion.div>
            )}

            {isLoading ? (
              <ProductsLoader count={pageSize} />
            ) : (
              <>
                {!hasResults ? (
                  <Motion.div
                    className="rounded-2xl border border-surface-1 bg-base p-6 text-sm text-subtext-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    No products match this search yet.
                  </Motion.div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                    <AnimatePresence>
                      {products.map((product, index) => (
                        <Motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.2, ease: 'easeOut', delay: index * 0.02 }}
                        >
                          <ProductCard product={product} />
                        </Motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}

                {!error && totalPages > 1 && (
                  <PaginationControls
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </Motion.section>
    </Motion.main>
  )
}

export default HomePage
