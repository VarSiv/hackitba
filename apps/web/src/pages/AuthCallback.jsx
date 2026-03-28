import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function AuthCallback() {
  const navigate = useNavigate()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const access_token = params.get('access_token')
    const refresh_token = params.get('refresh_token')

    if (access_token && refresh_token) {
      supabase.auth.setSession({ access_token, refresh_token }).then(() => {
        navigate('/dashboard', { replace: true })
      })
    } else {
      navigate('/', { replace: true })
    }
  }, [navigate])

  return <div style={{ padding: '2rem', textAlign: 'center' }}>Autenticando...</div>
}
