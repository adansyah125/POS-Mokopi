function formatPrice(n) {
  return 'Rp ' + n.toLocaleString()
}

export default function Struk({ date, cart, total, method, cashAmount, onClose }) {
  const change = method === 'cash' ? cashAmount - total : 0
  const d = date ? new Date(date) : new Date()
  const dateStr = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 max-h-[90vh] overflow-y-auto">
        <div className="text-center border-b border-dashed border-stone-200 pb-4 mb-4">
          <div className="w-12 h-12 mx-auto mb-2">
            <img src="/logo.png" alt="Mokopi" className="w-full h-full object-contain" />
          </div>
          <h2 className="text-lg font-bold text-stone-900">Mokopi</h2>
          <p className="text-xs text-stone-500">Specialty Coffee Shop</p>
          <p className="text-xs text-stone-400 mt-2">{dateStr} | {timeStr}</p>
        </div>

        <div className="space-y-2 mb-4">
          {cart.map((item, i) => (
            <div key={i} className="flex justify-between text-sm">
              <span className="text-stone-700">{item.name} <span className="text-stone-400">x{item.qty}</span></span>
              <span className="font-semibold text-stone-900">{formatPrice(item.price * item.qty)}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-dashed border-stone-200 pt-3 space-y-1 mb-4">
          <div className="flex justify-between text-sm font-bold">
            <span className="text-stone-900">Total</span>
            <span className="text-stone-900">{formatPrice(total)}</span>
          </div>
          {method === 'cash' && (
            <>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Tunai</span>
                <span className="text-stone-700">{formatPrice(cashAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-stone-500">Kembali</span>
                <span className="text-stone-700 font-semibold">{formatPrice(change)}</span>
              </div>
            </>
          )}
          {method === 'qris' && (
            <div className="flex justify-between text-sm">
              <span className="text-stone-500">Pembayaran</span>
              <span className="text-stone-700">QRIS</span>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-stone-400 mb-4">Terima kasih telah berbelanja di Mokopi!</p>
        <div className="flex gap-2">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-lg border border-stone-300 text-stone-600 text-sm font-medium hover:bg-stone-50 hover:border-stone-400 transition-all">Tutup</button>
          <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-lg bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 hover:shadow-md active:scale-[0.98] transition-all shadow-sm">Cetak</button>
        </div>
      </div>
    </div>
  )
}
