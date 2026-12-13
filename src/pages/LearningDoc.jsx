import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiArrowRight,
  FiBookOpen,
  FiCheck,
  FiClock,
  FiMail,
  FiPenTool,
} from 'react-icons/fi'
import Reveal from '../components/Reveal'
import TechIcon from '../components/TechIcon'
import { docs, getDoc } from '../data/docs'
import { btn, cn } from '../lib/styles'
import { usePageMeta } from '../lib/usePageMeta'

const categoryStyles = {
  conteneurs: 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300',
  versionnage: 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300',
  backend: 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300',
  donnees: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
  frontend: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300',
}

/** Rendu d'un bloc de contenu (texte, liste, code, note). */
function Block({ block }) {
  switch (block.type) {
    case 'subtitle':
      return <h3 className="doc-subtitle">{block.text}</h3>
    case 'list':
      return (
        <ul>
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )
    case 'code':
      return (
        <div className="doc-code-wrap">
          <span className="doc-code-lang" aria-hidden="true">
            {block.lang}
          </span>
          <pre className="doc-code" tabIndex={0} aria-label={`Bloc de code ${block.lang}`}>
            <code>{block.code}</code>
          </pre>
        </div>
      )
    case 'note':
      return <p className="doc-note">{block.text}</p>
    default:
      return <p>{block.text}</p>
  }
}

function scrollToId(id) {
  const target = document.getElementById(id)
  if (!target) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const top = target.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' })
}

