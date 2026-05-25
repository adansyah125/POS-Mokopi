import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { api } from '../lib/api'

function formatPrice(n) {
  return 'Rp ' + n.toLocaleString()
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/api/orders/stats?period=harian'),
      api.get('/api/orders?period=harian'),
    ])
      .then(([statsData, ordersData]) => {
        setStats(statsData)
        setRecentTransactions(ordersData.slice(0, 5))
      })
      .catch(() => toast.error('Gagal memuat dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="text-center py-12 text-stone-400">
        <p className="text-4xl mb-3">📊</p>
        <p className="font-medium">Memuat dashboard...</p>
      </div>
    )
  }

  const statCards = [
    { title: 'Total Omzet', value: stats ? formatPrice(stats.totalRevenue) : 'Rp 0', icon: '💰' },
    { title: 'Pesanan Hari Ini', value: stats ? String(stats.totalTransactions) : '0', icon: '📋' },
    { title: 'Item Terjual', value: stats ? String(stats.totalItems) : '0', icon: '☕' },
    { title: 'Rata-rata Transaksi', value: stats ? formatPrice(stats.avgTransaction) : 'Rp 0', icon: '📊' },
  ]

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 text-sm mt-0.5">Ringkasan bisnis Mokopi hari ini</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((item, i) => (
          <div key={i} className="bg-white rounded-xl border border-stone-200 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-lg">{item.icon}</span>
            </div>
            <p className="text-2xl font-bold text-stone-900">{item.value}</p>
            <p className="text-sm text-stone-500 mt-1">{item.title}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="p-5 border-b border-stone-100 flex items-center justify-between">
            <h2 className="font-bold text-stone-900">Transaksi Terbaru</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-stone-50">
                  <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase">Waktu</th>
                  <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase">Pesanan</th>
                  <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase">Status</th>
                  <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentTransactions.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-5 py-8 text-center text-stone-400 text-sm">Belum ada transaksi hari ini</td>
                  </tr>
                ) : (
                  recentTransactions.map((trx, i) => (
                    <tr key={i} className="hover:bg-stone-50 transition-colors">
                      <td className="px-5 py-3.5 text-stone-500 text-sm">
                        {new Date(trx.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-5 py-3.5 text-stone-600 text-sm">
                        {trx.order_items?.map(item => `${item.name} x${item.qty}`).join(', ')}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-stone-700">
                          {trx.method === 'cash' ? 'Tunai' : 'QRIS'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-stone-900 text-sm">{formatPrice(trx.total)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-stone-200 overflow-hidden">
          <div className="p-5 border-b border-stone-100">
            <h2 className="font-bold text-stone-900">Ringkasan Hari Ini</h2>
          </div>
          <div className="divide-y divide-stone-100">
            <div className="px-5 py-4">
              <p className="text-sm text-stone-500">Total Pendapatan</p>
              <p className="text-lg font-bold text-stone-900">{stats ? formatPrice(stats.totalRevenue) : 'Rp 0'}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm text-stone-500">Jumlah Transaksi</p>
              <p className="text-lg font-bold text-stone-900">{stats ? stats.totalTransactions : '0'}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm text-stone-500">Item Terjual</p>
              <p className="text-lg font-bold text-stone-900">{stats ? stats.totalItems : '0'}</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm text-stone-500">Rata-rata Transaksi</p>
              <p className="text-lg font-bold text-stone-900">{stats ? formatPrice(stats.avgTransaction) : 'Rp 0'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
