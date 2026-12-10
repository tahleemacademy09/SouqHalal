import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type EditableProduct = { id: string; title: string; description: string | null; price: number; quantity: number; status: 'draft' | 'active' | 'paused' | 'sold_out' | 'archived' }

export default function SellerProductEdit() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { sellerProfile } = useAuth()
  const [product, setProduct] = useState<EditableProduct | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('')
  const [status, setStatus] = useState<EditableProduct['status']>('draft')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id || !sellerProfile?.id) return
    let active = true
    supabase.from('products').select('id,title,description,price,quantity,status').eq('id', id).eq('seller_id', sellerProfile.id).maybeSingle().then(({ data, error }) => {
      if (!active) return
      if (error || !data) { toast.error('Product not found or you do not have access to it.'); navigate('/seller/products', { replace: true }); return }
      const row = data as EditableProduct
      setProduct(row); setTitle(row.title); setDescription(row.description ?? ''); setPrice(String(row.price)); setQuantity(String(row.quantity)); setStatus(row.status)
      setLoading(false)
    })
    return () => { active = false }
  }, [id, sellerProfile?.id, navigate])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!product || !sellerProfile?.id) return
    const amount = Number(price)
    const stock = Number(quantity)
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0 || !Number.isInteger(stock) || stock < 0) { toast.error('Check the title, price and stock quantity.'); return }
    setSaving(true)
    const { error } = await supabase.from('products').update({
      title: title.trim(),
      description: description.trim() || null,
      price: amount,
      quantity: stock,
      status,
    }).eq('id', product.id).eq('seller_id', sellerProfile.id)
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success('Product updated.')
    navigate('/seller/products')
  }

  if (loading) return <main className="p-8 text-center text-sm text-muted">Loading product…</main>
  if (!product) return null

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <Link to="/seller/products" className="inline-flex items-center gap-2 text-sm text-emerald hover:underline mb-5"><ArrowLeft size={16} /> Back to products</Link>
      <p className="text-xs uppercase tracking-widest text-muted mb-1">Seller centre</p><h1 className="font-serif text-3xl text-forest mb-7">Edit product</h1>
      <form onSubmit={submit} className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-7 space-y-5">
        <div><label className="label" htmlFor="edit-title">Product title</label><input id="edit-title" value={title} onChange={event => setTitle(event.target.value)} required maxLength={120} className="input w-full" /></div>
        <div><label className="label" htmlFor="edit-description">Description</label><textarea id="edit-description" value={description} onChange={event => setDescription(event.target.value)} rows={5} maxLength={5000} className="input w-full resize-y" /></div>
        <div className="grid sm:grid-cols-2 gap-4"><div><label className="label" htmlFor="edit-price">Price (NGN)</label><input id="edit-price" type="number" min="1" step="1" value={price} onChange={event => setPrice(event.target.value)} required className="input w-full" /></div><div><label className="label" htmlFor="edit-quantity">Stock quantity</label><input id="edit-quantity" type="number" min="0" step="1" value={quantity} onChange={event => setQuantity(event.target.value)} required className="input w-full" /></div></div>
        <div><label className="label" htmlFor="edit-status">Listing status</label><select id="edit-status" value={status} onChange={event => setStatus(event.target.value as EditableProduct['status'])} className="input w-full"><option value="draft">Draft</option><option value="active">Active</option><option value="paused">Paused</option><option value="archived">Archived</option></select><p className="text-xs text-muted mt-1">Marketplace-controlled halal certification and featured status cannot be edited here.</p></div>
        <button type="submit" disabled={saving} className="btn btn-primary w-full flex items-center justify-center gap-2">{saving && <Loader2 size={16} className="animate-spin" />} Save changes</button>
      </form>
    </main>
  )
}
