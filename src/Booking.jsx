import { useState } from 'react'
import {
  CalendarDays,
  PartyPopper,
  Mail,
  Phone,
  Copy,
  Clock3,
  Check,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { rates, category, rigaToday, asDate, nextDate, key, monthGrid, tel, email } from './booking'
export function Booking({ t, lang, kind }) {
  const today = rigaToday()
  const [date, setDate] = useState(() => nextDate(today, kind))
  const [month, setMonth] = useState(() => date.slice(0, 7))
  const [slot, setSlot] = useState(0)
  const [extra, setExtra] = useState(false)
  const [result, setResult] = useState('')
  const rate = rates[category(date)]
  const label = (d, options) => asDate(d).toLocaleDateString(lang, { timeZone: 'UTC', ...options })
  const detailed = (d) => label(d, { dateStyle: 'full' })
  const requests = [
    t.msg,
    detailed(date) + ' · ' + rate.slots[slot] + ' (Rīga)',
    t.package + ' · ' + t.duration + ' · ' + rate.price + ' €',
    extra ? t.animator : '',
  ]
    .filter(Boolean)
    .join('\n')
  const subject = t.subject + ' · ' + date
  const href =
    'mailto:' +
    email +
    '?subject=' +
    encodeURIComponent(subject) +
    '&body=' +
    encodeURIComponent(requests)
  function changeMonth(n) {
    const first = asDate(month + '-01')
    first.setUTCMonth(first.getUTCMonth() + n)
    const target = key(first)
    const day = target > today ? target : nextDate(today)
    setMonth(day.slice(0, 7))
    setDate(day)
    setSlot(0)
    setResult('')
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(requests)
      setResult('ok')
    } catch {
      setResult('manual')
    }
  }
  return (
    <div className="booking">
      <h2 id="modal-heading">
        <CalendarDays />
        {t.plan}
      </h2>
      <div className="bookingBody">
        <div className="calendar">
          <h3>{t.date}</h3>
          <div className="month">
            <button
              aria-label={t.prev}
              disabled={month <= nextDate(today).slice(0, 7)}
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft />
            </button>
            <b aria-live="polite">{label(month + '-01', { month: 'long', year: 'numeric' })}</b>
            <button aria-label={t.next} onClick={() => changeMonth(1)}>
              <ChevronRight />
            </button>
          </div>
          <div className="grid">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i}>
                {label('2026-01-' + String(5 + i).padStart(2, '0'), { weekday: 'short' })}
              </span>
            ))}
            {monthGrid(month).map((d, i) =>
              d ? (
                <button
                  key={d}
                  disabled={d <= today}
                  aria-label={detailed(d)}
                  aria-pressed={date === d}
                  onClick={() => {
                    setDate(d)
                    setSlot(0)
                    setResult('')
                  }}
                >
                  {Number(d.slice(-2))}
                </button>
              ) : (
                <i key={i} />
              ),
            )}
          </div>
        </div>
        <div className="summary">
          <b className="chosen">
            <CalendarRange size={19} />
            {detailed(date)}
          </b>
          <h3>
            <Clock3 size={17} />
            {t.time} · {t.duration}
          </h3>
          <div className="slots">
            {rate.slots.map((s, i) => (
              <button
                key={s}
                onClick={() => {
                  setSlot(i)
                  setResult('')
                }}
                aria-pressed={i === slot}
              >
                {s}
              </button>
            ))}
          </div>
          <label>
            <input
              type="checkbox"
              checked={extra}
              onChange={(e) => {
                setExtra(e.target.checked)
                setResult('')
              }}
            />
            <PartyPopper size={18} />
            {t.animator}
          </label>
          <div className="quote" aria-live="polite">
            {t.estimate}
            <strong>{rate.price} €</strong>
          </div>
          <p>{t.notice}</p>
          {date > today ? (
            <>
              <a className="btn primary" href={href}>
                <Mail />
                {t.send}
              </a>
              <div className="quick">
                <button onClick={copy} aria-live="polite">
                  {result === 'ok' ? <Check /> : <Copy />}
                  {result === 'ok' ? t.copied : t.copy}
                </button>
                <a href={tel}>
                  <Phone />
                  {t.call}
                </a>
              </div>
              {result === 'manual' && (
                <textarea
                  readOnly
                  aria-label={t.show}
                  value={email + '\n' + requests}
                  onFocus={(e) => e.target.select()}
                />
              )}
            </>
          ) : (
            <p role="alert">{t.invalid}</p>
          )}
        </div>
      </div>
    </div>
  )
}
