import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import styles from './History.module.css'

const PAGE_SIZE = 20

export default function History() {
  const [items, setItems] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    setLoading(true)
    api.ai.history({ limit: PAGE_SIZE, offset: page * PAGE_SIZE })
      .then(({ items, total }) => { setItems(items); setTotal(total) })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [page])

  if (loading) return <p>Cargando...</p>
  if (error) return <p style={{ color: '#e53e3e' }}>Error: {error}</p>

  return (
    <div className={styles.page}>
      <h1>Historial de generaciones</h1>
      <p className={styles.count}>{total} generaciones en total</p>

      {items.length === 0 ? (
        <p className={styles.empty}>No hay generaciones todavía.</p>
      ) : (
        <div className={styles.list}>
          {items.map((item) => (
            <div key={item.id} className={styles.card}>
              <div className={styles.cardHeader} onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
                <span className={styles.type}>{item.type}</span>
                <span className={styles.product}>{item.product_name}</span>
                <span className={styles.tokens}>{item.tokens_used} tokens</span>
                <span className={styles.date}>{new Date(item.created_at).toLocaleString('es')}</span>
                <span className={styles.chevron}>{expanded === item.id ? '▲' : '▼'}</span>
              </div>
              {expanded === item.id && (
                <pre className={styles.text}>{item.generated_text}</pre>
              )}
            </div>
          ))}
        </div>
      )}

      {total > PAGE_SIZE && (
        <div className={styles.pagination}>
          <button onClick={() => setPage((p) => p - 1)} disabled={page === 0} className={styles.pageBtn}>Anterior</button>
          <span>Página {page + 1} de {Math.ceil(total / PAGE_SIZE)}</span>
          <button onClick={() => setPage((p) => p + 1)} disabled={(page + 1) * PAGE_SIZE >= total} className={styles.pageBtn}>Siguiente</button>
        </div>
      )}
    </div>
  )
}
