import { useEffect, useState, useCallback } from 'react'
import './App.css'

const API_BASE_URL = 'http://localhost:3333'

function App() {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [isDropdownVisible, setIsDropdownVisible] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)

  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query.trim())
    }, 300)

    return () => clearTimeout(handler)
  }, [query])

  const fetchSuggestions = useCallback(async (searchTerm) => {
    if (!searchTerm) {
      setSuggestions([])
      setIsDropdownVisible(false)
      return
    }

    try {
      setIsLoading(true)
      setError('')
      const res = await fetch(`${API_BASE_URL}/products?search=${encodeURIComponent(searchTerm)}`)
      if (!res.ok) {
        throw new Error('Errore nel caricamento dei prodotti')
      }
      const data = await res.json()
      setSuggestions(data)
      setIsDropdownVisible(data.length > 0)
    } catch (err) {
      setError(err.message || 'Si è verificato un errore')
      setSuggestions([])
      setIsDropdownVisible(false)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSuggestions(debouncedQuery)
  }, [debouncedQuery, fetchSuggestions])

  const handleChange = (event) => {
    const value = event.target.value
    setQuery(value)

    if (value.trim() === '') {
      setSuggestions([])
      setIsDropdownVisible(false)
      setSelectedProduct(null)
      setError('')
    }
  }

  const handleSelectProduct = async (product) => {
    setQuery(product.name)
    setIsDropdownVisible(false)
    setSuggestions([])

    try {
      setIsLoading(true)
      setError('')
      const res = await fetch(`${API_BASE_URL}/products/${product.id}`)
      if (!res.ok) {
        throw new Error('Errore nel caricamento del prodotto selezionato')
      }
      const data = await res.json()
      setSelectedProduct(data)
    } catch (err) {
      setError(err.message || 'Si è verificato un errore')
      setSelectedProduct(null)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="app-container">
      <h1>Ricerca prodotti</h1>

      <div className="search-container">
        <input
          type="text"
          value={query}
          onChange={handleChange}
          placeholder="Cerca un prodotto..."
        />
        {isLoading && <div className="status">Caricamento...</div>}
        {error && <div className="status error">{error}</div>}

        {isDropdownVisible && (
          <ul className="suggestions">
            {suggestions.map((product) => (
              <li
                key={product.id}
                className="suggestion-item"
                onClick={() => handleSelectProduct(product)}
              >
                <span className="suggestion-name">{product.name}</span>
                <span className="suggestion-brand">{product.brand}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedProduct && (
        <div className="product-details">
          <h2>{selectedProduct.name}</h2>
          <div className="product-content">
            <img src={selectedProduct.image} alt={selectedProduct.name} />
            <div className="product-info">
              <p>{selectedProduct.description}</p>
              <p><strong>Prezzo:</strong> € {selectedProduct.price}</p>
              <p><strong>Brand:</strong> {selectedProduct.brand}</p>
              <p><strong>Colore:</strong> {selectedProduct.color}</p>
              <p><strong>Rating:</strong> {selectedProduct.rating}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
