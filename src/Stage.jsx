import { useEffect, useRef, useState } from 'react'
export function Stage({ paused, t }) {
  const stage = useRef(null)
  const active = useRef(null)
  const [ready, setReady] = useState(false)
  const [burst, setBurst] = useState(0)
  useEffect(() => {
    let disposed = false
    const host = stage.current
    const init = () =>
      import('./party')
        .then(({ party }) => {
          if (!disposed) {
            active.current = party(host, () => setReady(false))
            setReady(Boolean(active.current))
          }
        })
        .catch(() => setReady(false))
    const id = setTimeout(init, 100)
    return () => {
      clearTimeout(id)
      disposed = true
      active.current?.dispose()
    }
  }, [])
  useEffect(() => {
    active.current?.pause(paused)
  }, [paused, ready])
  const celebrate = () => {
    setBurst((n) => n + 1)
    active.current?.pop()
  }
  return (
    <div ref={stage} className={'stage' + (ready ? ' ready' : '')}>
      <div className="decor" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <button className="dino" onClick={celebrate} aria-label={t.pop}>
        <span>
          <img
            width="1402"
            height="1122"
            fetchPriority="high"
            src="/dino1400.webp"
            srcSet="/dino720.webp 720w, /dino1400.webp 1400w"
            sizes="(max-width:760px) 100vw, 56vw"
            alt=""
          />
        </span>
      </button>
      {burst > 0 && (!ready || paused) && (
        <div key={burst} className="burst" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <i
              key={i}
              style={{ '--i': i, background: ['#fe449c', '#fc8b34', '#7e49ef', '#ffce21'][i % 4] }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
