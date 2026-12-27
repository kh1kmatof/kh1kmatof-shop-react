import { Link } from 'react-router-dom'
import { useBasketStore } from '../stores/useBasketStore'
import { useFavouritesStore } from '../stores/useFavouritesStore'
import { useOrdersStore } from '../stores/useOrdersStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import type { Product } from '../types/product'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const t = useLocaleStore((s) => s.t)
  const items = useBasketStore((s) => s.items)
  const addToBasket = useBasketStore((s) => s.addToBasket)
  const increaseQty = useBasketStore((s) => s.increaseQty)
  const decreaseQty = useBasketStore((s) => s.decreaseQty)
  const toggleFavourite = useFavouritesStore((s) => s.toggleFavourite)
  const liked = useFavouritesStore((s) =>
    s.items.some((i) => i.id === product.id),
  )
  const getAvailableStock = useOrdersStore((s) => s.getAvailableStock)

  const basketItem = items.find((i) => i.id === product.id)
  const basketQty = basketItem?.quantity || 0
  const availableStock = getAvailableStock(product)

  const oldPrice =
    product.discountPercentage > 0
      ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
      : null
  const monthlyPrice = (product.price / 12).toFixed(2)

  return (
    <article className={styles.card}>
      <button
        type="button"
        className={`${styles.fav_btn} ${liked ? styles.fav_active : ''}`}
        onClick={() => toggleFavourite(product)}
        aria-label={t('product.addToFav')}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill={liked ? '#e11d48' : 'none'}
          stroke={liked ? '#e11d48' : '#4b5563'}
          strokeWidth="2"
        >
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      </button>

      {product.discountPercentage >= 8 && (
        <span className={styles.discount_badge}>
          -{Math.round(product.discountPercentage)}%
        </span>
      )}

      <Link to={`/product/${product.id}`} className={styles.img_wrap}>
        <img src={product.thumbnail} alt={product.title} className={styles.img} loading="lazy" />
      </Link>

      <div className={styles.body}>
        <Link to={`/product/${product.id}`} className={styles.title}>
          {product.title}
        </Link>

        <div className={styles.meta}>
          <span className={styles.rating}>★ {product.rating.toFixed(1)}</span>
          <span className={styles.reviews}>
            ({t('productCard.reviews', { count: product.reviews?.length || 0 })})
          </span>
        </div>

        <div className={styles.installment}>
          ${monthlyPrice} {t('productCard.perMonth')}
        </div>

        <div className={styles.price_row}>
          <div className={styles.prices}>
            {oldPrice && <span className={styles.old_price}>${oldPrice}</span>}
            <span className={styles.price}>${product.price.toFixed(2)}</span>
          </div>
        </div>

        {availableStock <= 0 ? (
          <button type="button" className={styles.disabled_btn} disabled>
            {t('productCard.outOfStock')}
          </button>
        ) : basketQty === 0 ? (
          <button
            type="button"
            className={styles.add_btn}
            onClick={() => addToBasket(product, availableStock)}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>{t('productCard.addToBasket')}</span>
          </button>
        ) : (
          <div className={styles.qty_box}>
            <button
              type="button"
              className={styles.qty_btn}
              onClick={() => decreaseQty(product.id)}
            >
              −
            </button>
            <span className={styles.qty_val}>{basketQty}</span>
            <button
              type="button"
              className={styles.qty_btn}
              disabled={basketQty >= availableStock}
              onClick={() => increaseQty(product.id, availableStock)}
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  )
}