import { Link } from 'react-router-dom'
import { useLocaleStore } from '../stores/useLocaleStore'
import styles from './Footer.module.css'

export default function Footer() {
  const t = useLocaleStore((s) => s.t)
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.footer_inner}`}>
        <div className={styles.col}>
          <Link to="/" className={styles.logo}>
            <img src="/react.svg" alt="kh1kmatof react" />
            <span>kh1kmatof react</span>
          </Link>
          <p className={styles.desc}>
            {t('profile.aboutText').replaceAll('kh1kmatof next', 'kh1kmatof react').replaceAll('Next.js', 'React + Vite')}
          </p>
        </div>

        <div className={styles.col}>
          <h4>{t('footer.about')}</h4>
          <Link to="/">{t('nav.home')}</Link>
          <Link to="/category">{t('footer.allCategories')}</Link>
          <Link to="/profile">{t('footer.pickupPoints')}</Link>
        </div>

        <div className={styles.col}>
          <h4>{t('footer.forUsers')}</h4>
          <Link to="/favourites">{t('footer.favourites')}</Link>
          <Link to="/basket">{t('footer.basket')}</Link>
          <Link to="/orders">{t('nav.order')}</Link>
        </div>

        <div className={styles.col}>
          <h4>{t('footer.contactUs')}</h4>
          <a href="tel:+998777120719">+998 77 712 07 19</a>
          <a href="mailto:kh1kmatof.official@gmail.com">kh1kmatof.official@gmail.com</a>
          <Link to="/profile">{t('nav.profile')}</Link>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={`container ${styles.bottom_inner}`}>
          <span>
            {t('footer.copyright', { year }).replaceAll('kh1kmatof next', 'kh1kmatof react')}
          </span>
          <div className={styles.bottom_links}>
            <span>{t('footer.privacyPolicy')}</span>
            <span>{t('footer.userAgreement')}</span>
          </div>
        </div>
      </div>

      <div className={styles.kh1kmatof_sign}>
        <p>
          by{' '}
          <a
            href="https://github.com/kh1kmatof"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.kh1kmatof_brand}
          >
            kh1kmatof
          </a>
        </p>
      </div>
    </footer>
  )
}