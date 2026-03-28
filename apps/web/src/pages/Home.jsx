import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styles from './Home.module.css'

const API = import.meta.env.VITE_API_URL || ''

export default function Home({ session }) {
  const navigate = useNavigate()

  useEffect(() => {
    if (session) navigate('/dashboard', { replace: true })
  }, [session, navigate])

  function handleLogin() {
    window.location.href = `${API}/api/auth/tiendanube`
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1>Marketing AI</h1>
        <p>Genera contenido de marketing con IA para tu tienda en Tiendanube.</p>
        <button onClick={handleLogin} className={styles.btn}>
          Conectar con Tiendanube
        </button>
      </div>
    </div>
  )
}
