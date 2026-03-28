import { Router } from 'express'
import axios from 'axios'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.use(requireAuth)

// Get current store info
router.get('/me', async (req, res, next) => {
  try {
    const { data: store, error } = await req.supabase
      .from('stores')
      .select('id, name, url, tiendanube_store_id, created_at')
      .eq('user_id', req.user.id)
      .single()

    if (error) throw error
    res.json(store)
  } catch (err) {
    next(err)
  }
})

// Get store products from Tiendanube API
router.get('/products', async (req, res, next) => {
  try {
    const { data: store, error } = await req.supabase
      .from('stores')
      .select('tiendanube_store_id, access_token')
      .eq('user_id', req.user.id)
      .single()

    if (error || !store) return res.status(404).json({ error: 'Store not found' })

    const { page = 1, per_page = 20 } = req.query
    const { data: products } = await axios.get(
      `https://api.tiendanube.com/v1/${store.tiendanube_store_id}/products`,
      {
        params: { page, per_page },
        headers: {
          Authentication: `bearer ${store.access_token}`,
          'User-Agent': 'MarketingApp/1.0',
        },
      }
    )

    res.json(products)
  } catch (err) {
    next(err)
  }
})

export default router
