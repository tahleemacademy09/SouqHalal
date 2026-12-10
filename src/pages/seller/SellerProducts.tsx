import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Edit3, ExternalLink, Package, Plus, Search } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { supabase } from '@/lib/supabase'

type ProductRow = { id: string; title: string; slug: string; price: number; quantity: number; status: string; created_at: string; product_images: { url: string; is_primary: boolean }[] }

const money = (value: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(value)

export default function SellerProducts() {
  const { sellerProfile } = useAuth()
  const [products, setProducts] = useState<ProductRow[]>([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!sellerProfile?.id) { setLoading(false); return }
    setLoading(true)
    const { data, error: queryError } = await supabase.from('products')
      .select('id,title,slug,price,quantity,status,created_at,product_images(url,is_primary)')
      .eq('seller_id', sellerProfile.id)
      .order('created_at', { ascending: false })
    if (queryError) setError(queryError.message)
    else { setProducts((data ?? []) as ProductRow[]); setError('') }
    setLoading(false)
  }, [sellerProfile?.id])

  useEffect(() => { void load() }, [load])

  const visible = products.filter(product =>
    (status === 'all' || product.status === status) &&
    product.title.toLowerCase().includes(search.toLowerCase())
  )

  async function changeStatus(product: ProductRow) {
    const next = product.status === 'active' ? 'paused' : 'active'
    const { error: updateError } = await supabase.from('products').update({ status: next }).eq('id', product.id).eq('seller_id', sellerProfile!.id)
    if (updateError) setError(updateError.message)
    else setProducts(current => current.map(item => item.id === product.id ? { ...item, status: next } : item))
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7"><div><p className="text-xs uppercase tracking-widest text-muted mb-1">Seller centre</p><h1 className="font-serif text-3xl text-forest">Products</h1><p className="text-sm text-muted mt-1">Manage your marketplace listings and stock.</p></div><Link to="/seller/products/new" className="btn btn-primary inline-flex items-center gap-2 self-start"><Plus size={16} /> Add product</Link></div>
      <div className="flex flex-col sm:flex-row gap-3 mb-5"><label className="relative flex-1"><Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search your products" className="input pl-10 w-full" /></label><select value={status} onChange={event => setStatus(event.target.value)} className="input sm:w-48"><option value="all">All statuses</option><option value="active">Active</option><option value="draft">Draft</option><option value="paused">Paused</option><option value="sold_out">Sold out</option></select></div>
      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
      {loading ? <p className="text-sm text-muted py-12 text-center">Loading your listings…</p> : visible.length === 0 ? <div className="bg-white border border-gray-100 rounded-2xl p-10 text-center"><Package size={30} className="mx-auto text-sage mb-3" /><h2 className="font-serif text-xl text-forest">{products.length ? 'No matching products' : 'Your store is ready for its first product'}</h2><p className="text-sm text-muted mt-2 mb-5">{products.length ? 'Try another search or status filter.' : 'Add a clear title, accurate price and stock quantity to get started.'}</p>{!products.length && <Link to="/seller/products/new" className="btn btn-primary inline-flex">Create your first listing</Link>}</div> : <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden"><div className="hidden sm:grid grid-cols-[minmax(0,1fr)_130px_100px_130px] gap-4 px-5 py-3 bg-cream text-xs text-muted font-medium"><span>Product</span><span>Price</span><span>Stock</span><span>Status</span></div><div className="divide-y divide-gray-100">{visible.map(product => { const image = product.product_images?.find(photo => photo.is_primary)?.url ?? product.product_images?.[0]?.url; return <article key={product.id} className="p-4 sm:px-5 grid sm:grid-cols-[minmax(0,1fr)_130px_100px_130px] gap-3 sm:gap-4 items-center"><div className="flex items-center gap-3 min-w-0"><div className="w-14 h-14 rounded-xl bg-mint overflow-hidden shrink-0">{image ? <img src={image} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-xs text-muted">Image</div>}</div><div className="min-w-0"><p className="text-sm font-medium text-ink line-clamp-2">{product.title}</p><div className="flex gap-3 mt-1"><Link to={`/product/${product.slug}`} className="text-xs text-emerald inline-flex items-center gap-1">View <ExternalLink size={11} /></Link><Link to={`/seller/products/${product.id}/edit`} className="text-xs text-emerald inline-flex items-center gap-1"><Edit3 size={11} /> Edit</Link></div></div></div><p className="text-sm font-semibold text-forest">{money(product.price)}</p><p className="text-sm text-ink">{product.quantity} units</p><div className="flex items-center gap-2"><span className="text-xs capitalize rounded-full bg-mint px-3 py-1 text-forest">{product.status.replace(/_/g, ' ')}</span>{['active','paused'].includes(product.status) && <button onClick={() => void changeStatus(product)} className="text-xs text-emerald underline">{product.status === 'active' ? 'Pause' : 'Activate'}</button>}</div></article> })}</div></div>}
    </main>
  )
}
