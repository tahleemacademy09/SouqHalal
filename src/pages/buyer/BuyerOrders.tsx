import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Package, Search, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type OrderRow = {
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
const statusClass = (status: string) => {
  if (['delivered', 'paid', 'confirmed'].includes(status)) return 'bg-emerald-50 text-emerald-700'
  if (['cancelled', 'failed', 'refunded'].includes(status)) return 'bg-red-50 text-red-700'
  if (['shipped', 'processing'].includes(status)) return 'bg-amber-50 text-amber-800'
  return 'bg-gray-100 text-gray-700'
}

export default function BuyerOrders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<OrderRow[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (!user) return
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      const { data, error: queryError } = await supabase
        .from('orders')
        .select('id,order_number,status,payment_status,total_amount,currency,created_at')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false })
      if (!active) return
      if (queryError) setError('Your orders could not be loaded. Please try again.')
      else setOrders((data ?? []) as OrderRow[])
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [user?.id])

  const visibleOrders = useMemo(() => orders.filter(order => {
    const matchesStatus = filter === 'all' || order.status === filter
    const matchesSearch = order.order_number.toLowerCase().includes(search.trim().toLowerCase())
    return matchesStatus && matchesSearch
  }), [orders, filter, search])

  const filters = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-1 text-xs uppercase tracking-widest text-muted">Your account</p><h1 className="font-serif text-3xl text-forest">My orders</h1><p className="mt-1 text-sm text-muted">Track purchases and view order details.</p></div>
        <Link to="/browse" className="inline-flex items-center gap-2 self-start text-sm font-medium text-emerald hover:underline">Continue shopping <ArrowRight size={16} /></Link>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order number" className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-3 text-sm outline-none focus:border-emerald" /></label>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="rounded-xl border border-gray-200 bg-white px-3 py-3 text-sm capitalize outline-none focus:border-emerald"><option value="all">All statuses</option>{filters.slice(1).map(item => <option key={item} value={item}>{item.replace(/_/g, ' ')}</option>)}</select>
      </div>

      {loading ? <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-muted">Loading your orders…</div>
      : error ? <div className="rounded-2xl border border-red-100 bg-white p-6 text-sm text-red-700">{error}</div>
      : visibleOrders.length === 0 ? <div className="rounded-2xl border border-gray-100 bg-white px-6 py-14 text-center"><div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-mint text-forest"><ShoppingBag size={23} /></div><h2 className="font-serif text-xl text-forest">{orders.length ? 'No matching orders' : 'No orders yet'}</h2><p className="mx-auto mt-2 max-w-sm text-sm text-muted">{orders.length ? 'Try another status or search term.' : 'Your purchases will appear here once an order has been placed.'}</p>{!orders.length && <Link to="/browse" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-emerald hover:underline">Browse products <ArrowRight size={16} /></Link>}</div>
      : <div className="space-y-3">{visibleOrders.map(order => <Link key={order.id} to={`/buyer/orders/${order.id}`} className="block rounded-2xl border border-gray-100 bg-white p-4 transition hover:border-emerald/40 sm:p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-start gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-mint text-forest"><Package size={19} /></div><div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">Order {order.order_number}</p><p className="mt-1 text-xs text-muted">{date(order.created_at)}</p></div></div><div className="text-right"><p className="text-sm font-semibold text-forest">{money(order.total_amount, order.currency)}</p><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(order.status)}`}>{order.status.replace(/_/g, ' ')}</span></div></div><div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3"><span className={`rounded-full px-2.5 py-1 text-xs capitalize ${statusClass(order.payment_status)}`}>Payment: {order.payment_status.replace(/_/g, ' ')}</span><span className="inline-flex items-center gap-1 text-xs font-medium text-emerald">View details <ArrowRight size={14} /></span></div></Link>)}</div>}
    </main>
  )
}
