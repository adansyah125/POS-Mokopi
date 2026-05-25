import { createClient } from '@supabase/supabase-js'

export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: no token provided' })
  }

  const authSupabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_ANON_KEY,
    {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    }
  )

  const { data: { user }, error } = await authSupabase.auth.getUser()
  if (error || !user) {
    return res.status(401).json({ error: 'Unauthorized: invalid token' })
  }

  req.user = user
  req.supabase = authSupabase
  next()
}
