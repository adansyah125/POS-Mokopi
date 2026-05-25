import express from 'express'
import cors from 'cors'
import { supabase } from '../db/supabase.js'
import { requireAuth } from './middleware/auth.js'

const app = express()

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())

// ─── Health Check ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// ─── Auth ───────────────────────────────────────────────────
app.post('/api/auth/signup', async (req, res) => {
  const { email, password, name } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name: name || email.split('@')[0] } },
  })

  if (error) return res.status(400).json({ error: error.message })
  res.json({ user: data.user, session: data.session })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' })
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return res.status(401).json({ error: error.message })

  res.json({
    user: data.user,
    session: data.session,
  })
})

app.post('/api/auth/logout', requireAuth, async (req, res) => {
  const { error } = await req.supabase.auth.signOut()
  if (error) return res.status(400).json({ error: error.message })
  res.json({ message: 'Logged out' })
})

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

// ─── Menu ───────────────────────────────────────────────────
app.get('/api/menu', requireAuth, async (req, res) => {
  const { category } = req.query
  let query = req.supabase.from('menu_items').select('*').order('id', { ascending: true })
  if (category && category !== 'Semua') {
    query = query.eq('category', category)
  }
  const { data, error } = await query
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

app.post('/api/menu', requireAuth, async (req, res) => {
  const { name, category, price, stock } = req.body
  if (!name || !category || !price) {
    return res.status(400).json({ error: 'name, category, and price required' })
  }

  const { data, error } = await req.supabase
    .from('menu_items')
    .insert({ name, category, price, stock: stock || 0 })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  res.status(201).json(data)
})

app.put('/api/menu/:id', requireAuth, async (req, res) => {
  const { id } = req.params
  const { name, category, price, stock } = req.body

  const updates = {}
  if (name !== undefined) updates.name = name
  if (category !== undefined) updates.category = category
  if (price !== undefined) updates.price = price
  if (stock !== undefined) updates.stock = stock

  const { data, error } = await req.supabase
    .from('menu_items')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })
  if (!data) return res.status(404).json({ error: 'Menu item not found' })
  res.json(data)
})

app.delete('/api/menu/:id', requireAuth, async (req, res) => {
  const { id } = req.params
  const { error } = await req.supabase.from('menu_items').delete().eq('id', id)
  if (error) return res.status(500).json({ error: error.message })
  res.json({ message: 'Deleted' })
})

// ─── Orders ─────────────────────────────────────────────────
app.post('/api/orders', requireAuth, async (req, res) => {
  const { cart, method, cashAmount } = req.body
  if (!cart || !cart.length || !method) {
    return res.status(400).json({ error: 'cart and method required' })
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  const { data: order, error: orderError } = await req.supabase
    .from('orders')
    .insert({
      total,
      method,
      cash_amount: method === 'cash' ? (cashAmount || total) : 0,
      cashier_id: req.user.id,
    })
    .select()
    .single()

  if (orderError) return res.status(500).json({ error: orderError.message })

  const orderItems = cart.map(item => ({
    order_id: order.id,
    menu_item_id: item.id || null,
    name: item.name,
    price: item.price,
    qty: item.qty,
    category: item.category,
  }))

  const { error: itemsError } = await req.supabase
    .from('order_items')
    .insert(orderItems)

  if (itemsError) return res.status(500).json({ error: itemsError.message })

  res.status(201).json({ ...order, items: orderItems })
})

app.get('/api/orders', requireAuth, async (req, res) => {
  const { period } = req.query

  let query = req.supabase
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false })

  if (period) {
    const now = new Date()
    let startDate
    switch (period) {
      case 'harian':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'mingguan': {
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        startDate.setDate(startDate.getDate() - startDate.getDay())
        break
      }
      case 'bulanan':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
    }
    if (startDate) {
      query = query.gte('created_at', startDate.toISOString())
    }
  }

  const { data, error } = await query
  if (error) return res.status(500).json({ error: error.message })
  res.json(data)
})

app.get('/api/orders/stats', requireAuth, async (req, res) => {
  const now = new Date()
  const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  const { data: orders, error } = await req.supabase
    .from('orders')
    .select('*')
    .gte('created_at', startDate.toISOString())

  if (error) return res.status(500).json({ error: error.message })

  const totalRevenue = orders.reduce((s, o) => s + o.total, 0)
  const totalTransactions = orders.length

  const { data: orderItems, error: itemsError } = await req.supabase
    .from('order_items')
    .select('*')
    .in('order_id', orders.map(o => o.id))

  const totalItems = orderItems
    ? orderItems.reduce((s, i) => s + i.qty, 0)
    : 0

  const avgTransaction = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0

  res.json({
    totalRevenue,
    totalTransactions,
    totalItems,
    avgTransaction,
  })
})

// ─── Local Development ────────────────────────────────────
if (process.env.VERCEL !== '1') {
  const PORT = process.env.PORT || 3001
  app.listen(PORT, () => console.log(`API server running on http://localhost:${PORT}`))
}

// ─── Export for Vercel ──────────────────────────────────────
export default app
