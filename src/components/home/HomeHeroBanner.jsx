import { Link } from 'react-router-dom'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBolt, faBoxesStacked, faTag } from '@fortawesome/free-solid-svg-icons'

function HomeHeroBanner({ totalProducts }) {
  return (
    <Motion.section
      className="relative overflow-hidden rounded-3xl border border-surface-0 bg-linear-to-br from-crust via-mantle to-base p-6 shadow-soft sm:p-8"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-sky/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-peach/20 blur-3xl" />

      <div className="relative grid gap-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
        <div className="space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-surface-0 bg-base/80 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-subtext-0">
            <FontAwesomeIcon icon={faBolt} className="text-yellow" />
            Fresh seasonal drops
          </p>

          <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-text sm:text-4xl">
            Everyday picks with clean design and fast checkout.
          </h1>

          <p className="max-w-2xl text-sm text-subtext-1 sm:text-[1rem]">
            Discover premium essentials curated for home, office, beauty, and lifestyle. Filter quickly, compare ratings,
            and build your cart in seconds.
          </p>

          <Motion.div
            className="flex flex-wrap items-center gap-3 pt-1"
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, ease: 'easeOut', delay: 0.08 }}
          >
            <Link
              to="/products"
              className="inline-flex items-center rounded-2xl bg-blue px-5 py-2.5 text-sm font-semibold text-crust transition hover:bg-lavender"
            >
              Explore Products
            </Link>
            <Link
              to="/help"
              className="inline-flex items-center rounded-2xl border border-surface-1 bg-base px-5 py-2.5 text-sm font-semibold text-subtext-1 transition hover:border-blue/35 hover:text-blue"
            >
              Need Help?
            </Link>
          </Motion.div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <div className="rounded-2xl border border-surface-0 bg-base/80 p-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faBoxesStacked} className="text-sapphire" />
              Catalog
            </p>
            <p className="mt-2 text-2xl font-extrabold text-text">{totalProducts}</p>
            <p className="text-xs text-subtext-1">Products available</p>
          </div>

          <div className="rounded-2xl border border-surface-0 bg-base/80 p-4">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-subtext-0">
              <FontAwesomeIcon icon={faTag} className="text-green" />
              Deals
            </p>
            <p className="mt-2 text-2xl font-extrabold text-text">Daily</p>
            <p className="text-xs text-subtext-1">Rotating discounted picks</p>
          </div>
        </div>
      </div>
    </Motion.section>
  )
}

export default HomeHeroBanner
