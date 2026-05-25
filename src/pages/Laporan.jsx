import { useState, useMemo, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { api } from '../lib/api'
import Struk from '../components/Struk'

function formatPrice(n) {
  return 'Rp ' + n.toLocaleString()
}

const periods = [
  { key: 'harian', label: 'Harian' },
  { key: 'mingguan', label: 'Mingguan' },
  { key: 'bulanan', label: 'Bulanan' },
]

function filterByPeriod(orders, period) {
  const now = new Date()
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfWeek = new Date(startOfDay)
  startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay())
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  return orders.filter(o => {
    const d = new Date(o.created_at)
    if (period === 'harian') return d >= startOfDay
    if (period === 'mingguan') return d >= startOfWeek
    return d >= startOfMonth
  })
}

function groupByDate(orders) {
  const map = {}
  orders.forEach(o => {
    const key = o.created_at.slice(0, 10)
    if (!map[key]) map[key] = { date: key, orders: [], total: 0, count: 0 }
    map[key].orders.push(o)
    map[key].total += o.total
    map[key].count += o.order_items?.reduce((s, i) => s + i.qty, 0) || 0
  })
  return Object.values(map).sort((a, b) => b.date.localeCompare(a.date))
}

export default function Laporan() {
  const [period, setPeriod] = useState('harian')
  const [allOrders, setAllOrders] = useState([])
  const [reprintOrder, setReprintOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchOrders = async () => {
    try {
      const data = await api.get('/api/orders')
      setAllOrders(data)
    } catch {
      toast.error('Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [])

  const orders = allOrders
  const filteredOrders = useMemo(() => filterByPeriod(orders, period), [orders, period])

  const totalRevenue = filteredOrders.reduce((s, o) => s + o.total, 0)
  const totalTransactions = filteredOrders.length
  const totalItems = filteredOrders.reduce((s, o) => s + (o.order_items?.reduce((a, i) => a + i.qty, 0) || 0), 0)
  const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  const dailyData = useMemo(() => {
    const map = {}
    filteredOrders.forEach(o => {
      const key = o.created_at.slice(0, 10)
      map[key] = (map[key] || 0) + o.total
    })
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b)).slice(-7).map(([date, revenue]) => ({ date: date.slice(5), revenue }))
  }, [filteredOrders])

  const maxRevenue = Math.max(...dailyData.map(d => d.revenue), 1)
  const grouped = useMemo(() => groupByDate(filteredOrders), [filteredOrders])

  const categorySales = useMemo(() => {
    const map = {}
    filteredOrders.forEach(o =>
      o.order_items?.forEach(item => {
        map[item.category] = (map[item.category] || 0) + item.qty
      })
    )
    const total = Object.values(map).reduce((a, b) => a + b, 0) || 1
    return Object.entries(map).map(([name, value]) => ({ name, value, pct: Math.round((value / total) * 100) }))
  }, [filteredOrders])

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-stone-900">Laporan</h1>
        <p className="text-stone-500 text-sm mt-0.5">Ringkasan penjualan dan riwayat pesanan</p>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
        {periods.map(p => (
          <button key={p.key} onClick={() => setPeriod(p.key)}
            className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all select-none ${period === p.key ? 'bg-stone-900 text-white shadow-sm active:scale-[0.97]' : 'bg-white text-stone-600 border border-stone-200 hover:border-stone-400 active:bg-stone-50'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-stone-400">
          <p className="text-4xl mb-3">📊</p>
          <p className="font-medium">Memuat laporan...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <p className="text-xs text-stone-500 mb-1.5">Pendapatan</p>
              <p className="text-xl font-bold text-stone-900">{formatPrice(totalRevenue)}</p>
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <p className="text-xs text-stone-500 mb-1.5">Transaksi</p>
              <p className="text-xl font-bold text-stone-900">{totalTransactions}</p>
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <p className="text-xs text-stone-500 mb-1.5">Item Terjual</p>
              <p className="text-xl font-bold text-stone-900">{totalItems}</p>
            </div>
            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <p className="text-xs text-stone-500 mb-1.5">Rata-rata</p>
              <p className="text-xl font-bold text-stone-900">{formatPrice(avgTransaction)}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200 p-5">
              <h2 className="font-bold text-stone-900 mb-4">Grafik Penjualan</h2>
              {dailyData.length === 0 ? (
                <p className="text-stone-400 text-sm text-center py-8">Belum ada data penjualan</p>
              ) : (
                <div className="flex items-end gap-2 sm:gap-3 h-52">
                  {dailyData.map((d, i) => {
                    const pct = (d.revenue / maxRevenue) * 100
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                        <span className="text-[10px] sm:text-xs font-semibold text-stone-700 opacity-0 group-hover:opacity-100 transition-opacity">{formatPrice(d.revenue)}</span>
                        <div
                          className="w-full rounded-t-md transition-all duration-300 relative overflow-hidden"
                          style={{ height: `${Math.max(pct * 0.7, 4)}%`, background: 'linear-gradient(180deg, #44403c 0%, #292524 100%)' }}
                        >
                          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-[10px] sm:text-xs text-stone-500 font-medium">{d.date}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl border border-stone-200 p-5">
              <h2 className="font-bold text-stone-900 mb-4">Kategori Terjual</h2>
              {categorySales.length === 0 ? (
                <p className="text-stone-400 text-sm text-center py-8">Belum ada data</p>
              ) : (
                <div className="space-y-4">
                  <div className="flex h-3.5 rounded-full overflow-hidden bg-stone-100 shadow-inner">
                    {categorySales.map((cat, i) => (
                      <div
                        key={i}
                        className="transition-all duration-500 hover:opacity-80"
                        style={{
                          width: `${cat.pct}%`,
                          backgroundColor: ['#1c1917', '#57534e', '#a8a29e'][i] || '#78716c',
                        }}
                      />
                    ))}
                  </div>
                  <div className="space-y-3">
                    {categorySales.map((cat, i) => (
                      <div key={i} className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="w-3 h-3 rounded-sm"
                            style={{ backgroundColor: ['#1c1917', '#57534e', '#a8a29e'][i] || '#78716c' }}
                          />
                          <span className="text-sm text-stone-600 font-medium">{cat.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-sm font-semibold text-stone-900">{cat.value} terjual</span>
                          <span className="text-xs font-medium text-stone-400 w-8 text-right tabular-nums">{cat.pct}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
            <div className="p-5 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-stone-900">Riwayat Pesanan</h2>
                <p className="text-xs text-stone-500 mt-0.5">{filteredOrders.length} transaksi</p>
              </div>
            </div>
            {filteredOrders.length === 0 ? (
              <div className="text-center py-12 text-stone-400">
                <p className="text-4xl mb-3">📭</p>
                <p className="font-medium">Belum ada riwayat pesanan</p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {grouped.map(group => (
                  <div key={group.date}>
                    <div className="px-5 py-2 bg-stone-50 text-xs font-semibold text-stone-500">
                      {new Date(group.date + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </div>
                    {group.orders.map(o => (
                      <div key={o.id} className="px-5 py-3 flex items-center justify-between hover:bg-stone-50 transition-colors">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs text-stone-400">{new Date(o.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                            <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${o.method === 'cash' ? 'bg-stone-100 text-stone-700' : 'bg-stone-100 text-stone-700'}`}>
                              {o.method === 'cash' ? 'Tunai' : 'QRIS'}
                            </span>
                          </div>
                          <p className="text-sm text-stone-700 truncate">{o.order_items?.map(item => `${item.name} x${item.qty}`).join(', ')}</p>
                        </div>
                        <div className="flex items-center gap-4 shrink-0 ml-4">
                          <p className="text-sm font-bold text-stone-900">{formatPrice(o.total)}</p>
                          <button onClick={() => setReprintOrder(o)} className="text-xs font-medium text-stone-500 hover:text-stone-900 hover:underline underline-offset-2 transition-colors">Cetak Ulang</button>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {reprintOrder && (
        <Struk
          date={reprintOrder.created_at}
          cart={reprintOrder.order_items || []}
          total={reprintOrder.total}
          method={reprintOrder.method}
          cashAmount={reprintOrder.cash_amount || 0}
          onClose={() => setReprintOrder(null)}
        />
      )}
    </div>
  )
}
