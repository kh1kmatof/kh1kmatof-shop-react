import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useUserStore } from '../stores/useUserStore'
import { useOrdersStore } from '../stores/useOrdersStore'
import { useFavouritesStore } from '../stores/useFavouritesStore'
import { useBasketStore } from '../stores/useBasketStore'
import { useLocaleStore } from '../stores/useLocaleStore'
import { REGION_KEYS, type RegionKey } from '../utils/regions'
import styles from './ProfilePage.module.css'

interface FaqItem {
  q: string
  a: string
}

interface ProfileForm {
  name: string
  username: string
  phone: string
  email: string
}

export default function ProfilePage() {
  const { locale, setLocale, t, tRaw } = useLocaleStore()
  const { name, username, phone, email, region, setRegion, updateProfile } = useUserStore()
  const orders = useOrdersStore((s) => s.orders)
  const customReviews = useOrdersStore((s) => s.customReviews)
  const clearOrders = useOrdersStore((s) => s.clearOrders)
  const favourites = useFavouritesStore((s) => s.items)
  const clearFavourites = useFavouritesStore((s) => s.clearFavourites)
  const clearBasket = useBasketStore((s) => s.clearBasket)

  const [draft, setDraft] = useState<ProfileForm | null>(null)
  const [saved, setSaved] = useState(false)
  const [clearedMsg, setClearedMsg] = useState(false)

  const form: ProfileForm = draft ?? { name, username, phone, email }
  const validRegion: RegionKey = REGION_KEYS.includes(region) ? region : 'toshkent'

  const reviewsCount = Object.values(customReviews).reduce(
    (sum, list) => sum + list.length,
    0,
  )
  const faqList = tRaw<FaqItem[]>('profile.faqList') || []

  const handleFieldChange = (field: keyof ProfileForm, value: string) => {
    setDraft({ ...form, [field]: value })
  }

  const handleSave = (e: FormEvent) => {
    e.preventDefault()
    updateProfile(form)
    setDraft(null)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClearAll = () => {
    if (!window.confirm(t('profile.clearConfirm'))) return
    clearBasket()
    clearFavourites()
    clearOrders()
    setClearedMsg(true)
    setTimeout(() => setClearedMsg(false), 2500)
  }

  return (
    <div className={`container ${styles.page}`}>
      <h1 className={styles.title}>{t('profile.title')}</h1>

      <div className={styles.stats}>
        <Link to="/orders" className={styles.stat_card}>
          <b>{orders.length}</b>
          <span>{t('profile.statsOrders')}</span>
        </Link>
        <Link to="/favourites" className={styles.stat_card}>
          <b>{favourites.length}</b>
          <span>{t('profile.statsFavourites')}</span>
        </Link>
        <div className={styles.stat_card}>
          <b>{reviewsCount}</b>
          <span>{t('profile.statsReviews')}</span>
        </div>
      </div>

      <div className={styles.grid}>
        <form onSubmit={handleSave} className={styles.card}>
          <h2>{t('profile.settings')}</h2>

          <label className={styles.field}>
            <span>{t('profile.name')}</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span>{t('profile.username')}</span>
            <input
              type="text"
              value={form.username}
              onChange={(e) => handleFieldChange('username', e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span>{t('profile.phone')}</span>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => handleFieldChange('phone', e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span>{t('profile.email')}</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
            />
          </label>

          <button type="submit" className={styles.save_btn}>
            {saved ? t('profile.saved') : t('profile.save')}
          </button>
        </form>

        <div className={styles.side_col}>
          <div className={styles.card}>
            <h2>{t('profile.city')} &amp; {t('profile.siteLanguage')}</h2>

            <label className={styles.field}>
              <span>{t('profile.selectCityTitle')}</span>
              <select
                value={validRegion}
                onChange={(e) => setRegion(e.target.value as RegionKey)}
              >
                {REGION_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t(`regions.${key}`)}
                  </option>
                ))}
              </select>
            </label>

            <div className={styles.lang_switch}>
              <button
                type="button"
                className={`${styles.lang_btn} ${locale === 'uz' ? styles.lang_active : ''}`}
                onClick={() => setLocale('uz')}
              >
                O&apos;zbekcha
              </button>
              <button
                type="button"
                className={`${styles.lang_btn} ${locale === 'ru' ? styles.lang_active : ''}`}
                onClick={() => setLocale('ru')}
              >
                Русский
              </button>
            </div>
          </div>

          <div className={styles.card}>
            <h2>{t('profile.faq')}</h2>
            <div className={styles.faq_list}>
              {faqList.map((item, idx) => (
                <details key={idx} className={styles.faq_item}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className={styles.card}>
            <h2>{t('profile.dangerZone')}</h2>
            {clearedMsg && (
              <p className={styles.cleared}>{t('profile.clearedSuccess')}</p>
            )}
            <button type="button" onClick={handleClearAll} className={styles.danger_btn}>
              {t('profile.clearLocalData')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}