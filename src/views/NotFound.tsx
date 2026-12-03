import { ArrowRight } from 'lucide-react'
import { Shell, Stamp } from '../components/Bits'
import { MaskLines, Reveal } from '../components/Reveal'
import { usePageMeta } from '../hooks/usePageMeta'

/** Shown for any hash the archive doesn't recognise. */
export function NotFound({ path, kind = 'page' }: { path: string; kind?: 'page' | 'character' | 'universe' | 'story' }) {
  usePageMeta('File not found')
  const what = kind === 'page' ? 'shelf mark' : `${kind} file`
  return (
    <section className="relative flex min-h-[clamp(38rem,100dvh,58rem)] items-center overflow-hidden pt-14 sm:pt-16" aria-labelledby="nf-title">
      <div aria-hidden="true" className="hatch absolute inset-0" />
      <div aria-hidden="true" className="blob-a absolute top-[12%] right-[-10rem] h-[34rem] w-[34rem] animate-drift bg-blood" />
      <div aria-hidden="true" className="absolute right-[18%] bottom-[14%] hidden h-44 w-44 rounded-full border border-ember md:block" />
      <p aria-hidden="true" className="display outline-type pointer-events-none absolute right-2 -bottom-6 text-[40vw] leading-none opacity-70 select-none lg:right-10 lg:text-[24rem]">
        404
      </p>

      <Shell className="relative py-12">
        <Reveal immediate delay={0.3} from="left" className="flex items-center gap-4">
          <span className="label bg-ember px-2 py-1 text-void">Error 404</span>
          <span className="label text-bone">No such {what}</span>
        </Reveal>
        <h1 id="nf-title" className="display mt-4 text-[clamp(4rem,15vw,13rem)] text-cream">
          <MaskLines delay={0.35} lines={['File', 'not found']} />
        </h1>
        <Reveal immediate delay={0.75} className="mt-5 max-w-xl">
          <p className="text-lg leading-snug text-cream sm:text-xl">
            Nothing is shelved at <span className="typed bg-void px-1.5 py-0.5 break-all text-ember">#{path}</span>. It may have been
            mis-typed, or the file was never written. The archive doesn’t make files up.
          </p>
        </Reveal>
        <Reveal immediate delay={0.9} className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#/characters" className="btn btn-solid">
            Search the files <ArrowRight aria-hidden="true" size={16} className="nudge" />
          </a>
          <a href="#/" className="btn btn-line bg-void/60">
            Back to the index
          </a>
          <span className="ml-2 hidden sm:block">
            <Stamp delay={1.3} rotate={-7} className="bg-void/80 text-lg text-ember">
              Missing
            </Stamp>
          </span>
        </Reveal>
      </Shell>
    </section>
  )
}
