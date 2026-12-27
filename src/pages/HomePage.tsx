import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useLocaleStore } from '../stores/useLocaleStore'
import { useProductsStore } from '../stores/useProductsStore'
import type { Product } from '../types/product'
import styles from './HomePage.module.css'

interface BannerItem {
  id: string
  image: string
  href: string
}

const BANNERS: BannerItem[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1400&q=80',
    href: '/product/1',
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1400&q=80',
    href: '/category/beauty',
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1400&q=80',
    href: '/category/smartphones',
  },
]

const QUICK_CATEGORIES = [
  {
    slug: 'smartphones',
    key: 'smartphones',
    image: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-5s/thumbnail.webp',
  },
  {
    slug: 'groceries',
    key: 'groceries',
    image: 'https://cdn.dummyjson.com/product-images/groceries/apple/thumbnail.webp',
  },
  {
    slug: 'beauty',
    key: 'beauty',
    image: 'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp',
  },
  {
    slug: 'furniture',
    key: 'furniture',
    image: 'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp',
  },
  {
    slug: 'fragrances',
    key: 'fragrances',
    image: 'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const t = useLocaleStore((s) => s.t)
  const { products, categories, loading, fetchProducts, fetchCategories } = useProductsStore()

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [fetchProducts, fetchCategories])

  const extendedBanners = useMemo(
    () => [
      { ...BANNERS[BANNERS.length - 1], keyId: 'clone-last' },
      ...BANNERS.map((b) => ({ ...b, keyId: b.id })),
      { ...BANNERS[0], keyId: 'clone-first' },
    ],
    [],
  )

  const [currentIndex, setCurrentIndex] = useState(1)
  const [isTransitioning, setIsTransitioning] = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const [visibleCount, setVisibleCount] = useState(15)

  const currentIndexRef = useRef(1)
  const isMovingRef = useRef(false)
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const dragStartXRef = useRef(0)
  const dragOffsetRef = useRef(0)
  const isDraggingRef = useRef(false)
  const hasDraggedRef = useRef(false)
  const activePointerIdRef = useRef<number | null>(null)

  const setSlideIndex = useCallback((next: number, animate: boolean) => {
    currentIndexRef.current = next
    setIsTransitioning(animate)
    setCurrentIndex(next)
  }, [])

  const normalizeClone = useCallback(() => {
    if (currentIndexRef.current >= BANNERS.length + 1) {
      setSlideIndex(1, false)
    } else if (currentIndexRef.current <= 0) {
      setSlideIndex(BANNERS.length, false)
    }
  }, [setSlideIndex])

  const scheduleUnlock = useCallback(() => {
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    unlockTimerRef.current = setTimeout(() => {
      isMovingRef.current = false
      normalizeClone()
    }, 560)
  }, [normalizeClone])

  const nextSlide = useCallback(() => {
    if (isMovingRef.current) return
    if (currentIndexRef.current >= BANNERS.length + 1) {
      setSlideIndex(1, false)
      return
    }
    isMovingRef.current = true
    setSlideIndex(currentIndexRef.current + 1, true)
    scheduleUnlock()
  }, [scheduleUnlock, setSlideIndex])

  const prevSlide = useCallback(() => {
    if (isMovingRef.current) return
    if (currentIndexRef.current <= 0) {
      setSlideIndex(BANNERS.length, false)
      return
    }
    isMovingRef.current = true
    setSlideIndex(currentIndexRef.current - 1, true)
    scheduleUnlock()
  }, [scheduleUnlock, setSlideIndex])

  const startAutoPlay = useCallback(() => {
    if (autoPlayRef.current) clearInterval(autoPlayRef.current)
    autoPlayRef.current = setInterval(() => {
      nextSlide()
    }, 4500)
  }, [nextSlide])

  const stopAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current)
      autoPlayRef.current = null
    }
  }, [])

  useEffect(() => {
    startAutoPlay()
    return () => {
      stopAutoPlay()
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    }
  }, [startAutoPlay, stopAutoPlay])

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.propertyName !== 'transform') return
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current)
    isMovingRef.current = false
    normalizeClone()
  }

  const goToSlide = (index: number) => {
    const target = index + 1
    if (isMovingRef.current || target === currentIndexRef.current) return
    isMovingRef.current = true
    setSlideIndex(target, true)
    scheduleUnlock()
    startAutoPlay()
  }

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button === 2) return
    const target = e.target as HTMLElement
    if (target.closest('button')) return

    normalizeClone()
    isMovingRef.current = false
    isDraggingRef.current = true
    dragStartXRef.current = e.clientX
    dragOffsetRef.current = 0
    hasDraggedRef.current = false
    activePointerIdRef.current = e.pointerId

    setIsDragging(true)
    setDragOffset(0)
    stopAutoPlay()
  }

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!isDraggingRef.current) return
    const diff = e.clientX - dragStartXRef.current
    dragOffsetRef.current = diff
    setDragOffset(diff)

    if (Math.abs(diff) > 6 && !hasDraggedRef.current) {
      hasDraggedRef.current = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        return
      }
    }
  }

  const finishDrag = (e: React.PointerEvent<HTMLElement>) => {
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

    if (moved < -50) {
      nextSlide()
    } else if (moved > 50) {
      prevSlide()
    } else {
      setIsTransitioning(true)
    }

    startAutoPlay()
  }

  const onSlideClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (hasDraggedRef.current) {
      e.preventDefault()
      hasDraggedRef.current = false
    }
  }

  const activeDot =
    currentIndex === 0
      ? BANNERS.length - 1
      : currentIndex === BANNERS.length + 1
        ? 0
        : currentIndex - 1

  const cheapestByCategory = useMemo(() => {
    const map = new Map<string, Product>()
    for (const item of products) {
      const prev = map.get(item.category)
      if (!prev || item.price < prev.price) {
        map.set(item.category, item)
      }
    }
    return Array.from(map.values())
      .sort((a, b) => a.price - b.price)
      .slice(0, 10)
  }, [products])

  const handleShowMore = () => {
    if (visibleCount < 30 && visibleCount < products.length) {
      setVisibleCount((prev) => Math.min(prev + 15, products.length))
    } else {
      navigate('/category')
    }
  }

  const canExpand = visibleCount < 30 && visibleCount < products.length

  const trackStyle = {
    transform: `translateX(calc(${-(currentIndex * 100)}% + ${dragOffset}px))`,
    transition:
      isTransitioning && !isDragging
        ? 'transform 0.48s cubic-bezier(0.25, 0.8, 0.25, 1)'
        : 'none',
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.category_strip}>
        <Link to="/category" className={`${styles.cat_pill} ${styles.cat_pill_all}`}>
          {t('home.allCategoriesLink')}
        </Link>
        {categories.slice(0, 14).map((cat) => (
          <Link key={cat.slug} to={`/category/${cat.slug}`} className={styles.cat_pill}>
            {cat.name}
          </Link>
        ))}
      </div>

      <section
        className={`${styles.hero_slider} ${isDragging ? styles.hero_dragging : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerLeave={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div
          className={styles.slider_track}
          style={trackStyle}
          onTransitionEnd={handleTransitionEnd}
        >
          {extendedBanners.map((banner) => (
            <Link
              key={banner.keyId}
              to={banner.href}
              className={styles.slide_item}
              draggable={false}
              onClick={onSlideClick}
            >
              <img
                src={banner.image}
                alt={t(`home.banners.${banner.id}.title`)}
                className={styles.slide_img}
                draggable={false}
              />
              <div className={styles.slide_overlay}>
                <h2 className={styles.slide_title}>{t(`home.banners.${banner.id}.title`)}</h2>
                <p className={styles.slide_subtitle}>{t(`home.banners.${banner.id}.subtitle`)}</p>
              </div>
            </Link>
          ))}
        </div>

        <button
          type="button"
          className={`${styles.slider_arrow} ${styles.arrow_left}`}
          aria-label={t('home.prevSlide')}
          onClick={(e) => {
            e.stopPropagation()
            prevSlide()
            startAutoPlay()
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>

        <button
          type="button"
          className={`${styles.slider_arrow} ${styles.arrow_right}`}
          aria-label={t('home.nextSlide')}
          onClick={(e) => {
            e.stopPropagation()
            nextSlide()
            startAutoPlay()
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>

        <div className={styles.slider_dots}>
          {BANNERS.map((b, idx) => (
            <button
              key={b.id}
              type="button"
              className={`${styles.dot} ${idx === activeDot ? styles.dot_active : ''}`}
              onClick={(e) => {
                e.stopPropagation()
                goToSlide(idx)
              }}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      <div className={styles.quick_grid}>
        {QUICK_CATEGORIES.map((q) => (
          <Link key={q.slug} to={`/category/${q.slug}`} className={styles.quick_card}>
            <img src={q.image} alt={t(`home.quickCategories.${q.key}`)} className={styles.quick_img} />
            <span className={styles.quick_label}>{t(`home.quickCategories.${q.key}`)}</span>
          </Link>
        ))}
      </div>

      <section className={styles.section}>
        <div className={styles.section_head}>
          <h1 className={styles.section_title}>{t('home.popular')}</h1>
          <Link to="/category" className={styles.section_link}>
            {t('home.allCategoriesBtn')} ›
          </Link>
        </div>

        {loading && products.length === 0 ? (
          <div className={styles.grid}>
            {Array.from({ length: 10 }).map((_, idx) => (
              <div key={idx} className={styles.skeleton} />
            ))}
          </div>
        ) : (
          <>
            <div className={styles.grid}>
              {products.slice(0, visibleCount).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className={styles.more_wrap}>
              <button type="button" className={styles.more_btn} onClick={handleShowMore}>
                {canExpand ? t('home.showMore', { count: 15 }) : t('home.allCategoriesBtn')}
              </button>
            </div>
          </>
        )}
      </section>

      {cheapestByCategory.length > 0 && (
        <section className={styles.section}>
          <div className={styles.section_head}>
            <h2 className={styles.section_title}>{t('home.cheapestTitle')}</h2>
          </div>

          <div className={styles.grid}>
            {cheapestByCategory.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}