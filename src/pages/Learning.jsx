import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FiArrowRight,
  FiBookOpen,
  FiCheck,
  FiClock,
  FiMail,
  FiSearch,
} from 'react-icons/fi'
import PageHeader from '../components/PageHeader'
import Reveal from '../components/Reveal'
import TechIcon from '../components/TechIcon'
import { docCategories, docs, libraryStats, publishedDocs } from '../data/docs'
import { btn, cn } from '../lib/styles'
import { usePageMeta } from '../lib/usePageMeta'

/** Couleurs douces par domaine, pour distinguer les livres sans crier. */
const categoryStyles = {
  conteneurs: 'bg-sky-500/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300',
  versionnage: 'bg-violet-500/10 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300',
  backend: 'bg-rose-500/10 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300',
  donnees: 'bg-amber-500/12 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
  frontend: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300',
}

function DocIcon({ doc, className }) {
  if (doc.icon) return <TechIcon name={doc.icon} colored className={className} />
  return <FiBookOpen aria-hidden="true" className={className} />
}

function StatusBadge({ status }) {
  if (status === 'published') {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
        <FiCheck aria-hidden="true" className="text-xs" />
        Disponible
      </span>
    )
  }

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
      <FiClock aria-hidden="true" className="text-xs" />
      En écriture
    </span>
  )
}

function DocCard({ doc }) {
  const accent = categoryStyles[doc.category] ?? 'bg-blue-600/10 text-blue-700 dark:text-blue-300'

  return (
    <article className="group flex h-full flex-col rounded-2xl glass p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-900/10">
      <div className="flex items-start justify-between gap-3">
        <span className={cn('grid h-12 w-12 place-items-center rounded-xl text-2xl', accent)}>
          <DocIcon doc={doc} className="text-2xl" />
        </span>
        <StatusBadge status={doc.status} />
      </div>

      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-400">
        {doc.categoryLabel}
      </p>
      <h2 className="mt-1 text-lg font-bold leading-snug text-gray-900 dark:text-white">
        {doc.title}
      </h2>
      <p className="mt-1 text-xs font-semibold text-gray-500 dark:text-gray-400">{doc.subtitle}</p>
      <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
        {doc.summary}
      </p>

      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-gray-200/60 pt-3 text-[11px] font-medium text-gray-500 dark:border-white/10 dark:text-gray-400">
        <div className="inline-flex items-center gap-1.5">
          <dt>Niveau</dt>
          <dd className="font-semibold text-gray-700 dark:text-gray-200">{doc.level}</dd>
        </div>
        <div className="inline-flex items-center gap-1.5">
          <dt>Chapitres</dt>
          <dd className="font-semibold text-gray-700 dark:text-gray-200">
            {doc.status === 'published' ? doc.chaptersCount : doc.plan.length}
          </dd>
        </div>
        {doc.status === 'published' ? (
          <div className="inline-flex items-center gap-1.5">
            <dt>Lecture</dt>
            <dd className="font-semibold text-gray-700 dark:text-gray-200">{doc.minutes} min</dd>
          </div>
        ) : (
          <div className="inline-flex items-center gap-1.5">
            <dt>Avancement</dt>
            <dd className="font-semibold text-gray-700 dark:text-gray-200">{doc.progress} %</dd>
          </div>
        )}
      </dl>

      {doc.status === 'writing' && (
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-gray-200/80 dark:bg-white/10"
          role="img"
          aria-label={`Écriture en cours : ${doc.progress} %`}
        >
          <span
            className="block h-full rounded-full bg-blue-600 dark:bg-blue-400"
            style={{ width: `${doc.progress}%` }}
          />
        </div>
      )}

      <Link
        to={`/apprentissage/${doc.slug}`}
        className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-blue-700 transition group-hover:gap-2.5 dark:text-blue-300"
      >
        {doc.status === 'published' ? 'Lire le livre' : 'Voir le plan'}
        <FiArrowRight aria-hidden="true" />
      </Link>
    </article>
  )
}

export default function Learning() {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  usePageMeta(
    'Mon apprentissage — livres et notes | TCHALLA Obafemi Gérard',
    'Livres et notes d’apprentissage de TCHALLA Obafemi Gérard : Docker, GitHub, Laravel, MySQL et React, expliqués simplement.',
  )

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return docs.filter((doc) => {
      const matchesCategory = filter === 'all' || doc.category === filter
      if (!matchesCategory) return false
      if (!search) return true
      return [doc.title, doc.subtitle, doc.summary, doc.categoryLabel]
        .join(' ')
        .toLowerCase()
        .includes(search)
    })
  }, [filter, query])

  const stats = [
    { value: libraryStats.books, label: 'Livres au programme' },
    { value: libraryStats.published, label: 'Déjà disponibles' },
    { value: libraryStats.chapters, label: 'Chapitres écrits' },
    { value: libraryStats.minutes, label: 'Minutes de lecture' },
  ]

  return (
    <>
      <PageHeader
        kicker="06 / Apprentissage"
        title="Mon apprentissage"
        intro="J’écris ce que j’apprends, chapitre après chapitre : Docker, GitHub, Laravel, MySQL, React. Des livres courts et concrets, pour aider celles et ceux qui démarrent à gagner du temps."
      />

      <section className="mx-auto w-full max-w-7xl px-5 pb-10 sm:px-8">
        <Reveal>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col-reverse rounded-2xl glass px-4 py-4 text-center"
              >
                <dt className="mt-1 block text-[11px] font-medium leading-tight text-gray-600 dark:text-gray-300">
                  {stat.label}
                </dt>
                <dd className="text-2xl font-extrabold text-gray-900 sm:text-3xl dark:text-white">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
        <Reveal className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor="doc-search" className="sr-only">
              Rechercher un livre
            </label>
            <div className="relative w-full sm:max-w-xs">
              <FiSearch
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                id="doc-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher un livre, un thème…"
                className="field w-full py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {filtered.length} livre{filtered.length > 1 ? 's' : ''} affiché
              {filtered.length > 1 ? 's' : ''} sur {docs.length}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {docCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setFilter(category.id)}
                aria-pressed={filter === category.id}
                className={cn(
                  'rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200',
                  filter === category.id
                    ? 'border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'border-gray-200/80 bg-white/60 text-gray-700 hover:border-blue-300 hover:text-blue-700 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:border-blue-400/40 dark:hover:text-blue-300',
                )}
              >
                {category.label}
              </button>
            ))}
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doc, index) => (
            <Reveal key={doc.slug} delay={Math.min(index, 5) * 60}>
              <DocCard doc={doc} />
            </Reveal>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="mt-10 rounded-2xl glass p-8 text-center text-sm text-gray-600 dark:text-gray-300">
            Aucun livre ne correspond à cette recherche pour le moment.
          </p>
        )}
      </section>

      <section className="mx-auto w-full max-w-5xl px-5 pb-16 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl glass p-6 text-center sm:p-9">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-blue-400/20 blur-2xl dark:bg-blue-400/10"
            />
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-600 dark:text-blue-400">
              Écrits gratuitement
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white">
              Un sujet vous bloque ? Dites-le moi.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              Ces livres évoluent avec les questions qu’on me pose. Proposez un thème, signalez une
              coquille ou demandez un chapitre : il a des chances de devenir le prochain.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link to="/contact" className={btn('primary', 'md')}>
                <FiMail aria-hidden="true" />
                Proposer un sujet
              </Link>
              <Link to={`/apprentissage/${publishedDocs[0].slug}`} className={btn('outline', 'md')}>
                <FiBookOpen aria-hidden="true" />
                Commencer par Docker
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
