import { useState, useRef, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { api } from '../lib/api'
import Struk from '../components/Struk'

const categories = ['Semua', 'Kopi', 'Non-Kopi', 'Makanan']

function formatPrice(n) {
  return 'Rp ' + n.toLocaleString()
}

export default function PointOfSale() {
  const [products, setProducts] = useState([])
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [cart, setCart] = useState([])
  const [showCart, setShowCart] = useState(false)
  const [paymentStep, setPaymentStep] = useState(null)
  const [cashAmount, setCashAmount] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [loading, setLoading] = useState(true)
  const lastOrderRef = useRef(null)
  const submitting = useRef(false)

  useEffect(() => {
    api.get('/api/menu')
      .then(data => setProducts(data))
      .catch(() => toast.error('Gagal memuat menu'))
      .finally(() => setLoading(false))
  }, [])

  const filtered = activeCategory === 'Semua'
    ? products
    : products.filter(p => p.category === activeCategory)

  const addToCart = (product) => {
    if (product.stock !== undefined && product.stock <= 0) {
      toast.error(`${product.name} sedang habis`)
      return
    }
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id)
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        )
      }
      return [...prev, { ...product, qty: 1 }]
    })
    toast.success(`${product.name} ditambahkan`, { duration: 1500 })
  }

  const updateQty = (id, delta) => {
    setCart(prev =>
      prev.map(item =>
        item.id === id ? { ...item, qty: Math.max(0, item.qty + delta) } : item
      ).filter(item => item.qty > 0)
    )
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0)

  const bayar = () => {
    setPaymentStep('pilih')
    setCashAmount('')
  }

  const pilihMetode = (metode) => {
    setPaymentStep(metode === 'cash' ? 'cash' : 'qris')
  }

  const prosesCash = async () => {
    if (submitting.current) return
    const amount = parseInt(cashAmount.replace(/\D/g, ''))
    if (!amount || amount < total) return
    submitting.current = true
    try {
      await api.post('/api/orders', { cart: [...cart], method: 'cash', cashAmount: amount })
      lastOrderRef.current = { cart: [...cart], total, method: 'cash', cashAmount: amount }
      setReceipt({ method: 'cash', cashAmount: amount })
      setPaymentStep(null)
      setCashAmount('')
      setCart([])
      toast.success('Pesanan berhasil')
    } catch {
      toast.error('Gagal memproses pesanan')
    } finally {
      submitting.current = false
    }
  }

  const prosesQris = async () => {
    if (submitting.current) return
    submitting.current = true
    try {
      await api.post('/api/orders', { cart: [...cart], method: 'qris' })
      lastOrderRef.current = { cart: [...cart], total, method: 'qris' }
      setReceipt({ method: 'qris' })
      setPaymentStep(null)
      setCart([])
      toast.success('Pesanan berhasil')
    } catch {
      toast.error('Gagal memproses pesanan')
    } finally {
      submitting.current = false
    }
  }

  const tutupStruk = () => setReceipt(null)

  const cashNum = parseInt(cashAmount.replace(/\D/g, '')) || 0

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-stone-900">Point of Sale</h1>
        <p className="text-stone-500 text-sm mt-0.5">Pilih produk dan proses pesanan</p>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex gap-2 mb-5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all select-none ${
                  activeCategory === cat
                    ? 'bg-stone-900 text-white shadow-sm active:scale-[0.97]'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400 active:bg-stone-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="text-center py-12 text-stone-400">
              <p className="text-4xl mb-3">☕</p>
              <p className="font-medium">Memuat menu...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 pb-4">
              {filtered.map(product => (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={product.stock !== undefined && product.stock <= 0}
                  className={`bg-white rounded-xl border border-stone-200 p-3 sm:p-4 text-left transition-all cursor-pointer
                    ${product.stock !== undefined && product.stock <= 0
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-stone-900 hover:shadow-sm active:scale-[0.97] active:shadow-md'
                    }`}
                >
                  <div className="w-full h-16 sm:h-20 bg-stone-100 rounded-lg mb-3 flex items-center justify-center text-2xl sm:text-3xl">
                    {product.category === 'Kopi' ? '☕' : product.category === 'Non-Kopi' ? '🧋' : '🥐'}
                  </div>
                  <p className="font-semibold text-stone-900 text-sm">{product.name}</p>
                  <p className="text-stone-900 font-bold text-sm mt-1">{formatPrice(product.price)}</p>
                  {product.stock !== undefined && (
                    <p className={`text-xs mt-1 ${product.stock > 0 ? 'text-stone-400' : 'text-red-400'}`}>
                      {product.stock > 0 ? `Stok: ${product.stock}` : 'Habis'}
                    </p>
                  )}
                </button>
              ))}
              {filtered.length === 0 && (
                <div className="col-span-full text-center py-12 text-stone-400">
                  <p className="font-medium">Tidak ada produk di kategori ini</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="hidden md:block w-72 lg:w-80 shrink-0">
          <div className="bg-white rounded-xl border border-stone-200 sticky top-6">
            <div className="p-4 border-b border-stone-100 flex items-center justify-between">
              <h2 className="font-bold text-stone-900">Pesanan</h2>
              {cart.length > 0 && <span className="text-xs text-stone-500">{totalItems} item</span>}
            </div>
            <div className="p-4 min-h-[120px] max-h-[350px] overflow-y-auto space-y-3">
              {cart.length === 0 ? (
                <p className="text-stone-400 text-sm text-center py-6">Belum ada pesanan</p>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between bg-stone-50 rounded-lg p-3">
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">{item.name}</p>
                      <p className="text-xs text-stone-500">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded bg-white border border-stone-200 text-stone-600 text-sm flex items-center justify-center hover:bg-stone-100 hover:border-stone-300 active:scale-[0.9] transition-all">−</button>
                      <span className="font-semibold text-stone-900 text-sm w-5 text-center">{item.qty}</span>
                      <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded bg-stone-900 text-white text-sm flex items-center justify-center hover:bg-stone-800 active:scale-[0.9] transition-all shadow-sm">+</button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-4 border-t border-stone-100 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-stone-500">Total</span>
                <span className="text-lg font-bold text-stone-900">{formatPrice(total)}</span>
              </div>
              <button
                onClick={bayar}
                className={`w-full py-2.5 rounded-lg font-semibold text-sm transition-all ${
                  cart.length === 0
                    ? 'bg-stone-100 text-stone-400 cursor-not-allowed'
                    : 'bg-stone-900 text-white shadow-sm hover:bg-stone-800 hover:shadow-md active:scale-[0.98]'
                }`}
              >
                Bayar
              </button>
            </div>
          </div>
        </div>
      </div>

      {totalItems > 0 && (
        <button
          onClick={() => setShowCart(true)}
          className="fixed bottom-4 left-4 right-4 md:hidden z-30 bg-stone-900 text-white rounded-xl py-3.5 px-5 shadow-xl flex items-center justify-between font-semibold active:scale-[0.98] transition-all"
        >
          <span>{totalItems} item</span>
          <span>Lihat Pesanan →</span>
          <span>{formatPrice(total)}</span>
        </button>
      )}

      {showCart && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowCart(false)} />
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[70vh] flex flex-col animate-slide-up">
            <div className="p-3 flex justify-center shrink-0">
              <div className="w-10 h-1 rounded-full bg-stone-300" />
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between bg-stone-50 rounded-lg p-3">
                  <div>
                    <p className="font-semibold text-stone-900 text-sm">{item.name}</p>
                    <p className="text-xs text-stone-500">{formatPrice(item.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded bg-white border border-stone-200 text-stone-600 text-sm flex items-center justify-center hover:bg-stone-100 hover:border-stone-300 active:scale-[0.9] transition-all">−</button>
                    <span className="font-semibold text-stone-900 text-sm w-5 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded bg-stone-900 text-white text-sm flex items-center justify-center hover:bg-stone-800 active:scale-[0.9] transition-all shadow-sm">+</button>
                  </div>
                </div>
              ))}
              <div className="border-t border-stone-200 pt-3 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-stone-500">Total</span>
                  <span className="text-lg font-bold text-stone-900">{formatPrice(total)}</span>
                </div>
                <button
                  onClick={() => { setShowCart(false); bayar() }}
                  className="w-full py-2.5 rounded-lg bg-stone-900 text-white font-semibold text-sm hover:bg-stone-800 active:scale-[0.98] transition-all shadow-sm"
                >
                  Bayar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {paymentStep === 'pilih' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setPaymentStep(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm animate-slide-up">
            <h2 className="text-lg font-bold text-stone-900 mb-4">Pilih Metode Pembayaran</h2>
            <p className="text-sm text-stone-500 mb-5">Total: <span className="font-bold text-stone-900">{formatPrice(total)}</span></p>
            <div className="space-y-3">
              <button onClick={() => pilihMetode('cash')} className="w-full flex items-center gap-4 p-4 rounded-xl border border-stone-200 hover:border-stone-900 hover:bg-stone-50 active:bg-stone-100 active:scale-[0.99] transition-all text-left">
                <span className="text-2xl">💵</span>
                <div>
                  <p className="font-semibold text-stone-900">Tunai</p>
                  <p className="text-sm text-stone-500">Bayar dengan uang tunai</p>
                </div>
              </button>
              <button onClick={() => pilihMetode('qris')} className="w-full flex items-center gap-4 p-4 rounded-xl border border-stone-200 hover:border-stone-900 hover:bg-stone-50 active:bg-stone-100 active:scale-[0.99] transition-all text-left">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="font-semibold text-stone-900">QRIS</p>
                  <p className="text-sm text-stone-500">Scan QR code via e-wallet</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentStep === 'cash' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setPaymentStep(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm animate-slide-up">
            <h2 className="text-lg font-bold text-stone-900 mb-4">Pembayaran Tunai</h2>
            <div className="bg-stone-50 rounded-xl p-4 mb-5 text-center">
              <p className="text-sm text-stone-500">Total Belanja</p>
              <p className="text-3xl font-bold text-stone-900 mt-1">{formatPrice(total)}</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Jumlah Dibayar</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone-400 font-medium">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={cashAmount}
                  onChange={e => setCashAmount(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="0"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 text-lg font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-stone-900"
                  autoFocus
                />
              </div>
            </div>
            {cashNum > 0 && (
              <div className={`rounded-xl p-4 mb-5 ${cashNum >= total ? 'bg-stone-50' : 'bg-red-50'}`}>
                <div className="flex justify-between text-sm">
                  <span className="text-stone-500">Kembalian</span>
                  <span className={`font-bold text-lg ${cashNum >= total ? 'text-stone-900' : 'text-red-500'}`}>
                    {cashNum >= total ? formatPrice(cashNum - total) : `Kurang ${formatPrice(total - cashNum)}`}
                  </span>
                </div>
              </div>
            )}
            <div className="flex gap-2">
              <button onClick={() => setPaymentStep('pilih')} className="flex-1 py-2.5 rounded-lg border border-stone-300 text-stone-600 text-sm font-medium hover:bg-stone-50 hover:border-stone-400 transition-all">Kembali</button>
              <button onClick={prosesCash} disabled={cashNum < total}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${cashNum >= total ? 'bg-stone-900 text-white shadow-sm hover:bg-stone-800 hover:shadow-md active:scale-[0.98]' : 'bg-stone-100 text-stone-400 cursor-not-allowed'}`}>
                Bayar
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentStep === 'qris' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setPaymentStep(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm animate-slide-up text-center">
            <h2 className="text-lg font-bold text-stone-900 mb-1">QRIS Payment</h2>
            <p className="text-sm text-stone-500 mb-5">Scan menggunakan e-wallet Anda</p>
            <div className="bg-white rounded-xl border-2 border-dashed border-stone-200 p-6 mb-5 inline-block">
              <div className="w-48 h-48 bg-stone-100 rounded-xl flex items-center justify-center mx-auto">
                <div className="grid grid-cols-6 gap-0.5">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div key={i} className={`w-3 h-3 rounded-sm ${Math.random() > 0.5 ? 'bg-stone-900' : 'bg-transparent'}`} />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-2xl font-bold text-stone-900 mb-5">{formatPrice(total)}</p>
            <button onClick={prosesQris} className="w-full py-2.5 rounded-lg bg-stone-900 text-white font-semibold text-sm hover:bg-stone-800 hover:shadow-md active:scale-[0.98] transition-all shadow-sm mb-2">Sudah Dibayar</button>
            <button onClick={() => setPaymentStep('pilih')} className="w-full py-2.5 rounded-lg text-stone-500 text-sm font-medium hover:text-stone-700 hover:underline underline-offset-2 transition-all">Batal</button>
          </div>
        </div>
      )}

      {receipt && lastOrderRef.current && (
        <Struk
          cart={lastOrderRef.current.cart}
          total={lastOrderRef.current.total}
          method={lastOrderRef.current.method}
          cashAmount={lastOrderRef.current.cashAmount || 0}
          onClose={tutupStruk}
        />
      )}
    </div>
  )
}
