import type { Credit as CreditData } from '../data'

/** Credit card for a studio or person: logo (tinted cream), role, name and social handles. */
export function Credit({ credit: c, className = '' }: { credit: CreditData; className?: string }) {
  return (
    <div className={`flex items-center gap-5 border border-cream/15 bg-ink p-5 sm:gap-6 sm:p-6 ${className}`}>
      {c.logo && (
        <span
          role="img"
          aria-label={`${c.name} logo`}
          className="block h-16 shrink-0 bg-cream sm:h-20"
          style={{
            aspectRatio: `${c.logo.width} / ${c.logo.height}`,
            WebkitMask: `url('${c.logo.src}') center / contain no-repeat`,
            mask: `url('${c.logo.src}') center / contain no-repeat`,
          }}
        />
      )}
      <div className="min-w-0">
        <p className="label text-ember">{c.role}</p>
        <p className="display mt-1 text-3xl text-cream sm:text-4xl">{c.name}</p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          {c.links.map((l) => (
            <li key={l.url}>
              <a
                href={l.url}
                target="_blank"
                rel="noreferrer"
                className="link-u text-sm text-bone hover:text-cream"
                aria-label={`${c.name} on ${l.platform}: ${l.handle}`}
              >
                <span className="label text-[0.625rem] text-dust">{l.platform}</span> {l.handle}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
