import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Loader2, MapPin, ShieldCheck, Heart, MessageCircle, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import type { ProductWithSeller } from '@/types/database'
import toast from 'react-hot-toast'

function formatPrice(price: number, currency: string) {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: currency || 'NGN',
    maximumFractionDigits: 0,
  }).format(price)
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addItem } = useCart()

  const [product, setProduct] = useState<ProductWithSeller | null>(null)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [addingToCart, setAddingToCart] = useState(false)
  const [addedMessage, setAddedMessage] = useState(false)

  useEffect(() => {
    if (!slug) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setNotFound(false)

      const { data, error } = await supabase
        .from('products')
        .select(
          `*, seller_profiles!inner(business_name, slug, verification_status, city, whatsapp_number), categories!products_category_id_fkey(name, slug, icon_emoji), product_images(*)`
        )
        .eq('slug', slug)
        .eq('status', 'active')
        .maybeSingle()

      if (cancelled) return

      if (error || !data) {
        setNotFound(true)
        setLoading(false)
        return
      }

      setProduct(data as unknown as ProductWithSeller)
      setLoading(false)

    }

    load()
    return () => { cancelled = true }
  }, [slug])

  useEffect(() => {
    if (!user || !product) return
    supabase
      .from('wishlists')
      .select('id')
      .eq('user_id', user.id)
      .eq('product_id', product.id)
      .maybeSingle()
      .then(({ data }) => setIsWishlisted(!!data))
  }, [user, product])

  async function handleAddToCart() {
    if (!user) {
      navigate('/auth/login?redirect=/cart')
      return
    }
    if (!product) return
    setAddingToCart(true)
    try {
      await addItem(product.id)
      setAddedMessage(true)
      window.setTimeout(() => setAddedMessage(false), 2000)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not add this item to your cart.')
    } finally {
      setAddingToCart(false)
    }
  }

  async function handleToggleWishlist() {
    if (!user) {
      navigate('/login')
      return
    }
    if (!product) return

    if (isWishlisted) {
      const { error } = await supabase.from('wishlists').delete().eq('user_id', user.id).eq('product_id', product.id)
      if (error) { toast.error(error.message); return }
      setIsWishlisted(false)
    } else {
      const { error } = await supabase.from('wishlists').insert({ user_id: user.id, product_id: product.id })
      if (error) { toast.error(error.message); return }
      setIsWishlisted(true)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-forest" size={28} />
      </div>
    )
  }

  if (notFound || !product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="font-serif text-xl text-forest mb-2">Product not found</p>
        <Link to="/browse" className="text-emerald text-sm underline">
          Browse all products instead
        </Link>
      </div>
    )
  }

  const images = product.product_images?.length
    ? [...product.product_images].sort((a, b) => a.sort_order - b.sort_order)
    : []
  const activeImage = images[activeImageIdx]?.url

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1 text-xs text-muted mb-4 flex-wrap">
        <Link to="/browse" className="hover:text-forest">Browse</Link>
        <ChevronRight size={12} />
        <Link to={`/category/${product.categories?.slug}`} className="hover:text-forest">
          {product.categories?.name}
        </Link>
        <ChevronRight size={12} />
        <span className="text-forest line-clamp-1">{product.title}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Image gallery */}
        <div>
          <div className="aspect-square bg-mint rounded-2xl overflow-hidden mb-3">
            {activeImage ? (
              <img src={activeImage} alt={product.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sage text-sm">
                No image available
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                    idx === activeImageIdx ? 'border-forest' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between gap-3 mb-1">
            <h1 className="font-serif text-2xl text-forest leading-tight">{product.title}</h1>
            <button
              onClick={handleToggleWishlist}
              className="shrink-0 bg-mint hover:bg-sage/40 rounded-full p-2.5 transition-colors"
              aria-label="Toggle wishlist"
            >
              <Heart size={20} className={isWishlisted ? 'fill-gold text-gold' : 'text-forest'} />
            </button>
          </div>

          <Link
            to={`/seller/${product.seller_profiles?.slug}`}
            className="text-sm text-emerald hover:underline"
          >
            {product.seller_profiles?.business_name}
          </Link>

          {product.is_halal_certified && (
            <div className="inline-flex items-center gap-1 bg-forest/10 text-forest text-xs font-medium px-2.5 py-1 rounded-full mt-3 ml-2">
              <ShieldCheck size={12} />
              Halal Certified
            </div>
          )}

          <div className="flex items-baseline gap-2 mt-4">
            <span className="font-serif text-3xl font-semibold text-forest">
              {formatPrice(product.price, product.currency)}
            </span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="text-muted line-through text-lg">
                {formatPrice(product.compare_price, product.currency)}
              </span>
            )}
          </div>

          {product.seller_profiles?.city && (
            <p className="text-sm text-muted mt-1.5 flex items-center gap-1">
              <MapPin size={13} />
              {product.seller_profiles.city}
            </p>
          )}

          {product.description && (
            <p className="text-ink-soft text-sm leading-relaxed mt-4 whitespace-pre-line">
              {product.description}
            </p>
          )}

          <div className="flex gap-3 mt-6">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.quantity === 0}
              className="flex-1 bg-forest text-cream font-medium py-3 rounded-2xl hover:bg-emerald transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {addingToCart && <Loader2 className="animate-spin" size={16} />}
              {product.quantity === 0
                ? 'Out of stock'
                : addedMessage
                ? 'Added ✓'
                : 'Add to cart'}
            </button>

            {product.seller_profiles?.whatsapp_number && (
              <a
                href={`https://wa.me/${product.seller_profiles.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(
                  `Hi, I'm interested in "${product.title}" on SouqHalal`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 border border-forest text-forest rounded-2xl px-4 py-3 hover:bg-mint transition-colors flex items-center gap-2"
              >
                <MessageCircle size={18} />
              </a>
            )}
          </div>

          {product.quantity > 0 && product.quantity <= product.low_stock_alert && (
            <p className="text-xs text-gold mt-2">Only {product.quantity} left in stock</p>
          )}
        </div>
      </div>
    </div>
  )
}
