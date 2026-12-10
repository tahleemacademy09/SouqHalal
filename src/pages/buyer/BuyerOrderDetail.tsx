import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Package, Truck } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type OrderRecord = {
  id: string
  order_number: string
  buyer_id: string
  status: string
  payment_status: string
  subtotal: number
  delivery_fee: number
  discount_amount: number
  total_amount: number
  currency: string
  delivery_method: string | null
  delivery_address: Record<string, string> | null
  delivery_note: string | null
  expected_by: string | null
  shipped_at: string | null
  delivered_at: string | null
  tracking_number: string | null
  buyer_note: string | null
  created_at: string
}
type ItemRecord = {
  id: string
  quantity: number
  unit_price: number
  total_price: number
  product_snapshot: Record<string, unknown> | null
  products: { title: string; slug: string } | null
}

const money = (value: number, currency = 'NGN') => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value || 0))
const date = (value: string | null) => value ? new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : 'Not available'
const human = (value: string) => value.replace(/_/g, ' ')
const pill = (value: string) => ['delivered', 'paid', 'confirmed'].includes(value) ? 'bg-emerald-50 text-emerald-700' : ['cancelled', 'failed', 'refunded'].includes(value) ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'

export default function BuyerOrderDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [order, setOrder] = useState<OrderRecord | null>(null)
  const [items, setItems] = useState<ItemRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user || !id) return
    let active = true
    const load = async () => {
      setLoading(true)
      setError('')
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .eq('buyer_id', user.id)
        .maybeSingle()
      if (!active) return
      if (orderError || !orderData) {
        setError('This order could not be found in your account.')
        setOrder(null)
        setItems([])
        setLoading(false)
        return
      }
      const { data: itemData, error: itemError } = await supabase
        .from('order_items')
        .select('id,quantity,unit_price,total_price,product_snapshot,products(title,slug)')
        .eq('order_id', id)
      if (!active) return
      if (itemError) setError('The order was found, but its items could not be loaded.')
      setOrder(orderData as OrderRecord)
      setItems((itemData ?? []) as unknown as ItemRecord[])
      setLoading(false)
    }
    void load()
    return () => { active = false }
  }, [user?.id, id])

  if (loading) return <main className="mx-auto max-w-4xl p-6 text-sm text-muted">Loading order details…</main>
  if (error && !order) return <main className="mx-auto max-w-4xl p-4 sm:p-6"><Link to="/buyer/orders" className="mb-5 inline-flex items-center gap-2 text-sm text-emerald"><ArrowLeft size={16} /> Back to orders</Link><div className="rounded-2xl border border-red-100 bg-white p-6 text-sm text-red-700">{error}</div></main>
  if (!order) return null

  const address = order.delivery_address ? Object.values(order.delivery_address).filter(Boolean).join(', ') : ''

  return (
    <main className="mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <Link to="/buyer/orders" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-emerald hover:underline"><ArrowLeft size={16} /> Back to orders</Link>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-xs uppercase tracking-widest text-muted">Order details</p><h1 className="mt-1 font-serif text-2xl text-forest sm:text-3xl">Order {order.order_number}</h1><p className="mt-1 text-sm text-muted">Placed {date(order.created_at)}</p></div><div className="flex flex-wrap gap-2"><span className={`rounded-full px-3 py-1.5 text-xs capitalize ${pill(order.status)}`}>{human(order.status)}</span><span className={`rounded-full px-3 py-1.5 text-xs capitalize ${pill(order.payment_status)}`}>{human(order.payment_status)}</span></div></div>

      {error && <p className="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}
      <section className="mb-4 rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"><div className="mb-4 flex items-center gap-2"><Package size={18} className="text-emerald" /><h2 className="font-serif text-lg text-forest">Items in this order</h2></div>{items.length ? <div className="divide-y divide-gray-100">{items.map(item => { const snapshotTitle = typeof item.product_snapshot?.title === 'string' ? item.product_snapshot.title : null; const title = item.products?.title || snapshotTitle || 'Product'; return <div key={item.id} className="flex items-start justify-between gap-3 py-4 first:pt-0 last:pb-0"><div className="min-w-0"><p className="text-sm font-medium text-ink">{title}</p><p className="mt-1 text-xs text-muted">Qty {item.quantity} · {money(item.unit_price, order.currency)} each</p></div><p className="shrink-0 text-sm font-semibold text-forest">{money(item.total_price, order.currency)}</p></div>})}</div> : <p className="text-sm text-muted">No item details are available for this order.</p>}</section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"><div className="mb-3 flex items-center gap-2"><Truck size={18} className="text-emerald" /><h2 className="font-serif text-lg text-forest">Delivery</h2></div><p className="text-sm capitalize text-ink">{order.delivery_method ? human(order.delivery_method) : 'Not specified'}</p>{address && <div className="mt-3 flex gap-2 text-sm text-muted"><MapPin size={16} className="mt-0.5 shrink-0" /><span>{address}</span></div>}{order.delivery_note && <p className="mt-3 text-sm text-muted">{order.delivery_note}</p>}{order.tracking_number && <p className="mt-3 text-sm text-ink">Tracking: <span className="font-medium">{order.tracking_number}</span></p>}<p className="mt-3 text-xs text-muted">Expected by: {date(order.expected_by)}</p>{order.shipped_at && <p className="mt-1 text-xs text-muted">Shipped: {date(order.shipped_at)}</p>}{order.delivered_at && <p className="mt-1 text-xs text-muted">Delivered: {date(order.delivered_at)}</p>}</section>
        <section className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5"><h2 className="mb-4 font-serif text-lg text-forest">Payment summary</h2><div className="space-y-2 text-sm"><div className="flex justify-between gap-3 text-muted"><span>Subtotal</span><span>{money(order.subtotal, order.currency)}</span></div><div className="flex justify-between gap-3 text-muted"><span>Delivery</span><span>{money(order.delivery_fee, order.currency)}</span></div><div className="flex justify-between gap-3 text-muted"><span>Discount</span><span>−{money(order.discount_amount, order.currency)}</span></div><div className="mt-3 flex justify-between gap-3 border-t border-gray-100 pt-3 font-semibold text-forest"><span>Total</span><span>{money(order.total_amount, order.currency)}</span></div></div></section>
      </div>
      {order.buyer_note && <section className="mt-4 rounded-2xl border border-gray-100 bg-white p-4"><h2 className="text-sm font-semibold text-forest">Your note</h2><p className="mt-1 text-sm text-muted">{order.buyer_note}</p></section>}
    </main>
  )
}
