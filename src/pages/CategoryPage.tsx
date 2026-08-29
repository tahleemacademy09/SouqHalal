import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Loader2, ChevronRight } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import type { Category, ProductWithSeller } from '@/types/database'

const PAGE_SIZE = 20

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const [category, setCategory] = useState<Category | null>(null)
  const [products, setProducts] = useState<ProductWithSeller[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    let cancelled = false

    async function load() {
      setLoading(true)
      setNotFound(false)
      setError(null)

      const { data: categoryRow, error: catError } = await supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle()

      if (cancelled) return

      if (catError || !categoryRow) {
        setNotFound(true)
        setLoading(false)
        return
      }

      setCategory(categoryRow)

      const { data: productRows, error: productError } = await supabase
        .from('products')
        .select(
          `*, seller_profiles!inner(business_name, slug, verification_status, city), categories!products_category_id_fkey(name, slug, icon_emoji), product_images(*)`
        )
        .eq('status', 'active')
        .eq('category_id', categoryRow.id)
        .order('created_at', { ascending: false })
        .limit(PAGE_SIZE)

      if (cancelled) return

      if (productError) {
        console.error('Failed to load category products', productError)
        setError('Could not load products for this category right now.')
      } else {
        setProducts((productRows ?? []) as unknown as ProductWithSeller[])
      }
      setLoading(false)
    }

    load()
    return () => { cancelled = true }
  }, [slug])

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="animate-spin text-forest" size={28} />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 text-center">
        <p className="font-serif text-xl text-forest mb-2">Category not found</p>
        <Link to="/browse" className="text-emerald text-sm underline">
          Browse all products instead
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <nav className="flex items-center gap-1 text-xs text-muted mb-4">
        <Link to="/browse" className="hover:text-forest">Browse</Link>
        <ChevronRight size={12} />
        <span className="text-forest">{category?.name}</span>
      </nav>

      <div className="flex items-center gap-2 mb-6">
        {category?.icon_emoji && <span className="text-2xl">{category.icon_emoji}</span>}
        <h1 className="font-serif text-2xl text-forest">{category?.name}</h1>
      </div>

      {error && (
        <div className="bg-gold-pale border border-gold/30 text-ink-soft text-sm rounded-xl p-4 mb-4">
          {error}
        </div>
      )}

      {products.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-serif text-lg text-forest mb-1">No products yet</p>
          <p className="text-muted text-sm">Check back soon for new listings in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
