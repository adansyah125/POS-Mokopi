import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { api } from '../lib/api'

const categories = ['Semua', 'Kopi', 'Non-Kopi', 'Makanan']
const categoryIcons = { Kopi: '☕', 'Non-Kopi': '🧋', Makanan: '🥐' }

export default function DaftarMenu() {
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [items, setItems] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'Kopi', price: '', stock: '' })
  const [loading, setLoading] = useState(true)

  const fetchItems = async () => {
    try {
      const data = await api.get('/api/menu')
      setItems(data)
    } catch {
      toast.error('Gagal memuat menu')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchItems() }, [])

  const filtered = activeCategory === 'Semua'
    ? items
    : items.filter(item => item.category === activeCategory)

  const openForm = (item = null) => {
    if (item) {
      setEditingId(item.id)
      setForm({ name: item.name, category: item.category, price: String(item.price), stock: String(item.stock) })
    } else {
      setEditingId(null)
      setForm({ name: '', category: 'Kopi', price: '', stock: '' })
    }
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const price = parseInt(form.price.replace(/\D/g, ''))
    if (!price) return

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price,
      stock: parseInt(form.stock.replace(/\D/g, '')) || 0,
    }

    try {
      if (editingId) {
        await api.put(`/api/menu/${editingId}`, payload)
        toast.success('Menu berhasil diperbarui')
      } else {
        await api.post('/api/menu', payload)
        toast.success('Menu berhasil ditambahkan')
      }
      setShowModal(false)
      fetchItems()
    } catch {
      toast.error('Gagal menyimpan menu')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus menu ini?')) return
    try {
      await api.del(`/api/menu/${id}`)
      toast.success('Menu berhasil dihapus')
      fetchItems()
    } catch {
      toast.error('Gagal menghapus menu')
    }
  }

  return (
    <div>
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-stone-900">Menu</h1>
          <p className="text-stone-500 text-sm mt-0.5">{filtered.length} item tersedia</p>
        </div>
        <button onClick={() => openForm()} className="bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-800 hover:shadow-md active:scale-[0.98] transition-all shadow-sm">
          + Tambah
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-none">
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
          <p className="text-4xl mb-3">📋</p>
          <p className="font-medium">Memuat menu...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-md transition-shadow group">
              <div className="bg-stone-100 h-28 flex items-center justify-center text-4xl group-hover:scale-110 transition-transform duration-300">
                {categoryIcons[item.category]}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-stone-900">{item.name}</h3>
                  <span className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded-full ${
                    item.stock > 20 ? 'bg-stone-100 text-stone-700' :
                    item.stock > 0 ? 'bg-stone-200 text-stone-600' :
                    'bg-red-50 text-red-600'
                  }`}>
                    {item.stock > 0 ? `${item.stock}` : 'Habis'}
                  </span>
                </div>
                <p className="text-xs text-stone-400 mb-3">{item.category}</p>
                <div className="flex items-center justify-between">
                  <p className="text-base font-bold text-stone-900">Rp {item.price.toLocaleString()}</p>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openForm(item)} className="w-7 h-7 rounded-lg bg-stone-100 text-stone-500 text-xs flex items-center justify-center hover:bg-stone-200 active:scale-[0.9] transition-all">✎</button>
                    <button onClick={() => handleDelete(item.id)} className="w-7 h-7 rounded-lg bg-red-50 text-red-500 text-xs flex items-center justify-center hover:bg-red-100 active:scale-[0.9] transition-all">✕</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full text-center py-12 text-stone-400">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-medium">Belum ada menu di kategori ini</p>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-stone-900">{editingId ? 'Edit Menu' : 'Tambah Menu'}</h2>
              <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-lg bg-stone-100 text-stone-500 flex items-center justify-center hover:bg-stone-200 active:scale-[0.9] transition-all">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Nama Menu</label>
                <input type="text" value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Contoh: Cold Brew" className="w-full px-4 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-stone-900 placeholder:text-stone-300" autoFocus />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Kategori</label>
                <div className="flex gap-2">
                  {['Kopi', 'Non-Kopi', 'Makanan'].map(cat => (
                    <button key={cat} type="button" onClick={() => setForm(prev => ({ ...prev, category: cat }))}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all select-none ${form.category === cat ? 'bg-stone-900 text-white shadow-sm active:scale-[0.97]' : 'bg-stone-50 text-stone-600 border border-stone-200 hover:border-stone-400 active:bg-stone-100'}`}>
                      {categoryIcons[cat]} {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Harga</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 font-medium">Rp</span>
                    <input type="text" inputMode="numeric" value={form.price} onChange={e => setForm(prev => ({ ...prev, price: e.target.value.replace(/[^0-9]/g, '') }))} placeholder="0" className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-stone-900" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-stone-700 mb-1.5">Stok</label>
                  <input type="text" inputMode="numeric" value={form.stock} onChange={e => setForm(prev => ({ ...prev, stock: e.target.value.replace(/[^0-9]/g, '') }))} placeholder="0" className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-black/10 focus:border-stone-900" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2.5 rounded-xl border border-stone-300 text-stone-600 text-sm font-medium hover:bg-stone-50 hover:border-stone-400 transition-all">Batal</button>
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 hover:shadow-md active:scale-[0.98] transition-all shadow-sm">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
