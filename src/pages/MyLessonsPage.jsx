import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { getCourse } from '../lib/api.js'
import { getProgress, getRuns } from '../lib/progress.js'

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
}

function actionLabel(lesson, isCompleted) {
  if (lesson.run) return lesson.run.finished ? 'Итоги' : 'Продолжить'
  return isCompleted ? 'Пройти заново' : 'Вернуться'
}

export default function MyLessonsPage() {
  const [lessonsData, setLessonsData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCourse()
      .then((data) => {
        const runsMap = {}
        for (const run of getRuns()) runsMap[run.id] = run

        const lessons = (data.lessons || [])
          .map((lesson) => {
            const progress = getProgress(lesson.id)
            const run = runsMap[lesson.id]

            const isStarted =
              Boolean(run) &&
              (run.taskIndex > 0 || (run.solvedIds ?? []).length > 0 || (run.mistakes ?? 0) > 0)

            if (!progress && !isStarted) return null

            return { ...lesson, progress, run: isStarted ? run : null }
          })
          .filter(Boolean)

        setLessonsData(lessons)
      })
      .catch(() => setLessonsData([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      {/* ТЁМНЫЙ БЛОК (ВЕРХНИЙ) */}
      <section className="bg-ink px-4 py-12 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Мои уроки</h1>
          <p className="mt-2 max-w-xl text-white/60">Пройденные и начатые уроки</p>
        </div>
      </section>

      {/* СВЕТЛЫЙ БЛОК (СПИСОК) */}
      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        {loading ? (
          <p className="py-16 text-center text-muted">Загрузка...</p>
        ) : lessonsData.length === 0 ? (
          /* Пустое состояние */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface py-20">
            <p className="mb-6 text-xl font-medium text-muted">Пока нет уроков</p>
            <Link
              to="/courses"
              className="rounded-lg bg-ink px-6 py-2.5 font-medium text-white transition hover:bg-ink-soft"
            >
              К курсам
            </Link>
          </div>
        ) : (
          /* Список пройденных */
          <div className="grid gap-4 sm:grid-cols-2">
            {lessonsData.map((lesson) => {
              const isCompleted = Boolean(lesson.progress)
              const completedAt = isCompleted ? formatDate(lesson.progress.completedAt) : null

              return (
                <div
                  key={lesson.id}
                  className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                        Урок {lesson.order}
                      </span>
                      <h2 className="mt-1 text-lg font-bold text-ink">{lesson.title}</h2>
                    </div>
                    <span
                      className={`shrink-0 rounded-pill px-2.5 py-1 text-xs font-medium ${
                        isCompleted ? 'bg-success/10 text-success-ink' : 'bg-accent-soft text-ink'
                      }`}
                    >
                      {isCompleted ? 'Пройден' : 'В процессе'}
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
                    <div className="text-sm text-muted">
                      {isCompleted ? (
                        <>
                          <p>
                            Лучший счёт: <span className="font-semibold text-ink">{lesson.progress.best}</span>
                          </p>
                          {completedAt && <p className="mt-1 text-xs">{completedAt}</p>}
                        </>
                      ) : (
                        <p>
                          Задание <span className="font-semibold text-ink">{lesson.run.taskIndex + 1}</span> из{' '}
                          {lesson.taskCount}
                        </p>
                      )}
                    </div>

                    <Link
                      to={`/lesson/${lesson.id}`}
                      className="shrink-0 rounded-lg border border-line bg-paper px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/5"
                    >
                      {actionLabel(lesson, isCompleted)}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
