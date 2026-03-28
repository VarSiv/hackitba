import { Router } from 'express'
import axios from 'axios'
import { createClient } from '@supabase/supabase-js'

const router = Router()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Step 1: redirect user to Tiendanube OAuth
router.get('/tiendanube', (_req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.TIENDANUBE_CLIENT_ID,
    response_type: 'code',
  })
  res.redirect(`https://www.tiendanube.com/apps/authorize?${params}`)
})

// Step 2: Tiendanube redirects here with ?code=
router.get('/tiendanube/callback', async (req, res) => {
  const { code } = req.query
  if (!code) return res.status(400).json({ error: 'Missing code' })

  try {
    // Exchange code for access token
    const { data: tokenData } = await axios.post(
      'https://www.tiendanube.com/apps/authorize/token',
      new URLSearchParams({
        client_id: process.env.TIENDANUBE_CLIENT_ID,
        client_secret: process.env.TIENDANUBE_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    )

    const { access_token, user_id: storeId } = tokenData

    // Fetch store info
    const { data: storeInfo } = await axios.get(
      `https://api.tiendanube.com/v1/${storeId}/store`,
      { headers: { Authentication: `bearer ${access_token}`, 'User-Agent': 'MarketingApp/1.0' } }
    )

    // Get or create Supabase user keyed to this store
    const email = `store-${storeId}@tiendanube.internal`
    const password = `tn_${storeId}_${process.env.TIENDANUBE_CLIENT_SECRET?.slice(0, 8)}`

    let { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    if (signInError) {
      const { error: signUpError } = await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { tiendanube_store_id: String(storeId) },
      })
      if (signUpError) throw signUpError

      const result = await supabase.auth.signInWithPassword({ email, password })
      signInData = result.data
    }

    const userId = signInData.user.id

    // Upsert store linked to this user
    const { error: storeError } = await supabase
      .from('stores')
      .upsert({
        user_id: userId,
        tiendanube_store_id: String(storeId),
        name: storeInfo.name?.es || storeInfo.name?.pt || String(storeId),
        url: storeInfo.original_domain,
        access_token,
      }, { onConflict: 'tiendanube_store_id' })

    if (storeError) throw storeError

    const { session } = signInData
    const frontendUrl = process.env.NODE_ENV === 'production'
      ? process.env.VITE_APP_URL
      : 'http://localhost:3000'

    res.redirect(`${frontendUrl}/auth/callback?access_token=${session.access_token}&refresh_token=${session.refresh_token}`)
  } catch (err) {
    console.error('OAuth error:', err.response?.data || err.message)
    res.status(500).json({ error: 'OAuth flow failed' })
  }
})

export default router
