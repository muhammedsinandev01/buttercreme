import { forwardRef, useEffect, useRef, useState } from 'react'
import { WORDMARK_PATH, WORDMARK_VIEWBOX } from '../data/wordmark'
import { goTo } from '../lib/motion'

export const Wordmark = ({ className = '' }) => (
  <svg className={'wordmark ' + className} viewBox={WORDMARK_VIEWBOX} role="img" aria-label="Buttercreme">
    <path d={WORDMARK_PATH} fill="currentColor" />
  </svg>
)

/* A photograph in two sizes. Files are /public/img/<name>-<width>.webp */
export const Photo = forwardRef(function Photo(
  { name, w, small = 420, sizes = '50vw', ratio, alt = '', eager = false, className = '', ...rest }, ref,
) {
  const src = (n) => `${import.meta.env.BASE_URL}img/${name}-${n}.webp`
  return (
    <img
      ref={ref}
      className={className}
      src={src(w)}
      srcSet={small < w ? `${src(small)} ${small}w, ${src(w)} ${w}w` : undefined}
      sizes={sizes}
      width={w}
      height={Math.round(w / (ratio || 1))}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
      {...rest}
    />
  )
})

export const Tub = ({ product, sizes, alt, ...rest }) => (
  <Photo name={'tub-' + product.img} w={product.w} small={360} sizes={sizes}
    alt={alt ?? `${product.name} brownie tub, seen from above`} {...rest} />
)

export const Jump = ({ to, children, onGo, ...rest }) => (
  <a href={'#' + to} {...rest} onClick={(e) => { e.preventDefault(); onGo?.(); goTo(to) }}>{children}</a>
)

export function Qty({ value, onChange, label, min = 1 }) {
  return (
    <div className="qty" role="group" aria-label={`Quantity, ${label}`}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="One less">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(Math.min(50, value + 1))} aria-label="One more">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10" /></svg>
      </button>
    </div>
  )
}

/* True once the element has come within `margin` of the screen. */
export function useNear(margin = '60%') {
  const ref = useRef(null)
  const [near, set] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (set(true), io.disconnect()), { rootMargin: margin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [margin])
  return [ref, near]
}
