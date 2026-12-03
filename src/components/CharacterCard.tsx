import { ArrowRight } from 'lucide-react'
import { fileStatus, getClass, getUniverse, type Character } from '../data'
import { useAccount } from '../lib/account'
import { ReadMark } from './Account'
import { Portrait } from './Portrait'

const clearanceTone = {
  open: 'bg-cream text-void',
  partial: 'bg-ember text-void',
  sealed: 'bg-blood text-cream',
} as const

/** A dossier folder: tab, plate, name. The whole card is one link. */
export function CharacterCard({ c, eager = false }: { c: Character; eager?: boolean }) {
  const status = fileStatus(c)
  const universe = getUniverse(c.universe)
  const read = useAccount().hasRead('character', c.id)
  return (
    <a
      href={`#/character/${c.id}`}
      className="group relative block h-full focus-visible:outline-offset-4"
      aria-label={`${c.name}${c.alias && c.alias !== c.name ? `, “${c.alias}”` : ''} — ${universe.title}. File ${status.label.toLowerCase()}.${read ? ' You have read this file.' : ''}`}
    >
      {/* Folder tab */}
      <div className="flex items-end">
        <span className="label cut-tab shrink-0 bg-ash py-1.5 pr-6 pl-3 text-[0.625rem] whitespace-nowrap text-cream transition-colors duration-300 group-hover:bg-ember group-hover:text-void">
          {c.fileNo}
        </span>
        <span className="label ml-auto min-w-0 truncate pb-1.5 pl-2 text-[0.625rem] text-dust">{universe.title}</span>
      </div>

      <div className="relative border border-cream/15 bg-ink transition-colors duration-300 group-hover:border-ember">
        <div className="relative aspect-[4/5] overflow-hidden">
          <Portrait
            art={c.portrait}
            fileNo={c.fileNo}
            small
            eager={eager}
            className="h-full w-full transition-transform duration-[900ms] ease-expo group-hover:scale-[1.07]"
          />
          {/* Red wash that lifts on hover */}
          {c.portrait && (
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-blood opacity-35 mix-blend-multiply transition-opacity duration-500 group-hover:opacity-0"
            />
          )}
          <span
            className={`label absolute top-0 right-0 px-2 py-1 text-[0.5625rem] ${clearanceTone[status.clearance]}`}
          >
            {status.label}
          </span>
          {read && <ReadMark className="absolute top-0 left-0" />}
          {/* Sweep bar */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-ember transition-transform duration-500 ease-expo group-hover:scale-x-100"
          />
        </div>

        <div className="p-3.5 sm:p-4">
          <h3 className="display text-[1.7rem] leading-[0.92] text-cream sm:text-[2rem]">{c.name}</h3>
          <p className="typed mt-1.5 min-h-5 text-sm text-ember">
            {c.alias && c.alias !== c.name ? `“${c.alias}”` : (c.legalName && c.legalName !== c.name ? c.legalName : '')}
            {!c.alias && !(c.legalName && c.legalName !== c.name) && (
              <span className="text-dust">alias — [redacted]</span>
            )}
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 border-t border-cream/15 pt-3">
            <span className="label text-[0.625rem] text-bone">{getClass(c.classId).name}</span>
            <span className="label flex items-center gap-1.5 text-[0.625rem] text-cream transition-colors group-hover:text-ember">
              Open
              <ArrowRight
                aria-hidden="true"
                size={13}
                className="transition-transform duration-300 ease-expo group-hover:translate-x-1"
              />
            </span>
          </div>
        </div>
      </div>
    </a>
  )
}
