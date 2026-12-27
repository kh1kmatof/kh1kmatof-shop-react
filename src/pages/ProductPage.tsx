import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useBasketStore } from '../stores/useBasketStore'
import { useFavouritesStore } from '../stores/useFavouritesStore'
import { useOrdersStore } from '../stores/useOrdersStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import { useProductsStore } from '../stores/useProductsStore'
import { formatDate } from '../utils/formatDate'
import styles from './ProductPage.module.css'

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { locale, t } = useLocaleStore()
  const { currentProduct: product, productLoading, fetchProductById } = useProductsStore()

  const [months, setMonths] = useState(12)
  const [copied, setCopied] = useState(false)

  const [currentIndex, setCurrentIndex] = useState(1)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)

  const currentIndexRef = useRef(1)
  const isMovingRef = useRef(false)
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const dragStartXRef = useRef(0)
  const dragOffsetRef = useRef(0)
  const isDraggingRef = useRef(false)
  const activePointerIdRef = useRef<number | null>(null)

  const { items, addToBasket, increaseQty, decreaseQty } = useBasketStore()
  const { toggleFavourite, isFavourite } = useFavouritesStore()
  const getReviewsByProduct = useOrdersStore((s) => s.getReviewsByProduct)
  const getAvailableStock = useOrdersStore((s) => s.getAvailableStock)

  useEffect(() => {
    if (id) {
      fetchProductById(id)
    }
  }, [id, fetchProductById])

  const images = useMemo(() => {
    if (!product) return []
    return product.images?.length ? product.images : [product.thumbnail]
  }, [product])

  const hasSlider = images.length > 1

  const extendedImages = useMemo(() => {
    if (!hasSlider) return images
    return [images[images.length - 1], ...images, images[0]]
  }, [images, hasSlider])

  const setSlideIndex = useCallback((next: number, animate: boolean) => {
    currentIndexRef.current = next
    setIsTransitioning(animate)
    setCurrentIndex(next)
  }, [])

  useEffect(() => {
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    isMovingRef.current = false
    const startIdx = hasSlider ? 1 : 0
    setSlideIndex(startIdx, false)
  }, [product?.id, hasSlider, setSlideIndex])

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    }
  }, [])

  const normalizeClone = useCallback(() => {
    if (!hasSlider) return
    if (currentIndexRef.current >= images.length + 1) {
      setSlideIndex(1, false)
    } else if (currentIndexRef.current <= 0) {
      setSlideIndex(images.length, false)
    }
  }, [hasSlider, images.length, setSlideIndex])

  const scheduleUnlock = useCallback(() => {
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    unlockTimerRef.current = setTimeout(() => {
      isMovingRef.current = false
      normalizeClone()
    }, 450)
  }, [normalizeClone])

  const nextSlide = useCallback(() => {
    if (!hasSlider || isMovingRef.current) return
    if (currentIndexRef.current >= images.length + 1) {
      setSlideIndex(1, false)
      return
    }
    isMovingRef.current = true
    setSlideIndex(currentIndexRef.current + 1, true)
    scheduleUnlock()
  }, [hasSlider, images.length, scheduleUnlock, setSlideIndex])

  const prevSlide = useCallback(() => {
    if (!hasSlider || isMovingRef.current) return
    if (currentIndexRef.current <= 0) {
      setSlideIndex(images.length, false)
      return
    }
    isMovingRef.current = true
    setSlideIndex(currentIndexRef.current - 1, true)
    scheduleUnlock()
  }, [hasSlider, images.length, scheduleUnlock, setSlideIndex])

  const goToThumb = (idx: number) => {
    if (!hasSlider) return
    normalizeClone()
    isMovingRef.current = true
    setSlideIndex(idx + 1, true)
    scheduleUnlock()
  }

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.propertyName !== 'transform') return
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    isMovingRef.current = false
    normalizeClone()
  }

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasSlider || e.button === 2) return
    normalizeClone()
    isMovingRef.current = false
    isDraggingRef.current = true
    dragStartXRef.current = e.clientX
    dragOffsetRef.current = 0
    activePointerIdRef.current = e.pointerId

    setIsDragging(true)
    setDragOffset(0)

    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      return
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return
    const diff = e.clientX - dragStartXRef.current
    dragOffsetRef.current = diff
    setDragOffset(diff)
  }

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return

    try {
      if (
        activePointerIdRef.current !== null &&
        e.currentTarget.hasPointerCapture(activePointerIdRef.current)
      ) {
        e.currentTarget.releasePointerCapture(activePointerIdRef.current)
      }
    } catch {
      activePointerIdRef.current = null
    }
    activePointerIdRef.current = null

    const moved = dragOffsetRef.current
    isDraggingRef.current = false
    dragOffsetRef.current = 0
    setIsDragging(false)
    setDragOffset(0)

    if (moved < -45) {
      nextSlide()
    } else if (moved > 45) {
      prevSlide()
    } else {
      setIsTransitioning(true)
    }
  }

  if (productLoading) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center', color: 'var(--main-gray)' }}>
        {t('category.loading')}
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <p style={{ marginBottom: '16px', color: 'var(--main-gray)' }}>{t('errors.productNotFound')}</p>
        <Link to="/" style={{ color: 'var(--main-color)', fontWeight: 600 }}>
          {t('product.backHome')}
        </Link>
      </div>
    )
  }

  const activeThumbIndex = !hasSlider
    ? 0
    : currentIndex === 0
      ? images.length - 1
      : currentIndex === images.length + 1
        ? 0
        : currentIndex - 1

  const trackStyle = {
    transform: `translateX(calc(${-(currentIndex * 100)}% + ${dragOffset}px))`,
    transition:
      isTransitioning && !isDragging
        ? 'transform 0.38s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none',
  }

  const basketItem = items.find((i) => i.id === product.id)
  const basketQty = basketItem?.quantity || 0
  const fav = isFavourite(product.id)
  const availableStock = getAvailableStock(product)

  const oldPrice =
    product.discountPercentage > 0
      ? (product.price / (1 - product.discountPercentage / 100)).toFixed(2)
      : null

  const allReviews = [
    ...getReviewsByProduct(product.id),
    ...(product.reviews || []),
  ]

  const copySku = async () => {
    if (!product.sku) return
    try {
      await navigator.clipboard.writeText(product.sku)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const handleOneClick = () => {
    if (availableStock <= 0) return
    if (basketQty === 0) addToBasket(product, availableStock)
    navigate('/basket')
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.breadcrumbs}>
        <Link to="/">{t('nav.home')}</Link>
        <span>›</span>
        <Link to="/category">{t('product.allCategories')}</Link>
        <span>›</span>
        <Link to={`/category/${product.category}`} className={styles.crumb_cat}>
          {product.category}
        </Link>
        <span>›</span>
        <span className={styles.crumb_current}>{product.title}</span>
      </div>

      <div className={styles.main_grid}>
        <div className={styles.gallery}>
          <div
            className={`${styles.stage} ${hasSlider ? styles.stage_draggable : ''} ${isDragging ? styles.stage_dragging : ''}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
          >
            <div
              className={styles.stage_track}
              style={trackStyle}
              onTransitionEnd={handleTransitionEnd}
            >
              {extendedImages.map((img, idx) => (
                <div key={`${idx}-${img}`} className={styles.stage_slide}>
                  <img
                    src={img}
                    alt={product.title}
                    className={styles.stage_img}
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>

          {hasSlider && (
            <div className={styles.thumbs}>
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => goToThumb(idx)}
                  className={`${styles.thumb_btn} ${idx === activeThumbIndex ? styles.thumb_active : ''}`}
                >
                  <img src={img} alt="" className={styles.thumb_img} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.info}>
          <div className={styles.badges_row}>
            <span className={styles.original_badge}>{t('product.original')}</span>
            {product.sku && (
              <button type="button" className={styles.sku_btn} onClick={copySku}>
                {t('product.sku')} {product.sku}
                {copied ? ` — ${t('product.copied')}` : ''}
              </button>
            )}
          </div>

          <h1 className={styles.title}>{product.title}</h1>

          <div className={styles.rating_row}>
            <span className={styles.stars}>★ {product.rating.toFixed(1)}</span>
            <span>({t('product.reviewsCount', { count: allReviews.length })})</span>
            <span>•</span>
            <span className={availableStock > 0 ? styles.in_stock : styles.out_stock}>
              {availableStock > 0
                ? t('product.inStock', { count: availableStock })
                : t('product.outOfStock')}
            </span>
          </div>

          <p className={styles.desc}>{product.description}</p>

          <div className={styles.specs}>
            <div className={styles.spec_row}>
              <span>{t('product.category')}</span>
              <b className={styles.spec_cap}>{product.category}</b>
            </div>
            {product.brand && (
              <div className={styles.spec_row}>
                <span>{t('product.brand')}</span>
                <b>{product.brand}</b>
              </div>
            )}
            {product.warrantyInformation && (
              <div className={styles.spec_row}>
                <span>{t('product.warranty')}</span>
                <b>{product.warrantyInformation}</b>
              </div>
            )}
            {product.shippingInformation && (
              <div className={styles.spec_row}>
                <span>{t('product.shipping')}</span>
                <b>{product.shippingInformation}</b>
              </div>
            )}
          </div>

          <div className={styles.perks}>
            <div className={styles.perk_card}>
              <b>{t('product.deliveryTitle')}</b>
              <p>{t('product.deliveryDesc')}</p>
            </div>
            <div className={styles.perk_card}>
              <b>{t('product.returnTitle')}</b>
              <p>{product.returnPolicy || t('product.returnDesc')}</p>
            </div>
          </div>
        </div>

        <aside className={styles.buy_card}>
          <div className={styles.price_head}>
            <span className={styles.price}>${product.price.toFixed(2)}</span>
            {product.discountPercentage > 0 && (
              <span className={styles.discount_tag}>
                -{Math.round(product.discountPercentage)}%
              </span>
            )}
          </div>
          {oldPrice && <div className={styles.old_price}>${oldPrice}</div>}

          <div className={styles.installment_box}>
            <div className={styles.months_tabs}>
              {[3, 6, 12, 24].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  className={`${styles.month_btn} ${months === m ? styles.month_active : ''}`}
                >
                  {t('product.months', { count: m })}
                </button>
              ))}
            </div>
            <div className={styles.month_calc}>
              <b className={styles.month_pill}>${(product.price / months).toFixed(2)}</b>
              <span>× {t('product.months', { count: months })}</span>
            </div>
          </div>

          <div className={styles.action_row}>
            {availableStock <= 0 ? (
              <button type="button" className={styles.disabled_cta} disabled>
                {t('product.outOfStock')}
              </button>
            ) : basketQty === 0 ? (
              <button
                type="button"
                className={styles.primary_cta}
                onClick={() => addToBasket(product, availableStock)}
              >
                <span>{t('product.addToBasket')}</span>
                <small>{t('product.deliverTomorrow')}</small>
              </button>
            ) : (
              <div className={styles.in_cart_wrap}>
                <div className={styles.qty_ctrl}>
                  <button type="button" onClick={() => decreaseQty(product.id)}>−</button>
                  <b>{basketQty}</b>
                  <button
                    type="button"
                    disabled={basketQty >= availableStock}
                    onClick={() => increaseQty(product.id, availableStock)}
                  >
                    +
                  </button>
                </div>
                <Link to="/basket" className={styles.go_basket}>
                  {t('product.goToBasket')}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => toggleFavourite(product)}
              className={`${styles.fav_square} ${fav ? styles.fav_square_active : ''}`}
              aria-label={t('product.addToFav')}
            >
              {fav ? '♥' : '♡'}
            </button>
          </div>

          {availableStock > 0 && (
            <button type="button" className={styles.secondary_cta} onClick={handleOneClick}>
              {t('product.oneClickBuy')}
            </button>
          )}

          {availableStock > 0 && (
            <div className={styles.stock_note}>
              {t('product.availableNote', { count: availableStock })}
            </div>
          )}
        </aside>
      </div>

      <section className={styles.reviews_section}>
        <h2 className={styles.reviews_title}>
          {t('product.reviewsCount', { count: allReviews.length })}
        </h2>

        {allReviews.length === 0 ? (
          <p className={styles.no_reviews}>{t('product.noReviews')}</p>
        ) : (
          <div className={styles.reviews_grid}>
            {allReviews.map((rev, idx) => (
              <div key={rev.id || idx} className={styles.review_card}>
                <div className={styles.review_top}>
                  <div>
                    <div className={styles.reviewer}>
                      {rev.reviewerName}
                      {rev.isUserReview && (
                        <span className={styles.my_tag}>{t('product.myReview')}</span>
                      )}
                    </div>
                    <div className={styles.review_date}>{formatDate(rev.date, locale)}</div>
                  </div>
                  <div className={styles.review_stars}>{'★'.repeat(rev.rating)}</div>
                </div>
                <p className={styles.review_text}>{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}