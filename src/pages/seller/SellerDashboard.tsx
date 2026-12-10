import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Package, Plus, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type RecentOrder = { id: string; order_number: string; status: string; total_amount: number; created_at: string }
const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export default function SellerDashboard() {
  const { profile, sellerProfile } = useAuth()
  const [productCount, setProductCount] = useState(0)
  const [activeCount, setActiveCount] = useState(0)
  const [orders, setOrders] = useState<RecentOrder[]>([])
  const [orderCount, setOrderCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!sellerProfile?.id) { setLoading(false); return }
    let active = true
    async function load() {
      setLoading(true)
      const [products, activeProducts, orderRows] = await Promise.all([
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('seller_id', sellerProfile!.id),
        supabase.from('products').select('id', { count: 'exact', head: true }).eq('seller_id', sellerProfile!.id).eq('status', 'active'),
        supabase.from('orders').select('id,order_number,status,total_amount,created_at', { count: 'exact' }).eq('seller_id', sellerProfile!.id).order('created_at', { ascending: false }).limit(5),
      ])
      if (!active) return
      if (products.error || activeProducts.error || orderRows.error) setError('Some seller statistics could not be loaded. Please refresh.')
      setProductCount(products.count ?? 0)
      setActiveCount(activeProducts.count ?? 0)
      setOrders((orderRows.data ?? []) as RecentOrder[])
      setOrderCount(orderRows.count ?? 0)
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [sellerProfile?.id])

  const firstName = profile?.display_name?.trim().split(/\s+/)[0] || profile?.full_name?.trim().split(/\s+/)[0] || 'Seller'
  const verification = sellerProfile?.verification_status ?? 'pending'

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7"><div><p className="text-xs uppercase tracking-widest text-muted mb-1">Seller centre</p><h1 className="font-serif text-3xl text-forest">Welcome, {firstName}</h1><p className="text-sm text-muted mt-1">{sellerProfile?.business_name ?? 'Manage your SouqHalal store'}</p></div><Link to="/seller/products/new" className="btn btn-primary inline-flex items-center gap-2 self-start"><Plus size={16} /> Add product</Link></div>

      <div className="rounded-2xl bg-forest text-cream p-5 sm:p-6 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div><div className="flex items-center gap-2 text-gold-light text-sm mb-2"><BadgeCheck size={17} /> Store verification</div><p className="font-serif text-2xl capitalize">{verification.replace(/_/g, ' ')}</p><p className="text-xs text-white/60 mt-1">{verification === 'verified' ? 'Your store is verified.' : 'Complete your store information and submit it for review.'}</p></div><Link to="/seller/verification" className="text-sm border border-white/25 rounded-xl px-4 py-2 hover:bg-white/10">View verification</Link></div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
        <Link to="/seller/products" className="bg-white border border-gray-100 rounded-2xl p-5"><div className="w-10 h-10 rounded-xl bg-mint text-forest grid place-items-center mb-3"><Package size={20} /></div><p className="text-sm text-muted">All products</p><p className="font-serif text-2xl text-forest mt-1">{loading ? '—' : productCount}</p><p className="text-xs text-muted mt-1">{activeCount} active listings</p></Link>
        <Link to="/seller/orders" className="bg-white border border-gray-100 rounded-2xl p-5"><div className="w-10 h-10 rounded-xl bg-mint text-forest grid place-items-center mb-3"><ShoppingBag size={20} /></div><p className="text-sm text-muted">Orders received</p><p className="font-serif text-2xl text-forest mt-1">{loading ? '—' : orderCount}</p></Link>
        <div className="bg-white border border-gray-100 rounded-2xl p-5"><p className="text-sm text-muted">Recorded store revenue</p><p className="font-serif text-2xl text-forest mt-4">{money(sellerProfile?.total_revenue ?? 0)}</p><p className="text-xs text-muted mt-1">Reported by the marketplace</p></div>
      </section>

      <section className="bg-white border border-gray-100 rounded-2xl overflow-hidden"><div className="flex items-center justify-between p-5 border-b border-gray-100"><div><h2 className="font-serif text-xl text-forest">Latest orders</h2><p className="text-xs text-muted mt-1">Recent customer activity</p></div><Link to="/seller/orders" className="text-sm text-emerald hover:underline inline-flex items-center gap-1">All orders <ArrowRight size={14} /></Link></div>{loading ? <p className="p-6 text-sm text-muted">Loading store activity…</p> : error ? <p className="p-6 text-sm text-red-600">{error}</p> : orders.length === 0 ? <div className="p-8 text-center"><ShoppingBag className="mx-auto text-sage mb-3" size={28} /><p className="font-medium text-forest">No orders yet</p><p className="text-sm text-muted mt-1">Orders from customers will appear here.</p></div> : <div className="divide-y divide-gray-100">{orders.map(order => <div key={order.id} className="p-4 sm:px-5 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-medium text-ink">{order.order_number}</p><p className="text-xs text-muted mt-1">{new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium' }).format(new Date(order.created_at))}</p></div><div className="flex items-center gap-3"><span className="text-xs capitalize rounded-full bg-mint px-3 py-1 text-forest">{order.status.replace(/_/g, ' ')}</span><span className="text-sm font-semibold text-forest">{money(order.total_amount)}</span></div></div>)}</div>}</section>
    </main>
  )
}
