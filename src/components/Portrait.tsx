import type { Art, Field } from '../data'

interface Props {
  art: Field<Art>
  fileNo?: string
  className?: string
  /** Use the small rendition when one exists */
  small?: boolean
  eager?: boolean
}

/**
 * A portrait plate. With artwork it crops the creator's image;
 * without, it shows a designed "no image on file" plate — never a stand-in face.
 */
export function Portrait({ art, fileNo, className = '', small = false, eager = false }: Props) {
  if (!art) return <NoImage fileNo={fileNo} className={className} />
  const paper = art.ground === 'paper'
  return (
    <div className={`relative overflow-hidden ${paper ? 'bg-paper' : 'bg-coal'} ${className}`}>
      <img
        src={small && art.srcSm ? art.srcSm : art.src}
        alt={art.alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        draggable={false}
        className={`plate-img absolute inset-0 h-full w-full object-cover ${paper ? 'mix-blend-multiply' : ''}`}
        style={{
          objectPosition: art.position ?? 'center',
          transform: art.zoom ? `scale(${art.zoom})` : undefined,
          transformOrigin: art.origin,
        }}
      />
    </div>
  )
}

export function NoImage({ fileNo, className = '' }: { fileNo?: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label="No image on file"
      className={`hatch relative flex items-end overflow-hidden bg-coal ${className}`}
    >
      {/* Abstract, deliberately faceless silhouette */}
      <svg aria-hidden="true" viewBox="0 0 200 250" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <path
          d="M100 46c22-3 41 13 40 39-1 15-6 27-15 35-3 3-4 8-1 12 6 8 21 10 37 18 22 11 33 30 39 60v40H0v-40c6-31 18-50 41-61 15-7 30-9 36-17 3-4 2-9-1-12-9-9-15-21-16-36-1-25 17-36 40-38z"
          fill="#070505"
        />
        <path
          d="M100 46c22-3 41 13 40 39-1 15-6 27-15 35-3 3-4 8-1 12 6 8 21 10 37 18 22 11 33 30 39 60"
          fill="none"
          stroke="#a50e17"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />
        <g stroke="#ff5a1f" strokeWidth="1.5" fill="none">
          <path d="M14 14h18M14 14v18" />
          <path d="M186 14h-18M186 14v18" />
        </g>
        <path d="M70 92h60" stroke="#eadfc8" strokeWidth="9" />
      </svg>
      <div className="relative z-10 w-full p-3 sm:p-4">
        <p className="typed text-[0.8rem] leading-tight text-cream sm:text-sm">NO IMAGE ON FILE</p>
        <p className="label mt-1 text-[0.6rem] text-dust">{fileNo ? `${fileNo} · ` : ''}Awaiting artwork</p>
      </div>
    </div>
  )
}
