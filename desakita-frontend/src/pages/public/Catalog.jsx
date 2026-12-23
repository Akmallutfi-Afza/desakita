import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  BadgeCheck,
  MapPin,
  MessageCircle,
  Search,
  SlidersHorizontal,
  Store,
} from 'lucide-react'
import { useData } from '../../context/DataContext'
import { rupiah } from '../../lib/format'

const waLink = (phone, text) =>
  `https://wa.me/${String(phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export default function Catalog() {
  const { db } = useData()
  const [tab, setTab] = useState('usaha')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Semua')
  const [sort, setSort] = useState('terbaru')

  const businesses = useMemo(
    () => db.businesses.filter((item) => item.status === 'Terverifikasi'),
    [db.businesses],
  )
  const businessMap = useMemo(
    () => Object.fromEntries(db.businesses.map((item) => [item.id, item])),
    [db.businesses],
  )
  const products = useMemo(
    () =>
      db.catalogProducts
        .map((item) => ({ ...item, business: businessMap[item.businessId] }))
        .filter((item) => item.business?.status === 'Terverifikasi'),
    [businessMap, db.catalogProducts],
  )

  const categories = [
    'Semua',
    ...new Set([...businesses.map((item) => item.category), ...products.map((item) => item.category)]),
  ]

  const term = query.trim().toLowerCase()
  const filteredBusinesses = businesses
    .filter((item) => {
      const matchCategory = category === 'Semua' || item.category === category
      const matchTerm =
        !term ||
        [item.name, item.tagline, item.description, item.ownerName, item.category].some(
          (value) => value.toLowerCase().includes(term),
        )
      return matchCategory && matchTerm
    })
    .sort((a, b) => {
      if (sort === 'nama') return a.name.localeCompare(b.name)
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })

  const filteredProducts = products
    .filter((item) => {
      const matchCategory = category === 'Semua' || item.category === category
      const matchTerm =
        !term ||
        [item.name, item.description, item.business.name, item.category].some((value) =>
          value.toLowerCase().includes(term),
        )
      return matchCategory && matchTerm
    })
    .sort((a, b) => {
      if (sort === 'termurah') return a.price - b.price
      if (sort === 'nama') return a.name.localeCompare(b.name)
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })

  return (
    <div className="page">
      <section className="page-hero page-hero-cream">
        <div className="container">
          <span className="eyebrow">Katalog UMKM</span>
          <h1>Produk warga Tanjung Beringin</h1>
          <p>
            Semua usaha di katalog ini sudah diverifikasi Pemerintah Desa. Hubungi
            penjual langsung melalui WhatsApp untuk pemesanan.
          </p>
          <div className="catalog-toolbar">
            <label className="search-input">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari usaha, produk, atau kategori..."
              />
            </label>
            <label className="select-input">
              <SlidersHorizontal size={16} />
              <select value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="terbaru">Terbaru diperbarui</option>
                <option value="nama">Nama A–Z</option>
                {tab === 'produk' && <option value="termurah">Harga terendah</option>}
              </select>
            </label>
          </div>
          <div className="chip-row">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`chip ${category === item ? 'active' : ''}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="catalog-tabs">
            <button
              type="button"
              className={tab === 'usaha' ? 'active' : ''}
              onClick={() => setTab('usaha')}
            >
              <Store size={16} /> Usaha ({filteredBusinesses.length})
            </button>
            <button
              type="button"
              className={tab === 'produk' ? 'active' : ''}
              onClick={() => setTab('produk')}
            >
              <BadgeCheck size={16} /> Produk ({filteredProducts.length})
            </button>
          </div>

          {tab === 'usaha' ? (
            filteredBusinesses.length ? (
              <div className="catalog-grid">
                {filteredBusinesses.map((business) => {
                  const items = products.filter((item) => item.businessId === business.id)
                  const cheapest = items.length
                    ? Math.min(...items.map((item) => item.price))
                    : null
                  return (
                    <Link
                      to={`/katalog/${business.id}`}
                      className="business-card"
                      key={business.id}
                    >
                      <div className="business-card-image">
                        <img src={business.image} alt="" loading="lazy" />
                        <span className="pill pill-light">{business.category}</span>
                        <span className="verified-flag">
                          <BadgeCheck size={14} /> Terverifikasi
                        </span>
                      </div>
                      <div className="business-card-body">
                        <h3>{business.name}</h3>
                        <p>{business.tagline}</p>
                        <span className="business-location">
                          <MapPin size={14} /> {business.address}
                        </span>
                        <div className="business-card-foot">
                          <span>
                            {cheapest ? (
                              <>
                                Mulai <strong>{rupiah(cheapest)}</strong>
                              </>
                            ) : (
                              'Hubungi penjual'
                            )}
                          </span>
                          <span className="round-arrow">
                            <ArrowUpRight size={16} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <div className="empty-state">
                <h3>UMKM tidak ditemukan</h3>
                <p>Coba kata kunci lain atau pilih kategori yang berbeda.</p>
              </div>
            )
          ) : filteredProducts.length ? (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <Link to={`/katalog/${product.businessId}`} className="product-card-image">
                    <img src={product.image} alt="" loading="lazy" />
                    <span className="pill pill-light">{product.category}</span>
                  </Link>
                  <div className="product-card-body">
                    <Link to={`/katalog/${product.businessId}`} className="meta-line">
                      {product.business.name}
                    </Link>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <div className="product-card-foot">
                      <div>
                        <strong>{rupiah(product.price)}</strong>
                        <small>/ {product.unit}</small>
                      </div>
                      <a
                        href={waLink(
                          product.business.whatsapp,
                          `Halo ${product.business.name}, saya ingin bertanya tentang ${product.name}.`,
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-whatsapp btn-sm"
                      >
                        <MessageCircle size={15} /> Hubungi
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Produk tidak ditemukan</h3>
              <p>Coba kata kunci lain atau pilih kategori yang berbeda.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
