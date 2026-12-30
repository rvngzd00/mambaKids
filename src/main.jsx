import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CalendarDays,
  MapPin,
  Globe2,
  PartyPopper,
  Phone,
  Mail,
  Clock3,
  Menu,
  X,
  MessageCircleQuestion,
  Images,
  Tags,
  Check,
  Plus,
  Minus,
  MapPinned,
  Pause,
  Play,
  Shapes,
  MessagesSquare,
  Sun,
  Sparkles,
} from 'lucide-react'
import '@fontsource/lilita-one'
import '@fontsource-variable/nunito'
import '@fontsource/dela-gothic-one/cyrillic-400.css'
import './style.css'
import { copy, languages } from './content'
import { rates, tel, email, phone } from './booking'
import { Booking } from './Booking.jsx'
import { Playground } from './Playground'
import { Stage } from './Stage'
const map =
  'https://www.google.com/maps/search/?api=1&query=Mamba%20Bru%C5%86inieku%20iela%2072A%20R%C4%ABga%20Latvia'
const external = { target: '_blank', rel: 'noreferrer' }
const photos = 'https://www.instagram.com/bernuistaba_mamba/'
const address = 'Bruņinieku iela 72A, Rīga'
const nav = [
  ['rooms', Shapes],
  ['prices', Tags],
  ['faq', MessageCircleQuestion],
  ['contact', Phone],
]
function Brand({ t }) {
  return (
    <a className="brand" href="#home" aria-label={'Mamba · ' + t.home}>
      <img src="/brand.svg" alt="Mamba" width="212" height="77" />
    </a>
  )
}
function Header({ lang, setLang, t, book }) {
  const [open, setOpen] = useState('')
  const holder = useRef(null)
  useEffect(() => {
    if (!open) return
    if (open === 'menu') holder.current.querySelector('nav a').focus({ preventScroll: true })
    function leave(e) {
      if (!holder.current.contains(e.target)) setOpen('')
    }
    function escape(e) {
      if (e.key === 'Escape') {
        holder.current.querySelector('[aria-expanded="true"]')?.focus()
        setOpen('')
      }
    }
    document.addEventListener('pointerdown', leave)
    document.addEventListener('focusin', leave)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', leave)
      document.removeEventListener('focusin', leave)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  function toggle(name) {
    setOpen(open === name ? '' : name)
  }
  return (
    <header ref={holder} className="wrap">
      <Brand t={t} />
      <nav className={open === 'menu' ? 'opened' : ''}>
        {nav.map(([id, Icon], i) => (
          <a key={id} onClick={() => setOpen('')} href={'#' + id}>
            <Icon />
            {t.nav[i]}
          </a>
        ))}
      </nav>
      <div className="controls">
        <div className="lang">
          <button
            className="langToggle"
            aria-label={lang.toUpperCase() + ' · ' + t.lang + ' ' + languages[lang]}
            aria-expanded={open === 'lang'}
            onClick={() => toggle('lang')}
          >
            <Globe2 />
            {lang.toUpperCase()}
          </button>
          {open === 'lang' && (
            <div className="langMenu">
              {Object.entries(languages).map(([id, label]) => (
                <button
                  key={id}
                  lang={id}
                  aria-pressed={id === lang}
                  onClick={() => {
                    setLang(id)
                    setOpen('')
                    holder.current.querySelector('.langToggle').focus()
                  }}
                >
                  <Globe2 />
                  {label}
                  {id === lang && <Check />}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="btn primary"
          onClick={() => {
            setOpen('')
            book()
          }}
        >
          <CalendarDays />
          {t.book}
        </button>
        <button
          className="toggle"
          aria-expanded={open === 'menu'}
          aria-label={t.menu}
          onClick={() => toggle('menu')}
        >
          {open === 'menu' ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}
function Strikes() {
  return (
    <svg className="rays" viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M7 25 13 5M21 31 39 15M28 42 45 39"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="7"
        fill="none"
      />
    </svg>
  )
}
function Hero({ t, book, paused, setPaused }) {
  return (
    <div className="hero wrap">
      <div className="heroCopy">
        <a href={map} {...external} className="location">
          <MapPin />
          {address}
        </a>
        <h1>
          {t.headline[0]}
          <br />
          <span>
            {t.headline[1]}
            <Strikes />
            <svg
              viewBox="0 0 360 28"
              className="underline"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M6 22Q158 -7 355 16Q236 3 48 24"
                fill="#ffbe24"
                stroke="#ffbe24"
                strokeWidth="7"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </span>
        </h1>
        <p>{t.intro}</p>
        <div className="actions">
          <button className="btn primary" onClick={() => book()}>
            <CalendarDays />
            {t.plan}
          </button>
          <a href="#rooms" className="btn white">
            <Images />
            {t.tour}
          </a>
        </div>
      </div>
      <Stage t={t} paused={paused} />
      <button
        className="motion"
        onClick={() => setPaused((v) => !v)}
        aria-label={paused ? t.play : t.pause}
        title={paused ? t.play : t.pause}
      >
        {paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}
      </button>
    </div>
  )
}
function Modal({ children, close, t, small }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      aria-labelledby="modal-heading"
      ref={ref}
      className={small ? 'small' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modalInside">
        <button className="close" onClick={close} aria-label={t.close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function Rooms({ t, open }) {
  return (
    <section aria-label={t.nav[0]} id="rooms" className="wrap section">
      <h2>
        <Strikes />
        {t.rooms}
        <Strikes />
      </h2>
      <div className="cards">
        {t.areas.map(([title, age], i) => (
          <button
            className={'zone tone' + i}
            key={i}
            aria-haspopup="dialog"
            onClick={() => open({ area: i })}
          >
            <img src={'/zone' + i + '.webp'} alt="" width="540" height="540" loading="lazy" />
            <span className="zoneText">
              <strong>{title}</strong>
              <span>{age}</span>
            </span>
            <i>
              <Plus />
            </i>
          </button>
        ))}
      </div>
      <a className="photo" href={photos} {...external}>
        <Images />
        {t.photos}
      </a>
    </section>
  )
}
function Pricing({ t, book, lang, paused }) {
  return (
    <section aria-label={t.nav[1]} id="prices" className="section">
      <div className="wrap">
        <h2>
          <Strikes />
          {t.prices}
          <Strikes />
        </h2>
        <div className="pricingLayout">
          <Playground t={t} lang={lang} paused={paused} />
          <div className="prices">
            {rates.map(({ price, slots }, i) => (
              <article key={price}>
                <h3>
                  {i ? <PartyPopper /> : <Sun />}
                  {i ? t.weekend : t.weekdays}
                </h3>
                <div>
                  <strong>{price} €</strong>
                  <span>
                    <Clock3 />
                    {t.duration}
                  </span>
                </div>
                <p>{i ? slots.map((time) => <span key={time}>{time}</span>) : t.from}</p>
                <button className="btn primary" onClick={() => book(i)}>
                  <CalendarDays />
                  {t.book}
                </button>
              </article>
            ))}
          </div>
        </div>
        <p className="notes">{t.notes}</p>
      </div>
    </section>
  )
}
function App() {
  const [lang, setLang] = useState(() => {
    let l = new URLSearchParams(location.search).get('lang')
    return Object.hasOwn(languages, l) ? l : 'lv'
  })
  const [modal, open] = useState(null)
  const origin = useRef(null)
  function closeModal() {
    open(null)
    requestAnimationFrame(() => origin.current?.focus({ preventScroll: true }))
  }
  function show(value) {
    if (!modal) origin.current = document.activeElement
    open(value)
  }
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const handle = () => setPaused(mq.matches)
    mq.addEventListener('change', handle)
    return () => mq.removeEventListener('change', handle)
  }, [])
  const t = copy[lang]
  const book = (kind) => show({ kind })
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'Mamba | ' + t.title
    document.querySelector('meta[name=description]').content = t.intro
    const url = new URL(location.href)
    if (lang === 'lv') url.searchParams.delete('lang')
    else url.searchParams.set('lang', lang)
    history.replaceState(null, '', url)
  }, [lang, t])
  const props = { t, book, lang, setLang }
  return (
    <div id="home" lang={lang} className={paused ? 'paused' : ''}>
      <div className="sky">
        <Header {...props} />
        <main>
          <Hero {...props} paused={paused || !!modal} setPaused={setPaused} />
        </main>
        <svg className="wave" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="currentColor"
            d="M0 49 C185 -40 347 104 597 52 S923 71 1100 49 S1322 2 1440 42 V96 H0Z"
          />
        </svg>
      </div>
      <Rooms t={t} open={show} />
      <Pricing {...props} paused={paused || !!modal} />
      <section aria-label={t.nav[2]} id="faq" className="section wrap">
        <h2>
          <Strikes />
          {t.faq}
          <Strikes />
        </h2>
        {t.questions.map(([q, a], i) => (
          <details name="question" key={i}>
            <summary>
              <MessagesSquare />
              {q}
              <Plus className="plus" />
              <Minus className="minus" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
      <footer id="contact">
        <div className="wrap">
          <h2>{t.contact}</h2>
          <div className="contacts">
            <a href={map} {...external}>
              <MapPinned />
              {address}
            </a>
            <a href={tel}>
              <Phone />
              {phone}
            </a>
            <a href={'mailto:' + email}>
              <Mail />
              {email}
            </a>
          </div>
          <button className="btn white" onClick={() => book()}>
            <CalendarDays />
            {t.plan}
          </button>
          <div className="social">
            <a href={photos} {...external} aria-label="Instagram">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.3" />
                <circle cx="17.5" cy="6.8" r="1.25" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href="https://www.facebook.com/MambaRiga" {...external} aria-label="Facebook">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M14.4 22v-9h3.2l.5-3.5h-3.7V7.2c0-1.1.4-1.9 2-1.9H18V2.2a26 26 0 0 0-3-.2c-3 0-4.9 1.8-4.9 5v2.5H7V13h3.1v9Z" />
              </svg>
            </a>
          </div>
          <div className="credit"><a className="creator-link" href="https://rvngzd.com/" target="_blank" rel="noopener noreferrer">CRAFTED BY RVNGZD ©</a></div>
        </div>
      </footer>
      {modal && (
        <Modal key={modal.area ?? 'booking'} close={closeModal} small={modal.area !== undefined} t={t}>
          {modal.area !== undefined ? (
            <div className="areaDetail">
              <div className={'detailArt tone' + modal.area}>
                <img alt={t.art} src={'/zone' + modal.area + '.webp'} />
              </div>
              <div className="detailBody">
                <b>
                  <Sparkles />
                  {t.areas[modal.area][1]}
                </b>
                <h2 id="modal-heading">{t.areas[modal.area][0]}</h2>
                <p>{t.areas[modal.area][2]}</p>
                <button className="btn primary" onClick={() => book()}>
                  <CalendarDays />
                  {t.plan}
                </button>
              </div>
            </div>
          ) : (
            <Booking t={t} lang={lang} kind={modal.kind} />
          )}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')).render(<App />)
