import { useEffect, useRef, useState } from 'react'
import { Rotate3D } from 'lucide-react'
const labels = { lv: 'Pagriezt 3D modeli', en: 'Rotate 3D model', ru: 'Повернуть 3D-модель' }
export function Playground({ lang, paused, t }) {
  const mount = useRef(null)
  const api = useRef(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const node = mount.current
    let disposed = false
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        import('./model')
          .then(({ model }) => {
            if (disposed) return
            api.current = model(node, () => setReady(false))
            setReady(!!api.current)
          })
          .catch(() => setReady(false))
      },
      { rootMargin: '320px' },
    )
    io.observe(node)
    return () => {
      disposed = true
      io.disconnect()
      api.current?.dispose()
    }
  }, [])
  useEffect(() => api.current?.pause(paused), [paused, ready])
  return (
    <div className="model">
      <div className={'modelView' + (ready ? ' active' : '')} ref={mount} aria-hidden="true">
        {!ready && <img src="/zone1.webp" loading="lazy" alt="" />}
      </div>
      {ready ? (
        <button onClick={() => api.current?.spin()}>
          <Rotate3D />
          {labels[lang]}
        </button>
      ) : (
        <small>{t.art}</small>
      )}
    </div>
  )
}
