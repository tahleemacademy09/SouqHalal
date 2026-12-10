import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Package, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useCart } from '@/context/CartContext'
import { supabase } from '@/lib/supabase'

type RecentOrder = { id: string; order_number: string; status: string; total_amount: number; currency: string; created_at: string }

const money = (value: number, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
const date = (value: string) => new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(value))

export default function BuyerDashboard() {
  const { user, profile } = useAuth()
  const { count: cartCount } = useCart()
  const [orders, setOrders] = useState<RecentOrder[]>([])
  const [wishlistCount, setWishlistCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    async function load() {
      setLoading(true)
      setError('')
      const [orderResult, wishlistResult] = await Promise.all([
        supabase.from('orders').select('id,order_number,status,total_amount,currency,created_at').eq('buyer_id', user!.id).order('created_at', { ascending: false }).limit(5),
        supabase.from('wishlists').select('id', { count: 'exact', head: true }).eq('user_id', user!.id),
      ])
      if (!active) return
      if (orderResult.error) setError('We could not load your recent orders. Please refresh and try again.')
      else setOrders((orderResult.data ?? []) as RecentOrder[])
      if (!wishlistResult.error) setWishlistCount(wishlistResult.count ?? 0)
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [user?.id])

  const firstName = profile?.display_name?.trim().split(/\s+/)[0] || profile?.full_name?.trim().split(/\s+/)[0] || 'there'

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
        <div><p className="text-xs uppercase tracking-widest text-muted mb-1">Buyer dashboard</p><h1 className="font-serif text-3xl text-forest">Assalamu alaikum, {firstName}</h1><p className="text-sm text-muted mt-1">Your SouqHalal shopping activity at a glance.</p></div>
        <Link to="/browse" className="btn btn-primary inline-flex items-center gap-2 self-start">Explore products <ArrowRight size={16} /></Link>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <Link to="/buyer/orders" className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-emerald/40 transition-colors"><div className="w-10 h-10 rounded-xl bg-mint text-forest grid place-items-center mb-3"><Package size={20} /></div><p className="text-sm text-muted">Recent orders</p><p className="font-serif text-2xl text-forest mt-1">{orders.length}</p></Link>
        <Link to="/buyer/wishlist" className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-emerald/40 transition-colors"><div className="w-10 h-10 rounded-xl bg-mint text-forest grid place-items-center mb-3"><Heart size={20} /></div><p className="text-sm text-muted">Saved products</p><p className="font-serif text-2xl text-forest mt-1">{wishlistCount}</p></Link>
        <Link to="/cart" className="bg-white border border-gray-100 rounded-2xl p-5 hover:border-emerald/40 transition-colors"><div className="w-10 h-10 rounded-xl bg-mint text-forest grid place-items-center mb-3"><ShoppingBag size={20} /></div><p className="text-sm text-muted">Items in cart</p><p className="font-serif text-2xl text-forest mt-1">{cartCount}</p></Link>
      </section>

      <section className="bg-white border border-gray-100 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-100"><div><h2 className="font-serif text-xl text-forest">Recent orders</h2><p className="text-xs text-muted mt-1">Your latest purchases</p></div><Link to="/buyer/orders" className="text-sm text-emerald hover:underline">View all</Link></div>
        {loading ? <p className="p-6 text-sm text-muted">Loading your activity…</p> : error ? <p className="p-6 text-sm text-red-600">{error}</p> : orders.length === 0 ? <div className="p-8 text-center"><Package className="mx-auto text-sage mb-3" size={28} /><p className="font-medium text-forest">No orders yet</p><p className="text-sm text-muted mt-1 mb-4">When you place an order, it will appear here.</p><Link to="/browse" className="text-sm text-emerald hover:underline">Start exploring</Link></div> : <div className="divide-y divide-gray-100">{orders.map(order => <div key={order.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-medium text-ink">Order {order.order_number}</p><p className="text-xs text-muted mt-1">{date(order.created_at)}</p></div><div className="flex items-center gap-3"><span className="text-xs capitalize rounded-full bg-mint px-3 py-1 text-forest">{order.status.replace(/_/g, ' ')}</span><span className="text-sm font-semibold text-forest">{money(order.total_amount, order.currency)}</span></div></div>)}</div>}
      </section>
    </main>
  )
}
