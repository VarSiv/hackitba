import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import styles from './Generate.module.css'

const TYPES = [
  { value: 'description', label: 'Descripción de producto' },
  { value: 'social', label: 'Post para redes sociales' },
  { value: 'email', label: 'Email promocional' },
  { value: 'ad', label: 'Anuncio (Google/Meta)' },
]

const TONES = [
  { value: 'professional', label: 'Profesional' },
  { value: 'friendly', label: 'Amigable' },
  { value: 'urgent', label: 'Urgente' },
  { value: 'creative', label: 'Creativo' },
]

export default function Generate() {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [type, setType] = useState('description')
  const [tone, setTone] = useState('professional')
  const [language, setLanguage] = useState('es')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    api.stores.products({ per_page: 50 }).then((data) => {
      const list = Array.isArray(data) ? data : data.results || []
      setProducts(list)
      const preselect = searchParams.get('product')
      if (preselect) {
        setSelectedProduct(list.find((p) => String(p.id) === preselect) || null)
      }
    })
  }, [searchParams])

  async function handleGenerate(e) {
    e.preventDefault()
    if (!selectedProduct) return
    setLoading(true)
    setError(null)
    setResult('')
    try {
      const product = {
        name: selectedProduct.name?.es || selectedProduct.name?.pt || String(selectedProduct.id),
        description: selectedProduct.description?.es || selectedProduct.description?.pt || '',
        price: selectedProduct.variants?.[0]?.price,
        categories: selectedProduct.categories?.map((c) => c.name?.es || c.name?.pt).filter(Boolean),
      }
      const { generated } = await api.ai.generate({ product, type, tone, language })
      setResult(generated)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(result)
  }

  return (
    <div className={styles.page}>
      <h1>Generar contenido</h1>
      <div className={styles.layout}>
        <form onSubmit={handleGenerate} className={styles.form}>
          <label className={styles.label}>
            Producto
            <select
              className={styles.select}
              value={selectedProduct?.id || ''}
              onChange={(e) => setSelectedProduct(products.find((p) => String(p.id) === e.target.value) || null)}
              required
            >
              <option value="">Seleccionar producto...</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name?.es || p.name?.pt || p.id}
                </option>
              ))}
            </select>
          </label>

          <label className={styles.label}>
            Tipo de contenido
            <select className={styles.select} value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>

          <label className={styles.label}>
            Tono
            <select className={styles.select} value={tone} onChange={(e) => setTone(e.target.value)}>
              {TONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>

          <label className={styles.label}>
            Idioma
            <select className={styles.select} value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="es">Español</option>
              <option value="pt">Portugués</option>
            </select>
          </label>

          <button type="submit" disabled={loading || !selectedProduct} className={styles.btn}>
            {loading ? 'Generando...' : 'Generar con IA'}
          </button>
        </form>

        <div className={styles.output}>
          <div className={styles.outputHeader}>
            <span>Resultado</span>
            {result && <button onClick={handleCopy} className={styles.copyBtn}>Copiar</button>}
          </div>
          {error && <p className={styles.error}>{error}</p>}
          {result ? (
            <pre className={styles.result}>{result}</pre>
          ) : (
            <p className={styles.placeholder}>El contenido generado aparecerá aquí.</p>
          )}
        </div>
      </div>
    </div>
  )
}
