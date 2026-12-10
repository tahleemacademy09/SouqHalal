import { Link } from 'react-router-dom'
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react'
import { useCart } from '@/context/CartContext'

export default function CheckoutPage() {
  const { items, total } = useCart()
  const formattedTotal = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(total)

  return (
    <main className="max-w-2xl mx-auto px-4 py-12">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-emerald hover:underline mb-6"><ArrowLeft size={16} /> Back to cart</Link>
      <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8">
        <div className="w-12 h-12 rounded-xl bg-mint text-forest grid place-items-center mb-5"><LockKeyhole size={23} /></div>
        <p className="text-xs uppercase tracking-widest text-muted mb-1">Secure checkout</p>
        <h1 className="font-serif text-3xl text-forest mb-3">Almost there</h1>
        <p className="text-sm text-muted leading-relaxed">SouqHalal is preparing secure multi-vendor checkout with server-side stock validation and verified Paystack payments. Payment is not enabled on this screen yet, so no order or payment will be created.</p>
        <div className="rounded-xl bg-cream p-4 mt-6 mb-5">
          <div className="flex justify-between text-sm text-muted"><span>Items in cart</span><span>{items.reduce((sum, item) => sum + item.quantity, 0)}</span></div>
          <div className="flex justify-between font-semibold text-forest mt-2"><span>Current item subtotal</span><span>{formattedTotal}</span></div>
        </div>
        <div className="flex items-start gap-3 text-xs text-muted mb-6"><ShieldCheck size={17} className="text-emerald shrink-0" /><span>Your cart remains saved. You will only be charged after a secure payment flow is implemented and payment is verified by the server.</span></div>
        <Link to="/cart" className="btn btn-primary w-full flex justify-center">Return to cart</Link>
      </div>
    </main>
  )
}
