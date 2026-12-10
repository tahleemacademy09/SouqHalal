import { useEffect, useMemo, useState } from 'react'
import { Package, Search, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type SellerOrder = {
  id: string
  order_number: string
  status: string
  payment_status: string
  total_amount: number
  currency: string
  created_at: string
}

const money = (value: number, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value || 0))
const date = (value: string) => new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
const statusClass = (status: string) => ['delivered', 'paid', 'confirmed'].includes(status) ? 'bg-emerald-50 text-emerald-700' : ['cancelled', 'failed', 'refunded'].includes(status) ? 'bg-red-50 text-red-700' : ['shipped', 'processing'].includes(status) ? 'bg-amber-50 text-amber-800' : 'bg-gray-100 text-gray-700'

export default function SellerOrders() {
  const { sellerProfile } = useAuth()
  const [orders, setOrders] = useState<SellerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!sellerProfile?.id) return
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      const { data, error: queryError } = await supabase
        .from('orders')
        .select('id,order_number,status,payment_status,total_amount,currency,created_at')
        .eq('seller_id', sellerProfile.id)
        .order('created_at', { ascending: false })
      if (!active) return
      if (queryError) setError('Orders could not be loaded. Please refresh and try again.')
      else setOrders((data ?? []) as SellerOrder[])
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [sellerProfile?.id])

  const visible = useMemo(() => orders.filter(order =>
    (status === 'all' || order.status === status) &&
    order.order_number.toLowerCase().includes(search.trim().toLowerCase())
  ), [orders, status, search])

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6"><p className="mb-1 text-xs uppercase tracking-widest text-muted">Seller workspace</p><h1 className="font-serif text-3xl text-forest">Orders</h1><p className="mt-1 text-sm text-muted">Orders placed for products in your store.</p></div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order number" className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald" /></label>
        <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm capitalize outline-none focus:border-emerald"><option value="all">All statuses</option>{['pending','confirmed','processing','shipped','delivered','cancelled','refunded'].map(value => <option key={value} value={value}>{value.replace(/_/g, ' ')}</option>)}</select>
      </div>
      {loading ? <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-muted">Loading orders…</div>
      : error ? <div className="rounded-2xl border border-red-100 bg-white p-6 text-sm text-red-700">{error}</div>
      : visible.length === 0 ? <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><ShoppingBag size={23} /></div><h2 className="font-serif text-xl text-forest">{orders.length ? 'No matching orders' : 'No orders received yet'}</h2><p className="mt-2 text-sm text-muted">{orders.length ? 'Try another status or search term.' : 'New customer orders for your store will appear here.'}</p></div>
      : <div className="space-y-3">{visible.map(order => <article key={order.id} className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-mint text-forest"><Package size={19} /></div><div><p className="text-sm font-semibold text-ink">Order {order.order_number}</p><p className="mt-1 text-xs text-muted">{date(order.created_at)}</p></div></div><div className="text-right"><p className="text-sm font-semibold text-forest">{money(order.total_amount, order.currency)}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(order.status)}`}>{order.status.replace(/_/g, ' ')}</span></div></div><div className="mt-4 border-t border-gray-100 pt-3"><span className={`rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(order.payment_status)}`}>Payment: {order.payment_status.replace(/_/g, ' ')}</span></div></article>)}</div>}
    </main>
  )
}
