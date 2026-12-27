import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useOrdersStore } from '../stores/useOrdersStore'
import { useUserStore } from '../stores/useUserStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import { formatDate } from '../utils/formatDate'
import styles from './OrdersPage.module.css'

export default function OrdersPage() {
  const { locale, t } = useLocaleStore()
  const { orders, addReview, getOrderItemReview } = useOrdersStore()
  const userName = useUserStore((s) => s.name)

  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [reviewerName, setReviewerName] = useState('')
  const [comment, setComment] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const openForm = (key: string) => {
    if (activeKey === key) {
      setActiveKey(null)
      return
    }
    setActiveKey(key)
    setRating(5)
    setReviewerName(userName)
    setComment('')
    setErrorMsg('')
  }

  const handleSubmit = (orderId: number, productId: number) => {
    if (rating < 1) {
      setErrorMsg(t('orders.errorStars'))
      return
    }
    if (!comment.trim()) {
      setErrorMsg(t('orders.errorComment'))
      return
    }
    addReview(productId, {
      orderId,
      reviewerName: reviewerName || userName,
      rating,
      comment,
    })
    setComment('')
    setRating(5)
    setErrorMsg('')
    setActiveKey(null)
  }

  return (
    <div className={`container ${styles.page}`}>
      <div className={styles.head}>
        <h1>{t('orders.title')}</h1>
        {orders.length > 0 && (
          <span className={styles.count}>
            {t('orders.count', { count: orders.length })}
          </span>
        )}
      </div>

      {orders.length === 0 ? (
        <div className={styles.empty}>
          <h2>{t('orders.emptyTitle')}</h2>
          <p>{t('orders.emptyText')}</p>
          <Link to="/" className={styles.start_btn}>
            {t('orders.startShopping')}
          </Link>
        </div>
      ) : (
        <div className={styles.list}>
          {orders.map((order) => (
            <div key={order.orderId} className={styles.order_card}>
              <div className={styles.order_top}>
                <div className={styles.order_meta}>
                  <b>{t('orders.orderNumber', { id: order.orderId })}</b>
                  <span>{formatDate(order.date, locale)}</span>
                </div>
                <div className={styles.order_right}>
                  <span className={styles.status_badge}>
                    {t('orders.statusDelivered')}
                  </span>
                  <b className={styles.order_total}>${order.total.toFixed(2)}</b>
                </div>
              </div>

              <div className={styles.items}>
                {order.items.map((item) => {
                  const key = `${order.orderId}-${item.id}`
                  const existingReview = getOrderItemReview(order.orderId, item.id)

                  return (
                    <div key={item.id} className={styles.item_box}>
                      <div className={styles.item_row}>
                        <Link to={`/product/${item.id}`} className={styles.thumb_wrap}>
                          <img src={item.thumbnail} alt={item.title} className={styles.thumb} />
                        </Link>

                        <div className={styles.item_info}>
                          <Link to={`/product/${item.id}`} className={styles.item_title}>
                            {item.title}
                          </Link>
                          <div className={styles.item_sub}>
                            {t('orders.qtyLabel')} {t('orders.pcs', { count: item.quantity })} •{' '}
                            {t('orders.priceLabel')} ${(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>

                        {existingReview ? (
                          <Link to={`/product/${item.id}`} className={styles.reviewed_link}>
                            {t('orders.reviewAdded')}
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => openForm(key)}
                            className={styles.review_btn}
                          >
                            {t('orders.leaveReview')}
                          </button>
                        )}
                      </div>

                      {existingReview && (
                        <div className={styles.saved_review}>
                          <span className={styles.stars}>{'★'.repeat(existingReview.rating)}</span>
                          <span>{existingReview.comment}</span>
                        </div>
                      )}

                      {activeKey === key && !existingReview && (
                        <div className={styles.review_form}>
                          <div className={styles.stars_pick}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setRating(star)}
                                className={star <= rating ? styles.star_on : styles.star_off}
                              >
                                ★
                              </button>
                            ))}
                          </div>

                          <input
                            type="text"
                            value={reviewerName}
                            onChange={(e) => setReviewerName(e.target.value)}
                            placeholder={t('orders.namePlaceholder')}
                            className={styles.input}
                          />

                          <textarea
                            rows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder={t('orders.commentPlaceholder')}
                            className={styles.textarea}
                          />

                          {errorMsg && <div className={styles.error}>{errorMsg}</div>}

                          <div className={styles.form_actions}>
                            <button
                              type="button"
                              className={styles.submit_btn}
                              onClick={() => handleSubmit(order.orderId, item.id)}
                            >
                              {t('orders.submit')}
                            </button>
                            <button
                              type="button"
                              className={styles.cancel_btn}
                              onClick={() => setActiveKey(null)}
                            >
                              {t('orders.cancel')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}