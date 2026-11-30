import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { checkAnswer, getLesson } from '../lib/api.js'

function LessonPage() {
  const { id } = useParams()
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [taskIndex, setTaskIndex] = useState(0)
  const [lines, setLines] = useState([])
  const [result, setResult] = useState(null)
  const [finished, setFinished] = useState(false)
  const listRef = useRef(null)
  const previousPositions = useRef(null)

  useEffect(() => {
    let alive = true

    getLesson(id).then((data) => {
      if (!alive) return
      setLesson(data)
      setTaskIndex(0)
      setFinished(false)
      setResult(null)
      setLines(data ? data.tasks[0].lines : [])
      setLoading(false)
    })

    return () => {
      alive = false
    }
  }, [id])

  const isLoading = loading || (lesson !== null && lesson.id !== id)
  const task = lesson?.tasks[taskIndex]

  // Плавно двигаем строки
  useLayoutEffect(() => {
    const previous = previousPositions.current
    if (!previous) return
    previousPositions.current = null

    const nodes = listRef.current?.querySelectorAll('[data-line]')
    nodes?.forEach((node) => {
      const before = previous.get(node.dataset.line)
      if (before === undefined) return

      const delta = before - node.getBoundingClientRect().top
      if (!delta) return

      node.animate(
        [{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }],
        { duration: 260, easing: 'cubic-bezier(0.22, 0.8, 0.24, 1)' },
      )
    })
  }, [lines])

  function move(index, step) {
    const target = index + step
    if (target < 0 || target >= lines.length) return

    const positions = new Map()
    listRef.current?.querySelectorAll('[data-line]').forEach((node) => {
      positions.set(node.dataset.line, node.getBoundingClientRect().top)
    })
    previousPositions.current = positions

    const next = [...lines]
    const temp = next[index]
    next[index] = next[target]
    next[target] = temp
    setLines(next)
    setResult(null)
  }

  async function handleCheck() {
    const answer = await checkAnswer(id, task.id, lines)
    setResult(answer)
  }

  function handleNext() {
    const next = taskIndex + 1

    if (next < lesson.tasks.length) {
      setTaskIndex(next)
      setLines(lesson.tasks[next].lines)
      setResult(null)
    } else {
      setFinished(true)
    }
  }

  function handleRestart() {
    setTaskIndex(0)
    setFinished(false)
    setResult(null)
    setLines(lesson.tasks[0].lines)
  }

  if (isLoading) {
    return (
      <Shell>
        <p className="text-sm text-muted">Загрузка урока…</p>
      </Shell>
    )
  }

  if (!lesson) {
    return (
      <Shell>
        <h1 className="text-2xl">Урок не найден</h1>
        <p className="mt-2 text-sm text-muted">Такого урока пока нет.</p>
        <Link to="/python" className="mt-4 inline-block text-sm text-accent">
          К карте курса
        </Link>
      </Shell>
    )
  }

  if (finished) {
    return (
      <Shell>
        <h1 className="text-3xl">Урок пройден</h1>
        <p className="mt-2 text-sm text-muted">
          Все {lesson.tasks.length} задания выполнены. Очки и жизни подключим следующим шагом.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-pill bg-ink px-5 py-2.5 text-sm font-medium text-white"
          >
            Повторить урок
          </button>
          <Link
            to="/python"
            className="rounded-pill border border-line bg-surface px-5 py-2.5 text-sm font-medium"
          >
            К карте курса
          </Link>
        </div>
      </Shell>
    )
  }

  const progress = (taskIndex / lesson.tasks.length) * 100

  return (
    <Shell>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-muted">{lesson.title}</p>
        <p className="text-sm text-muted">
          Задание {taskIndex + 1} из {lesson.tasks.length}
        </p>
      </div>

      <div className="mt-2 h-1.5 rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <h1 className="mt-6 text-xl sm:text-2xl">{task.prompt}</h1>
      <p className="mt-1 text-sm text-muted">
        Расставь строки в правильном порядке — двигаются стрелками.
      </p>

      <ol ref={listRef} className="mt-4 space-y-2">
        {lines.map((line, index) => (
          <li
            key={line}
            data-line={line}
            className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 transition-colors hover:border-ink/20"
          >
            <span className="w-5 shrink-0 text-xs text-muted">{index + 1}</span>
            <code className="min-w-0 flex-1 font-mono text-sm break-words">{line}</code>
            <div className="flex shrink-0 gap-1">
              <button
                type="button"
                onClick={() => move(index, -1)}
                disabled={index === 0}
                aria-label="Поднять строку выше"
                className="grid size-8 place-items-center rounded-lg border border-line text-sm transition active:scale-90 disabled:opacity-30 disabled:active:scale-100"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => move(index, 1)}
                disabled={index === lines.length - 1}
                aria-label="Опустить строку ниже"
                className="grid size-8 place-items-center rounded-lg border border-line text-sm transition active:scale-90 disabled:opacity-30 disabled:active:scale-100"
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>

      {result ? (
        <div
          className={
            result.correct
              ? 'animate-rise mt-5 rounded-xl border border-success/40 bg-success/5 p-4'
              : 'animate-rise mt-5 rounded-xl border border-accent/40 bg-accent-soft p-4'
          }
        >
          <p className="font-medium">{result.correct ? 'Верно!' : 'Пока неверно'}</p>
          <p className="mt-1 text-sm text-ink-soft">
            {result.correct ? result.explanation : result.hint}
          </p>
          <button
            type="button"
            onClick={result.correct ? handleNext : () => setResult(null)}
            className="mt-3 rounded-pill bg-ink px-5 py-2 text-sm font-medium text-white"
          >
            {result.correct
              ? taskIndex + 1 < lesson.tasks.length
                ? 'Дальше'
                : 'Завершить урок'
              : 'Попробовать снова'}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleCheck}
          className="mt-5 w-full rounded-pill bg-ink px-5 py-3 text-sm font-medium text-white"
        >
          Проверить
        </button>
      )}
    </Shell>
  )
}

function Shell({ children }) {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <Link to="/python" className="text-sm text-muted hover:text-ink">
          ← К карте курса
        </Link>
        <div className="mt-4">{children}</div>
      </main>
    </div>
  )
}

export default LessonPage
