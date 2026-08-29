import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Loader2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/product/ProductCard'
import type { Category, ProductWithSeller } from '@/types/database'

const PAGE_SIZE = 20

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryParam = searchParams.get('q') ?? ''

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<ProductWithSeller[]>([])
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const [searchInput, setSearchInput] = useState(queryParam)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load categories once
  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          console.error('Failed to load categories', error)
          return
        }
        setCategories(data ?? [])
      })
  }, [])

  const fetchProducts = useCallback(
    async (offset: number, append: boolean) => {
      append ? setLoadingMore(true) : setLoading(true)
      setError(null)

      let query = supabase
        .from('products')
        .select(
          `*, seller_profiles!inner(business_name, slug, verification_status, city), categories!products_category_id_fkey(name, slug, icon_emoji), product_images(*)`
        )
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .range(offset, offset + PAGE_SIZE - 1)

      if (activeCategoryId) {
        query = query.eq('category_id', activeCategoryId)
      }
      if (queryParam) {
        query = query.textSearch('title', queryParam, { type: 'websearch' })
      }

      const { data, error: fetchError } = await query

      if (fetchError) {
        console.error('Failed to load products', fetchError)
        setError('Could not load products right now. Pull to refresh or try again shortly.')
        append ? setLoadingMore(false) : setLoading(false)
        return
      }

      const rows = (data ?? []) as unknown as ProductWithSeller[]
      setProducts((prev) => (append ? [...prev, ...rows] : rows))
      setHasMore(rows.length === PAGE_SIZE)
      append ? setLoadingMore(false) : setLoading(false)
    },
    [activeCategoryId, queryParam]
  )

  useEffect(() => {
    fetchProducts(0, false)
  }, [fetchProducts])

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSearchParams(searchInput ? { q: searchInput } : {})
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <form onSubmit={handleSearchSubmit} className="relative mb-6">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search products, brands, sellers..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-sage/30 bg-cream focus:outline-none focus:ring-2 focus:ring-emerald text-sm"
        />
      </form>

      {/* Category strip */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-4 -mx-4 px-4 scrollbar-hide">
        <button
          onClick={() => setActiveCategoryId(null)}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            activeCategoryId === null
              ? 'bg-forest text-cream'
              : 'bg-mint text-forest hover:bg-sage/40'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategoryId(cat.id)}
            className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
              activeCategoryId === cat.id
                ? 'bg-forest text-cream'
                : 'bg-mint text-forest hover:bg-sage/40'
            }`}
          >
            {cat.icon_emoji && <span>{cat.icon_emoji}</span>}
            {cat.name}
          </button>
        ))}
      </div>

      {error && (
        <div className="bg-gold-pale border border-gold/30 text-ink-soft text-sm rounded-xl p-4 mb-4">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-forest" size={28} />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-serif text-xl text-forest mb-1">No products found</p>
          <p className="text-muted text-sm">
            {queryParam
              ? `Nothing matched "${queryParam}" — try a different search.`
              : 'Check back soon, or explore a different category.'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={() => fetchProducts(products.length, true)}
                disabled={loadingMore}
                className="px-6 py-2.5 rounded-full border border-forest text-forest font-medium text-sm hover:bg-mint transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loadingMore && <Loader2 className="animate-spin" size={16} />}
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
