import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useFavouritesStore } from '../stores/useFavouritesStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import styles from './FavouritesPage.module.css'

export default function FavouritesPage() {
  const t = useLocaleStore((s) => s.t)
  const { items, clearFavourites } = useFavouritesStore()

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.head}>
        <div>
          <h1>{t('favourites.title')}</h1>
          {items.length > 0 && (
            <span className={styles.count}>
              {t('favourites.count', { count: items.length })}
            </span>
          )}
        </div>

        {items.length > 0 && (
          <button type="button" onClick={clearFavourites} className={styles.clear_btn}>
            {t('favourites.clearAll')}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className={styles.empty}>
          <h2>{t('favourites.emptyTitle')}</h2>
          <p>{t('favourites.emptyText')}</p>
          <Link to="/" className={styles.back_btn}>
            {t('favourites.backHome')}
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}