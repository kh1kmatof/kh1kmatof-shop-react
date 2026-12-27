import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useLocaleStore } from '../stores/useLocaleStore'
import { useProductsStore } from '../stores/useProductsStore'
import styles from './CategoryPage.module.css'

type SortMode = 'default' | 'priceAsc' | 'priceDesc' | 'rating'

export default function CategoryPage() {
  const { slug } = useParams<{ slug?: string }>()
  const currentSlug = slug || 'all'
  const t = useLocaleStore((s) => s.t)
  const {
    categories,
    categoryProducts,
    loading,
    fetchCategories,
    fetchByCategory,
  } = useProductsStore()

  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState<SortMode>('default')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  useEffect(() => {
    fetchByCategory(currentSlug)
  }, [currentSlug, fetchByCategory])

  const currentTitle =
    currentSlug === 'all'
      ? t('category.allProducts')
      : categories.find((c) => c.slug === currentSlug)?.name || currentSlug

  const filteredProducts = useMemo(() => {
    const min = minPrice.trim() ? Number(minPrice) : null
    const max = maxPrice.trim() ? Number(maxPrice) : null

    const list = categoryProducts.filter((item) => {
      if (min !== null && !Number.isNaN(min) && item.price < min) return false
      if (max !== null && !Number.isNaN(max) && item.price > max) return false
      return true
    })

    if (sortBy === 'priceAsc') return [...list].sort((a, b) => a.price - b.price)
    if (sortBy === 'priceDesc') return [...list].sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') return [...list].sort((a, b) => b.rating - a.rating)
    return list
  }, [categoryProducts, minPrice, maxPrice, sortBy])

  const resetFilters = () => {
    setMinPrice('')
    setMaxPrice('')
    setSortBy('default')
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.layout}>
        <aside className={`${styles.sidebar} ${mobileFiltersOpen ? styles.sidebar_open : ''}`}>
          <div className={styles.sidebar_head}>
            <h3>{t('category.categories')}</h3>
            <button
              type="button"
              className={styles.close_mobile}
              onClick={() => setMobileFiltersOpen(false)}
            >
              ×
            </button>
          </div>

          <div className={styles.price_box}>
            <div className={styles.box_label}>{t('category.priceTitle')}</div>
            <div className={styles.price_inputs}>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder={t('category.from')}
                className={styles.price_input}
              />
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder={t('category.to')}
                className={styles.price_input}
              />
            </div>
            {(minPrice || maxPrice) && (
              <button type="button" className={styles.reset_btn} onClick={resetFilters}>
                {t('category.resetFilter')}
              </button>
            )}
          </div>

          <div className={styles.cat_list}>
            <Link
              to="/category"
              onClick={() => setMobileFiltersOpen(false)}
              className={`${styles.cat_link} ${currentSlug === 'all' ? styles.cat_active : ''}`}
            >
              {t('category.allCategories')}
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                onClick={() => setMobileFiltersOpen(false)}
                className={`${styles.cat_link} ${currentSlug === cat.slug ? styles.cat_active : ''}`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </aside>

        <section className={styles.content}>
          <div className={styles.topbar}>
            <div>
              <h1 className={styles.title}>{currentTitle}</h1>
              <span className={styles.count}>
                {t('category.foundCount', { count: filteredProducts.length })}
              </span>
            </div>

            <div className={styles.controls}>
              <button
                type="button"
                className={styles.filter_toggle}
                onClick={() => setMobileFiltersOpen(true)}
              >
                {t('category.filter')}
              </button>

              <select
                className={styles.sort_select}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortMode)}
                aria-label={t('category.sortLabel')}
              >
                <option value="default">{t('category.sortDefault')}</option>
                <option value="priceAsc">{t('category.sortPriceAsc')}</option>
                <option value="priceDesc">{t('category.sortPriceDesc')}</option>
                <option value="rating">{t('category.sortRating')}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className={styles.status}>{t('category.loading')}</div>
          ) : filteredProducts.length === 0 ? (
            <div className={styles.empty}>
              <p>{t('category.emptyRange')}</p>
              <button type="button" className={styles.empty_btn} onClick={resetFilters}>
                {t('category.resetFilter')}
              </button>
            </div>
          ) : (
            <div className={styles.grid}>
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}