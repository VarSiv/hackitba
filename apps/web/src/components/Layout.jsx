import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import styles from './Layout.module.css'

export default function Layout() {
  const navigate = useNavigate()

  async function handleSignOut() {
    await supabase.auth.signOut()
    navigate('/')
  }

  return (
    <div className={styles.shell}>
      <nav className={styles.nav}>
        <span className={styles.brand}>Marketing AI</span>
        <div className={styles.links}>
          <NavLink to="/dashboard" className={({ isActive }) => isActive ? styles.active : ''}>Dashboard</NavLink>
          <NavLink to="/generate" className={({ isActive }) => isActive ? styles.active : ''}>Generar</NavLink>
          <NavLink to="/history" className={({ isActive }) => isActive ? styles.active : ''}>Historial</NavLink>
        </div>
        <button onClick={handleSignOut} className={styles.signOut}>Salir</button>
      </nav>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
