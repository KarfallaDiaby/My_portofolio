import { KD_BLUE, KD_PRO, KD_SET, KD_VIEWBOX } from '@/content/kd'

/** The KD monogram: the K (set square) in blue, the D (protractor) in the text colour. */
export function KDMark({ size = 28, title }: { size?: number; title?: string }) {
  return (
    <svg
      className="kdmark"
      width={size}
      height={size}
      viewBox={`0 0 ${KD_VIEWBOX} ${KD_VIEWBOX}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d={KD_SET} fill={KD_BLUE} />
      <path d={KD_PRO} fill="currentColor" />
    </svg>
  )
}