export default function LearningDoc() {
  const { slug } = useParams()
  const doc = getDoc(slug)
  const [progress, setProgress] = useState(0)

  usePageMeta(
    doc ? `${doc.title} — Mon apprentissage | TCHALLA Obafemi Gérard` : 'Livre introuvable',
    doc?.summary,
  )

  useEffect(() => {
    if (!doc) return undefined

    const onScroll = () => {
      const content = document.getElementById('doc-content')
      if (!content) return
      const rect = content.getBoundingClientRect()
      const total = content.offsetHeight - window.innerHeight + 180
      if (total <= 0) {
        setProgress(100)
        return
      }
      const passed = -rect.top + 180
      setProgress(Math.min(100, Math.max(0, (passed / total) * 100)))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [doc])

  if (!doc) {
    return (
      <section className="mx-auto flex min-h-[70svh] w-full max-w-3xl flex-col items-center justify-center px-5 pb-20 pt-32 text-center sm:px-8">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-600/10 text-2xl text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
          <FiBookOpen aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">
          Livre introuvable
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Ce livre n’existe pas encore
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          Le lien est peut-être ancien, ou le livre n’a pas encore été publié. Tous les livres en
          cours sont listés dans la bibliothèque.
        </p>
        <Link to="/apprentissage" className={cn(btn('primary', 'md'), 'mt-6')}>
          <FiArrowLeft aria-hidden="true" />
          Voir tous les livres
        </Link>
      </section>
    )
  }

  const others = docs.filter((item) => item.slug !== doc.slug).slice(0, 2)
  const accent = categoryStyles[doc.category] ?? 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
  const toc =
    doc.status === 'published'
      ? doc.chapters.map((chapter) => ({ id: chapter.id, title: chapter.title }))
      : doc.plan.map((title, index) => ({ id: `plan-${index}`, title }))

  return (
    <>
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5">
        <span
          className="block h-full bg-blue-600 transition-[width] duration-150 ease-out dark:bg-blue-400"
          style={{ width: `${progress}%` }}
        />
      </div>

      <header className="relative overflow-hidden pb-8 pt-28 sm:pb-10 sm:pt-32">
        <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
          <Link
            to="/apprentissage"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 transition hover:-translate-x-0.5 hover:text-blue-700 dark:text-gray-300 dark:hover:text-blue-300"
          >
            <FiArrowLeft aria-hidden="true" />
            Mon apprentissage
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em]',
                accent,
              )}
            >
              <TechIcon name={doc.icon} colored className="text-xs" />
              {doc.categoryLabel}
            </span>
            {doc.status === 'published' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
                <FiCheck aria-hidden="true" className="text-xs" />
                Disponible
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
                <FiPenTool aria-hidden="true" className="text-xs" />
                En écriture · {doc.progress} %
              </span>
            )}
            <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
              {doc.status === 'published'
                ? `${doc.chaptersCount} chapitres · ${doc.minutes} min de lecture`
                : `${doc.plan.length} chapitres prévus`}
              {' · '}
              Mis à jour {doc.updated}
            </span>
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
            {doc.title}
          </h1>
          <p className="mt-2 text-base font-semibold text-blue-700 dark:text-blue-300">
            {doc.subtitle}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-600 sm:text-base dark:text-gray-300">
            {doc.summary}
          </p>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_15rem]">
          <div id="doc-content" className="min-w-0">
            {doc.status === 'published' ? (
              <article className="rounded-3xl glass p-6 sm:p-9">
                {doc.chapters.map((chapter, index) => (
                  <section
                    key={chapter.id}
                    id={chapter.id}
                    className={cn(
                      'scroll-mt-28',
                      index > 0 && 'mt-10 border-t border-gray-200/70 pt-10 dark:border-white/10',
                    )}
                  >
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700/80 dark:text-blue-300/80">
                      <span>Chapitre {index + 1}</span>
                      <span aria-hidden="true" className="h-px w-4 bg-current opacity-40" />
                      <span className="font-semibold normal-case tracking-normal text-gray-500 dark:text-gray-400">
                        {chapter.minutes} min
                      </span>
                    </div>
                    <h2 className="mt-2 text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
                      {chapter.title}
                    </h2>
                    <div className="doc-body mt-4">
                      {chapter.blocks.map((block, blockIndex) => (
                        <Block key={`${chapter.id}-${blockIndex}`} block={block} />
                      ))}
                    </div>
                  </section>
                ))}
              </article>
            ) : (
              <article className="rounded-3xl glass p-6 sm:p-9">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="max-w-md">
                    <h2 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl dark:text-white">
                      Ce livre est en cours d’écriture
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                      Voici le plan prévu. Les chapitres sont publiés au fur et à mesure, après
                      avoir été testés sur de vrais projets. Rien n’est publié pour remplir la page.
                    </p>
                  </div>
                  <div className="w-full shrink-0 sm:w-44">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600 dark:text-gray-300">
                      <span>Avancement</span>
                      <span>{doc.progress} %</span>
                    </div>
                    <div
                      className="mt-2 h-2 overflow-hidden rounded-full bg-gray-200/80 dark:bg-white/10"
                      role="img"
                      aria-label={`Écriture en cours : ${doc.progress} %`}
                    >
                      <span
                        className="block h-full rounded-full bg-blue-600 dark:bg-blue-400"
                        style={{ width: `${doc.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                <ol className="mt-6 space-y-3">
                  {doc.plan.map((title, index) => (
                    <li
                      key={title}
                      id={`plan-${index}`}
                      className="scroll-mt-28 rounded-xl border border-gray-200/70 p-4 dark:border-white/10"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500">
                        Chapitre {index + 1}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                        {title}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                        <FiClock aria-hidden="true" />
                        À venir
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/contact" className={btn('primary', 'sm')}>
                    <FiMail aria-hidden="true" />
                    Suggérer un chapitre
                  </Link>
                  <Link to="/apprentissage" className={btn('outline', 'sm')}>
                    <FiArrowLeft aria-hidden="true" />
                    Tous les livres
                  </Link>
                </div>
              </article>
            )}

            {doc.status === 'published' && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <Link to="/apprentissage" className={btn('outline', 'sm')}>
                  <FiArrowLeft aria-hidden="true" />
                  Tous les livres
                </Link>
                <Link to="/contact" className={btn('ghost', 'sm')}>
                  <FiMail aria-hidden="true" />
                  Une question sur ce livre
                </Link>
              </div>
            )}
          </div>

          <aside className="hidden lg:block">
            <nav aria-label="Sommaire du livre" className="lg:sticky lg:top-28">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gray-500 dark:text-gray-400">
                Sommaire
              </p>
              <ol className="mt-3 space-y-1 border-l border-gray-200/80 pl-2 dark:border-white/10">
                {toc.map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => scrollToId(item.id)}
                      className="flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-gray-600 transition hover:bg-blue-600/5 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-blue-300"
                    >
                      <span className="mt-0.5 text-[10px] font-bold text-blue-600/70 dark:text-blue-400/70">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span>{item.title}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className="mt-5 rounded-xl border border-gray-200/70 p-3 dark:border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-gray-500 dark:text-gray-400">
                  {doc.status === 'published' ? 'Temps de lecture' : 'Avancement'}
                </p>
                <p className="mt-1 text-sm font-bold text-gray-900 dark:text-white">
                  {doc.status === 'published' ? `${doc.minutes} min` : `${doc.progress} % écrit`}
                </p>
                <div
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-gray-200/80 dark:bg-white/10"
                  aria-hidden="true"
                >
                  <span
                    className="block h-full rounded-full bg-blue-600 dark:bg-blue-400"
                    style={{ width: doc.status === 'published' ? '100%' : `${doc.progress}%` }}
                  />
                </div>
              </div>
            </nav>
          </aside>
        </div>

        <Reveal className="mt-12">
          <h2 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white">
            Continuer la lecture
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {others.map((item) => (
              <Link
                key={item.slug}
                to={`/apprentissage/${item.slug}`}
                className="group flex items-start gap-3 rounded-2xl glass p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span
                  className={cn(
                    'grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl',
                    categoryStyles[item.category] ?? 'bg-blue-600/10 text-blue-700',
                  )}
                >
                  <TechIcon name={item.icon} colored className="text-xl" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
                    {item.status === 'published'
                      ? `${item.chaptersCount} chapitres · ${item.minutes} min`
                      : 'En écriture'}
                  </span>
                </span>
                <FiArrowRight
                  aria-hidden="true"
                  className="ml-auto mt-2 shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-blue-700 dark:group-hover:text-blue-300"
                />
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  )
}
