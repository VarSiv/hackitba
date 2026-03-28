import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const [store, setStore] = useState(null)
  const [products, setProducts] = useState([])
  const [recentHistory, setRecentHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      api.stores.me(),
      api.stores.products({ per_page: 6 }),
      api.ai.history({ limit: 5 }),
    ])
      .then(([storeData, productsData, historyData]) => {
        setStore(storeData)
        setProducts(Array.isArray(productsData) ? productsData : productsData.results || [])
        setRecentHistory(historyData.items || [])
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p>Cargando...</p>
  if (error) return <p className={styles.error}>Error: {error}</p>

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>{store?.name || 'Mi tienda'}</h1>
          <a href={`https://${store?.url}`} target="_blank" rel="noreferrer" className={styles.storeUrl}>
            {store?.url}
          </a>
        </div>
        <Link to="/generate" className={styles.ctaBtn}>Generar contenido</Link>
      </header>

      <section className={styles.section}>
        <h2>Productos recientes</h2>
        {products.length === 0 ? (
          <p className={styles.empty}>No se encontraron productos.</p>
        ) : (
          <div className={styles.productGrid}>
            {products.map((p) => (
              <div key={p.id} className={styles.productCard}>
                {p.images?.[0] && (
                  <img src={p.images[0].src} alt={p.name?.es || p.name?.pt || ''} className={styles.productImg} />
                )}
                <div className={styles.productInfo}>
                  <span className={styles.productName}>{p.name?.es || p.name?.pt || p.id}</span>
                  <span className={styles.productPrice}>${p.variants?.[0]?.price || '—'}</span>
                </div>
                <Link to={`/generate?product=${p.id}`} className={styles.generateLink}>Generar copy</Link>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2>Generaciones recientes</h2>
          <Link to="/history" className={styles.seeAll}>Ver todo</Link>
        </div>
        {recentHistory.length === 0 ? (
          <p className={styles.empty}>Todavía no generaste contenido.</p>
        ) : (
          <ul className={styles.historyList}>
            {recentHistory.map((item) => (
              <li key={item.id} className={styles.historyItem}>
                <span className={styles.historyType}>{item.type}</span>
                <span className={styles.historyProduct}>{item.product_name}</span>
                <span className={styles.historyDate}>{new Date(item.created_at).toLocaleDateString('es')}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
