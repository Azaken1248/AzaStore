function ProductsLoader({ count = 9 }) {
  const cards = Array.from({ length: count }, (_, index) => index)

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((cardIndex) => (
        <div
          key={cardIndex}
          className="overflow-hidden rounded-2xl border border-surface-0 bg-mantle"
        >
          <div className="h-48 animate-pulse bg-surface-1" />
          <div className="space-y-2 p-4">
            <div className="h-4 w-3/4 animate-pulse rounded bg-surface-1" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-surface-1" />
            <div className="h-3 w-full animate-pulse rounded bg-surface-1" />
            <div className="h-3 w-5/6 animate-pulse rounded bg-surface-1" />
            <div className="h-8 w-full animate-pulse rounded-xl bg-surface-1" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default ProductsLoader
