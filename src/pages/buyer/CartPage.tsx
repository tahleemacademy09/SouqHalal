import { Link } from 'react-router-dom'
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'

function money(amount: number, currency = 'NGN') {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

export default function CartPage() {
  const { user } = useAuth()
  const { items, count, total, loading, updateQty, removeItem } = useCart()

  if (!user) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-mint mx-auto grid place-items-center text-forest mb-5">
          <ShoppingBag size={28} />
        </div>
        <h1 className="font-serif text-3xl text-forest mb-2">Your cart is waiting</h1>
        <p className="text-muted mb-6">Sign in to keep your shopping cart connected to your account.</p>
        <Link to="/auth/login?redirect=/cart" className="btn btn-primary inline-flex">Sign in to continue</Link>
        <p className="mt-4 text-sm"><Link to="/browse" className="text-emerald hover:underline">Continue browsing</Link></p>
      </main>
    )
  }

  if (loading) {
    return <main className="max-w-5xl mx-auto px-4 py-16 text-center text-muted">Loading your cart…</main>
  }

  if (!items.length) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-mint mx-auto grid place-items-center text-forest mb-5">
          <ShoppingBag size={28} />
        </div>
        <h1 className="font-serif text-3xl text-forest mb-2">Your cart is empty</h1>
        <p className="text-muted mb-6">Discover products from independent halal businesses across Nigeria.</p>
        <Link to="/browse" className="btn btn-primary inline-flex">Explore the marketplace</Link>
      </main>
    )
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-end justify-between gap-3 mb-7">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted mb-1">Your shopping bag</p>
          <h1 className="font-serif text-3xl text-forest">Shopping cart</h1>
        </div>
        <span className="text-sm text-muted">{count} {count === 1 ? 'item' : 'items'}</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6 items-start">
        <section className="space-y-3">
          {items.map((item) => {
            const product = item.products
            const image = product?.product_images?.find((photo) => photo.is_primary)?.url ?? product?.product_images?.[0]?.url
            const unitPrice = (product?.price ?? 0) + (item.product_variants?.price_delta ?? 0)
            const available = item.product_variants?.quantity ?? product?.quantity ?? 0
            return (
              <article key={item.id} className="bg-white border border-gray-100 rounded-2xl p-3 sm:p-4 flex gap-3 sm:gap-4">
                <Link to={product?.slug ? `/product/${product.slug}` : '/browse'} className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-mint overflow-hidden shrink-0">
                  {image ? <img src={image} alt={product?.title ?? 'Product'} className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-xs text-muted">No image</div>}
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link to={product?.slug ? `/product/${product.slug}` : '/browse'} className="font-medium text-ink hover:text-forest line-clamp-2">{product?.title ?? 'Unavailable product'}</Link>
                      {item.product_variants && <p className="text-xs text-muted mt-1">{item.product_variants.variant_name}: {item.product_variants.variant_value}</p>}
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 text-muted hover:text-red-600" aria-label="Remove item"><Trash2 size={17} /></button>
                  </div>
                  <p className="font-semibold text-forest mt-2">{money(unitPrice, product?.currency)}</p>
                  <div className="flex items-center justify-between gap-2 mt-3">
                    <div className="inline-flex items-center border border-gray-200 rounded-full">
                      <button onClick={() => updateQty(item.id, item.quantity - 1)} className="p-2 text-forest" aria-label="Decrease quantity"><Minus size={14} /></button>
                      <span className="min-w-7 text-center text-sm tabular-nums">{item.quantity}</span>
                      <button onClick={() => updateQty(item.id, Math.min(item.quantity + 1, available))} disabled={item.quantity >= available} className="p-2 text-forest disabled:opacity-30" aria-label="Increase quantity"><Plus size={14} /></button>
                    </div>
                    <span className="text-sm font-semibold text-ink">{money(unitPrice * item.quantity, product?.currency)}</span>
                  </div>
                  {item.quantity > available && <p className="text-xs text-red-600 mt-2">Quantity exceeds current stock. Please reduce it.</p>}
                </div>
              </article>
            )
          })}
          <Link to="/browse" className="inline-flex items-center gap-2 text-sm text-emerald hover:underline pt-2">Continue shopping <ArrowRight size={15} /></Link>
        </section>

        <aside className="bg-cream rounded-2xl p-5 lg:sticky lg:top-24">
          <h2 className="font-serif text-xl text-forest mb-4">Order summary</h2>
          <div className="flex justify-between text-sm text-muted mb-3"><span>Subtotal ({count} items)</span><span>{money(total)}</span></div>
          <div className="flex justify-between text-sm text-muted mb-4"><span>Delivery</span><span>Calculated at checkout</span></div>
          <div className="border-t border-forest/10 pt-4 flex justify-between font-semibold text-forest"><span>Subtotal</span><span>{money(total)}</span></div>
          <Link to="/buyer/checkout" className="mt-5 w-full btn btn-primary flex items-center justify-center gap-2">Continue to checkout <ArrowRight size={16} /></Link>
          <p className="text-xs text-muted leading-relaxed mt-3">Final delivery costs and payment will be confirmed through the secure checkout process.</p>
        </aside>
      </div>
    </main>
  )
}
