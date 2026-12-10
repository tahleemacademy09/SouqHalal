import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'
import type { CartItemWithProduct } from '@/types/database'

interface CartContextType {
  items: CartItemWithProduct[]
  count: number
  total: number
  loading: boolean
  addItem: (productId: string, variantId?: string, qty?: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  updateQty: (itemId: string, qty: number) => Promise<void>
  clearCart: () => Promise<void>
  refresh: () => Promise<void>
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [items, setItems] = useState<CartItemWithProduct[]>([])
  const [loading, setLoading] = useState(false)

  async function fetchCart() {
    if (!user) { setItems([]); setLoading(false); return }
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`*, products(*, product_images(*)), product_variants(*)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      setItems((data as CartItemWithProduct[]) ?? [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void fetchCart() }, [user?.id])

  async function addItem(productId: string, variantId?: string, qty = 1) {
    if (!user) throw new Error('Please sign in before adding items to your cart.')
    if (!Number.isInteger(qty) || qty < 1) throw new Error('Choose a valid quantity.')

    const existing = items.find(i => i.product_id === productId && i.variant_id === (variantId ?? null))
    const nextQty = (existing?.quantity ?? 0) + qty
    const available = existing
      ? (existing.product_variants?.quantity ?? existing.products?.quantity ?? 0)
      : undefined
    if (available !== undefined && nextQty > available) throw new Error('There is not enough stock for that quantity.')

    if (existing) {
      const { error } = await supabase.from('cart_items').update({ quantity: nextQty }).eq('id', existing.id).eq('user_id', user.id)
      if (error) throw error
    } else {
      const { error } = await supabase.from('cart_items').insert({
        user_id: user.id, product_id: productId,
        variant_id: variantId ?? null, quantity: qty,
      })
      if (error) throw error
    }
    await fetchCart()
  }

  async function removeItem(itemId: string) {
    if (!user) return
    const { error } = await supabase.from('cart_items').delete().eq('id', itemId).eq('user_id', user.id)
    if (error) throw error
    setItems(prev => prev.filter(i => i.id !== itemId))
  }

  async function updateQty(itemId: string, qty: number) {
    if (qty <= 0) { await removeItem(itemId); return }
    if (!Number.isInteger(qty)) throw new Error('Choose a whole-number quantity.')
    const item = items.find(i => i.id === itemId)
    if (!item) throw new Error('This cart item is no longer available.')
    const available = item.product_variants?.quantity ?? item.products?.quantity ?? 0
    if (qty > available) throw new Error('There is not enough stock for that quantity.')
    if (!user) return
    const { error } = await supabase.from('cart_items').update({ quantity: qty }).eq('id', itemId).eq('user_id', user.id)
    if (error) throw error
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, quantity: qty } : i))
  }

  async function clearCart() {
    if (!user) return
    const { error } = await supabase.from('cart_items').delete().eq('user_id', user.id)
    if (error) throw error
    setItems([])
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const total = items.reduce((sum, item) => {
    const unitPrice = (item.products?.price ?? 0) + (item.product_variants?.price_delta ?? 0)
    return sum + unitPrice * item.quantity
  }, 0)

  return (
    <CartContext.Provider value={{ items, count, total, loading, addItem, removeItem, updateQty, clearCart, refresh: fetchCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
