import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBasketStore } from '../stores/useBasketStore'
import { useOrdersStore } from '../stores/useOrdersStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import styles from './BasketPage.module.css'

export default function BasketPage() {
  const t = useLocaleStore((s) => s.t)
  const {
    items,
    increaseQty,
    decreaseQty,
    removeFromBasket,
    toggleSelect,
    toggleSelectAll,
    removeSelected,
  } = useBasketStore()
  const addOrder = useOrdersStore((s) => s.addOrder)
  const getAvailableStock = useOrdersStore((s) => s.getAvailableStock)

  const [orderPlaced, setOrderPlaced] = useState(false)

  const selectedItems = items.filter((i) => i.selected)
  const allSelected = items.length > 0 && selectedItems.length === items.length
  const totalCount = selectedItems.reduce((sum, i) => sum + i.quantity, 0)

  const total = selectedItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const oldTotal = selectedItems.reduce((sum, i) => {
    const oldP = i.discountPercentage > 0 ? i.price / (1 - i.discountPercentage / 100) : i.price
    return sum + oldP * i.quantity
  }, 0)
  const discount = Math.max(0, oldTotal - total)

  const handleCheckout = () => {
    if (selectedItems.length === 0) return
    addOrder({ items: selectedItems, total, oldTotal, discount })
    removeSelected()
    setOrderPlaced(true)
  }

  return (
    <div className={`container ${styles.page}`}>
      {orderPlaced && (
        <div className={styles.success_banner}>
          <b>{t('basket.orderSuccessTitle')}</b>
          <p>
            {t('basket.orderSuccessPrefix')}{' '}
            <Link to="/orders" className={styles.success_link}>
              {t('basket.orderSuccessLink')}
            </Link>{' '}
            {t('basket.orderSuccessSuffix')}
          </p>
        </div>
      )}

      {items.length === 0 ? (
        <div className={styles.empty}>
          <h1>{t('basket.emptyTitle')}</h1>
          <p>{t('basket.emptyText')}</p>
          <Link to="/" className={styles.empty_btn}>
            {t('basket.backHome')}
          </Link>
        </div>
      ) : (
        <>
          <h1 className={styles.heading}>
            {t('basket.title')}{' '}
            <span>{t('basket.itemsCount', { count: items.length })}</span>
          </h1>

          <div className={styles.layout}>
            <div className={styles.list_card}>
              <div className={styles.list_head}>
                <label className={styles.check_all}>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                  />
                  <span>
                    {allSelected ? t('basket.deselectAll') : t('basket.selectAll')}
                  </span>
                </label>

                {selectedItems.length > 0 && (
                  <button type="button" className={styles.delete_sel} onClick={removeSelected}>
                    {t('basket.deleteSelected')}
                  </button>
                )}
              </div>

              {items.map((item) => {
                const maxStock = getAvailableStock(item)
                return (
                  <div key={item.id} className={styles.row}>
                    <input
                      type="checkbox"
                      checked={item.selected}
                      onChange={() => toggleSelect(item.id)}
                      className={styles.checkbox}
                    />
                    <Link to={`/product/${item.id}`} className={styles.thumb_wrap}>
                      <img src={item.thumbnail} alt={item.title} className={styles.thumb} />
                    </Link>

                    <div className={styles.row_info}>
                      <Link to={`/product/${item.id}`} className={styles.item_title}>
                        {item.title}
                      </Link>
                      <div className={styles.item_meta}>
                        {item.brand && <span>{t('basket.brand')} {item.brand}</span>}
                        <span>{t('basket.inStock', { count: maxStock })}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.id)}
                        className={styles.remove_btn}
                      >
                        {t('basket.remove')}
                      </button>
                    </div>

                    <div className={styles.row_right}>
                      <div className={styles.qty_ctrl}>
                        <button type="button" onClick={() => decreaseQty(item.id)}>−</button>
                        <b>{item.quantity}</b>
                        <button
                          type="button"
                          disabled={item.quantity >= maxStock}
                          onClick={() => increaseQty(item.id, maxStock)}
                        >
                          +
                        </button>
                      </div>
                      <div className={styles.item_price}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            <aside className={styles.summary}>
              <h3>{t('basket.summaryTitle')}</h3>

              <div className={styles.sum_row}>
                <span>{t('basket.productsCount', { count: totalCount })}</span>
                <span>${oldTotal.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div className={`${styles.sum_row} ${styles.discount_row}`}>
                  <span>{t('basket.discount')}</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className={styles.sum_total}>
                <span>{t('basket.total')}</span>
                <b>${total.toFixed(2)}</b>
              </div>

              {discount > 0 && (
                <div className={styles.savings_badge}>
                  {t('basket.savings', { amount: discount.toFixed(2) })}
                </div>
              )}

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={handleCheckout}
                className={styles.checkout_btn}
              >
                {t('basket.checkout')}
              </button>

              <p className={styles.free_note}>{t('basket.freeDelivery')}</p>
            </aside>
          </div>
        </>
      )}
    </div>
  )
}