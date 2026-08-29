import { Link } from 'react-router-dom'
import { Heart, MapPin, ShieldCheck } from 'lucide-react'
import type { ProductWithSeller } from '@/types/database'

interface ProductCardProps {
  product: ProductWithSeller
  isWishlisted?: boolean
  onToggleWishlist?: (productId: string) => void
}

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency || 'NGN',
    maximumFractionDigits: 0,
  }).format(price)
}

export default function ProductCard({ product, isWishlisted, onToggleWishlist }: ProductCardProps) {
  const primaryImage =
    product.product_images?.find((img) => img.is_primary)?.url ??
    product.product_images?.[0]?.url ??
    null

  return (
    <div className="group relative bg-cream rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition-shadow duration-300">
      <Link to={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square bg-mint overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={product.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-sage text-sm">
              No image
            </div>
          )}

          {product.is_halal_certified && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-forest/90 text-cream text-xs px-2 py-1 rounded-full">
              <ShieldCheck size={12} />
              <span>Halal</span>
            </div>
          )}

          {product.compare_price && product.compare_price > product.price && (
            <div className="absolute top-2 right-2 bg-gold text-cream text-xs font-semibold px-2 py-1 rounded-full">
              -{Math.round(100 - (product.price / product.compare_price) * 100)}%
            </div>
          )}
        </div>

        <div className="p-3">
          <p className="text-xs text-muted mb-1 flex items-center gap-1">
            <span>{product.categories?.icon_emoji}</span>
            <span>{product.seller_profiles?.business_name}</span>
          </p>

          <h3 className="font-medium text-ink text-sm leading-snug line-clamp-2 mb-1.5">
            {product.title}
          </h3>

          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="font-serif font-semibold text-forest">
                {formatPrice(product.price, product.currency)}
              </span>
              {product.compare_price && product.compare_price > product.price && (
                <span className="text-xs text-muted line-through">
                  {formatPrice(product.compare_price, product.currency)}
                </span>
              )}
            </div>
          </div>

          {product.seller_profiles?.city && (
            <p className="text-xs text-muted mt-1.5 flex items-center gap-1">
              <MapPin size={11} />
              {product.seller_profiles.city}
            </p>
          )}
        </div>
      </Link>

      {onToggleWishlist && (
        <button
          onClick={(e) => {
            e.preventDefault()
            onToggleWishlist(product.id)
          }}
          className="absolute top-2 right-2 bg-cream/90 hover:bg-cream rounded-full p-1.5 shadow-soft transition-colors"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart
            size={16}
            className={isWishlisted ? 'fill-gold text-gold' : 'text-muted'}
          />
        </button>
      )}
    </div>
  )
}
