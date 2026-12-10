import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'
import type { Category } from '@/types/database'

export default function SellerProductNew() {
  const navigate = useNavigate()
  const { sellerProfile } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [deliveryMethod, setDeliveryMethod] = useState<'delivery' | 'pickup' | 'both'>('delivery')

  useEffect(() => {
    let active = true
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order').then(({ data, error }) => {
      if (!active) return
      if (error) toast.error('Could not load product categories.')
      const rows = (data ?? []) as Category[]
      setCategories(rows)
      if (rows[0]) setCategoryId(rows[0].id)
      setLoadingCategories(false)
    })
    return () => { active = false }
  }, [])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    if (!sellerProfile?.id) { toast.error('Your seller profile is not ready. Complete seller onboarding first.'); return }
    const amount = Number(price)
    const stock = Number(quantity)
    if (!title.trim() || !categoryId || !Number.isFinite(amount) || amount <= 0 || !Number.isInteger(stock) || stock < 0) {
      toast.error('Enter a title, category, valid price and whole-number stock quantity.')
      return
    }
    const slugBase = title.trim().toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
    const slug = `${slugBase || 'product'}-${Date.now().toString(36)}`
    setSaving(true)
    const { error } = await supabase.from('products').insert({
      seller_id: sellerProfile.id,
      category_id: categoryId,
      title: title.trim(),
      slug,
      description: description.trim() || null,
      price: amount,
      currency: 'NGN',
      quantity: stock,
      track_quantity: true,
      condition: 'new',
      delivery_method: deliveryMethod,
      status: 'draft',
    })
    setSaving(false)
    if (error) { toast.error(error.message); return }
    toast.success('Product saved as a draft. Add photos and review the listing before publishing.')
    navigate('/seller/products')
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto">
      <Link to="/seller/products" className="inline-flex items-center gap-2 text-sm text-emerald hover:underline mb-5"><ArrowLeft size={16} /> Back to products</Link>
      <p className="text-xs uppercase tracking-widest text-muted mb-1">Seller centre</p><h1 className="font-serif text-3xl text-forest mb-2">Add a product</h1><p className="text-sm text-muted mb-7">Create a draft listing. It will not be published until you review and activate it.</p>
      <form onSubmit={submit} className="bg-white border border-gray-100 rounded-2xl p-5 sm:p-7 space-y-5">
        <div><label className="label" htmlFor="product-title">Product title</label><input id="product-title" value={title} onChange={event => setTitle(event.target.value)} required maxLength={120} placeholder="e.g. Premium Nigerian dates" className="input w-full" /></div>
        <div><label className="label" htmlFor="product-category">Category</label><select id="product-category" value={categoryId} onChange={event => setCategoryId(event.target.value)} required disabled={loadingCategories || !categories.length} className="input w-full"><option value="">{loadingCategories ? 'Loading categories…' : 'Select a category'}</option>{categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select>{!loadingCategories && !categories.length && <p className="text-xs text-red-600 mt-1">No active categories are available. Ask an administrator to configure categories.</p>}</div>
        <div><label className="label" htmlFor="product-description">Description</label><textarea id="product-description" value={description} onChange={event => setDescription(event.target.value)} rows={5} maxLength={5000} placeholder="Describe the product accurately, including size, ingredients or condition." className="input w-full resize-y" /></div>
        <div className="grid sm:grid-cols-2 gap-4"><div><label className="label" htmlFor="product-price">Price (NGN)</label><input id="product-price" type="number" min="1" step="1" value={price} onChange={event => setPrice(event.target.value)} required placeholder="25000" className="input w-full" /></div><div><label className="label" htmlFor="product-quantity">Available stock</label><input id="product-quantity" type="number" min="0" step="1" value={quantity} onChange={event => setQuantity(event.target.value)} required className="input w-full" /></div></div>
        <div><label className="label" htmlFor="delivery-method">Delivery method</label><select id="delivery-method" value={deliveryMethod} onChange={event => setDeliveryMethod(event.target.value as 'delivery' | 'pickup' | 'both')} className="input w-full"><option value="delivery">Delivery</option><option value="pickup">Pickup</option><option value="both">Delivery and pickup</option></select></div>
        <div className="rounded-xl bg-cream p-4 text-xs text-muted leading-relaxed">This listing is saved as a draft. Halal certification and featured placement are controlled by marketplace review, not by seller-submitted form values.</div>
        <button type="submit" disabled={saving || loadingCategories || !categories.length} className="btn btn-primary w-full flex items-center justify-center gap-2">{saving && <Loader2 size={16} className="animate-spin" />} Save draft</button>
      </form>
    </main>
  )
}
