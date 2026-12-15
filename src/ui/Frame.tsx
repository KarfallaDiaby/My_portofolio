import type { Media } from '@/content/projects'

/**
 * An image in a frame with print crop marks. The frame takes the colour of the
 * identity, so an image shown whole ("contain") sits on its own background.
 * With `gl`, the desktop stage draws the image in WebGL over this exact place
 * (reveal, hover); the HTML image stays for layout, loading and screen readers.
 */
export function Frame({
  media,
  tone,
  ratio,
  fit = 'cover',
  thumb = false,
  sizes = '100vw',
  eager = false,
  gl = false,
  label,
  className = '',
}: {
  media: Media
  tone?: string
  ratio?: string
  fit?: 'cover' | 'contain'
  thumb?: boolean
  sizes?: string
  eager?: boolean
  gl?: boolean
  label?: string
  className?: string
}) {
  const style = {
    '--tone': tone ?? 'var(--night-2)',
    aspectRatio: ratio ?? `${media.w} / ${media.h}`,
  } as React.CSSProperties
  return (
    <figure className={`frame frame--${fit} ${className}`} style={style} data-gl={gl ? '' : undefined}>
      <span className="frame__img">
        <img
          src={thumb ? media.thumb : media.src}
          srcSet={`${media.thumb} 960w, ${media.src} ${media.w}w`}
          sizes={sizes}
          width={media.w}
          height={media.h}
          alt={media.alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      </span>
      <span className="frame__crop" aria-hidden />
      {label && <figcaption className="frame__label">{label}</figcaption>}
    </figure>
  )
}
