import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { getCourse } from '../lib/api.js'
import { getProgress } from '../lib/progress.js'

const rowBase =
  'flex items-center gap-3 rounded-2xl border p-4 transition sm:gap-4 sm:p-5'

function ArrowRight({ className = 'size-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

function CoursePage() {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCourse()
      .then((data) => setLessons(data.lessons ?? []))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-svh bg-paper text-ink">
        <AppHeader />
        <p className="p-10 text-center text-sm text-muted">Загрузка…</p>
      </div>
    )
  }

  // «скоро» — урок ещё не написан, карточка не ведёт в пустоту
  const ready = lessons.filter((lesson) => lesson.available !== false)
  const totalTasks = ready.reduce((sum, lesson) => sum + (lesson.taskCount ?? 0), 0)
  const completedCount = ready.filter((lesson) => getProgress(lesson.id)).length
  const nextLesson = ready.find((lesson) => !getProgress(lesson.id))
  const progressPercent = ready.length
    ? Math.round((completedCount / ready.length) * 100)
    : 0

  return (
    <div className="min-h-svh animate-rise bg-paper text-ink">
      <AppHeader />

      {/* тёмный блок: курс и прогресс */}
      <section className="bg-ink px-4 py-12 text-white">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/courses"
            className="mb-6 inline-flex items-center gap-1.5 rounded text-sm font-medium text-white/60 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-4"
            >
              <path d="M19 12H5" />
              <path d="m11 18-6-6 6-6" />
            </svg>
            Все курсы
          </Link>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Python с нуля
          </h1>
          <p className="mt-2 text-white/60">
            Готово уроков: {ready.length} из {lessons.length} · {totalTasks} заданий
          </p>

          <div className="mt-8 max-w-2xl rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
            <div className="mb-3 flex items-center justify-between text-sm font-medium text-white/80">
              <span>
                Пройдено {completedCount} из {ready.length}
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div className="mb-5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {nextLesson ? (
              <Link
                to={`/lesson/${nextLesson.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-2.5 font-semibold text-ink transition hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98]"
              >
                {completedCount ? 'Продолжить' : 'Начать'} <ArrowRight className="size-4" />
              </Link>
            ) : (
              <p className="text-sm text-white/60">
                {ready.length ? 'Все доступные уроки пройдены' : 'Уроки скоро появятся'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* маршрут: строки ведут в урок, недоступные — «скоро» */}
      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="mb-6 text-2xl font-bold">Твой маршрут</h2>

        <ol className="flex flex-col gap-3">
          {lessons.map((lesson, index) => {
            const soon = lesson.available === false
            const progress = soon ? null : getProgress(lesson.id)
            const isNext = lesson.id === nextLesson?.id

            let status = 'Доступен'
            let rowStyle = 'border-line bg-white hover:-translate-y-0.5 hover:shadow-md'
            let badgeStyle = 'bg-paper text-muted'
            let iconStyle = 'bg-paper text-muted'

            if (soon) {
              status = 'Скоро'
              rowStyle = 'border-line bg-paper opacity-70'
              badgeStyle = 'bg-line text-muted'
              iconStyle = 'bg-line text-muted'
            } else if (progress) {
              status = 'Пройден'
              rowStyle = 'border-success/30 bg-white'
              badgeStyle = 'bg-success/10 text-success-ink'
              iconStyle = 'bg-success/10 text-success-ink'
            } else if (isNext) {
              status = 'Следующий'
              rowStyle = 'border-ink bg-white shadow-md ring-1 ring-ink'
              badgeStyle = 'bg-accent/15 text-ink'
              iconStyle = 'bg-accent/15 text-ink'
            }

            const body = (
              <>
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-lg font-mono text-lg font-bold ${iconStyle}`}
                >
                  {lesson.order ?? index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                      Урок {lesson.order ?? index + 1}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeStyle}`}>
                      {status}
                    </span>
                  </div>
                  <h3 className={`truncate text-lg font-bold ${soon ? 'text-muted' : ''}`}>
                    {lesson.title}
                  </h3>
                  <p className="truncate text-sm text-muted">
                    {lesson.description}
                    {!soon && lesson.taskCount ? ` · ${lesson.taskCount} заданий` : ''}
                  </p>
                </div>

                {!soon && <ArrowRight className="size-5 shrink-0 text-muted" />}
              </>
            )

            return (
              <li key={lesson.id}>
                {soon ? (
                  <div className={`${rowBase} ${rowStyle}`} aria-disabled="true">
                    {body}
                  </div>
                ) : (
                  <Link
                    to={`/lesson/${lesson.id}`}
                    className={`${rowBase} ${rowStyle} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
                  >
                    {body}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </section>
    </div>
  )
}

export default CoursePage
