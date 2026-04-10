import { useState } from 'react'
import { motion as Motion } from 'motion/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBoxOpen,
  faCheck,
  faShieldHalved,
  faStar,
  faTags,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { toast } from 'react-toastify'
import { useCart } from '../../context/useCart.js'

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function formatUsd(value) {
  const numericValue = Number(value)
  if (!Number.isFinite(numericValue)) return '$0.00'
  return usdFormatter.format(numericValue)
}

function stockLabel(stock, availabilityStatus) {
  if (availabilityStatus) return availabilityStatus
  if (typeof stock !== 'number') return 'Availability unknown'
  if (stock <= 0) return 'Out of stock'
  return `${stock} in stock`
}

function ProductCard({ product }) {
  const { addToCart } = useCart()
  const [justAdded, setJustAdded] = useState(false)

  if (!product) return null

  const {
    title,
    description,
    category,
    brand,
    price,
    discountPercentage,
    rating,
    stock,
    tags,
    reviews,
    minimumOrderQuantity,
    shippingInformation,
    warrantyInformation,
    availabilityStatus,
    thumbnail,
    images,
  } = product

  const imageSrc = thumbnail || images?.[0] || '/favicon.svg'
  const ratingValue = Number(rating ?? 0)
  const reviewCount = Array.isArray(reviews) ? reviews.length : 0
  const hasDiscount = Number(discountPercentage) > 0
  const basePrice = Number(price ?? 0)
  const discountedPrice = hasDiscount
    ? basePrice * (1 - Number(discountPercentage) / 100)
    : basePrice
  const shortDescription = description?.length > 148
    ? `${description.slice(0, 145)}...`
    : (description || 'No product description available yet.')
  const isOutOfStock = Number(stock ?? 0) <= 0

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.warn(`${title} is currently out of stock.`, {
        toastId: `stock-${product.id}`,
      })
      return
    }

    addToCart(product, 1)
    toast.success(`${title} added to cart.`, {
      toastId: `add-${product.id}`,
    })
    setJustAdded(true)
    window.setTimeout(() => {
      setJustAdded(false)
    }, 1200)
  }

  return (
    <Motion.article
      className="group overflow-hidden rounded-2xl border border-surface-0 bg-base shadow-soft transition hover:-translate-y-1 hover:border-blue/35"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
    >
      <div className="relative h-48 bg-mantle">
        <img
          src={imageSrc}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />

        <div className="absolute left-3 top-3 inline-flex rounded-full border border-surface-1 bg-base/90 px-2.5 py-1 text-xs font-semibold text-subtext-1 backdrop-blur-sm">
          {category}
        </div>

        <div className="absolute right-3 top-3 inline-flex rounded-full border border-surface-1 bg-base/90 px-2.5 py-1 text-xs font-semibold text-subtext-1 backdrop-blur-sm">
          {stockLabel(stock, availabilityStatus)}
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold leading-tight text-text">{title}</h3>
          <p className="text-sm font-medium text-subtext-0">{brand || 'No brand listed'}</p>
        </div>

        <p className="text-sm leading-relaxed text-subtext-1">{shortDescription}</p>

        <div className="flex flex-wrap items-center gap-3 text-xs text-subtext-0">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow/25 bg-yellow/10 px-2 py-1 font-semibold text-yellow">
            <FontAwesomeIcon icon={faStar} />
            {ratingValue.toFixed(1)}
          </span>

          <span>{reviewCount} reviews</span>

          {Array.isArray(tags) && tags.length > 0 && (
            <span className="inline-flex items-center gap-1.5 text-subtext-0">
              <FontAwesomeIcon icon={faTags} className="text-overlay-1" />
              {tags.slice(0, 2).join(' • ')}
            </span>
          )}
        </div>

        <div className="space-y-1.5 text-xs text-subtext-0">
          <p className="inline-flex items-center gap-1.5">
            <FontAwesomeIcon icon={faTruckFast} className="text-teal" />
            {shippingInformation || 'Shipping details available at checkout'}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <FontAwesomeIcon icon={faShieldHalved} className="text-sapphire" />
            {warrantyInformation || 'Standard warranty policy'}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <FontAwesomeIcon icon={faBoxOpen} className="text-overlay-1" />
            Min Qty: {minimumOrderQuantity || 1}
          </p>
        </div>

        <div className="flex items-end justify-between gap-2 border-t border-surface-0 pt-3">
          <div>
            <p className="text-xl font-extrabold text-mauve">{formatUsd(discountedPrice)}</p>
            {hasDiscount && (
              <p className="text-xs font-medium text-overlay-1">
                <span className="line-through">{formatUsd(basePrice)}</span>
                <span className="ml-2 rounded-full bg-green/15 px-2 py-0.5 text-green">
                  {Number(discountPercentage).toFixed(0)}% off
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
              isOutOfStock
                ? 'cursor-not-allowed border-surface-1 bg-mantle text-overlay-1'
                : justAdded
                  ? 'border-green/30 bg-green/15 text-green'
                  : 'border-surface-1 bg-mantle text-subtext-1 hover:border-blue/35 hover:text-blue'
            }`}
          >
            {justAdded && <FontAwesomeIcon icon={faCheck} className="text-xs" />}
            {isOutOfStock ? 'Out of Stock' : justAdded ? 'Added' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </Motion.article>
  )
}

export default ProductCard
