import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import LessonResultPage from './LessonResultPage.jsx'
import { checkAnswer, checkCodeAnswer, getLesson, getTaskExplanation } from '../lib/api.js'
import { preloadPython, runPython } from '../lib/pyodide.js'
import { clearRun, getProgress, loadRun, saveProgress, saveRun } from '../lib/progress.js'

const START_LIVES = 5
const START_TASK_POINTS = 10
const MIN_TASK_POINTS = 3
const NO_MISTAKE_BONUS = 20

function LessonPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [taskIndex, setTaskIndex] = useState(0)
  const [lines, setLines] = useState([])
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [finished, setFinished] = useState(false)
  // Игровой цикл: жизни и очки копит клиент, сервер только отдаёт дельты
  const [lives, setLives] = useState(START_LIVES)
  const [earned, setEarned] = useState(0)
  const [taskPoints, setTaskPoints] = useState(START_TASK_POINTS)
  const [mistakes, setMistakes] = useState(0)
  // Ошибки на текущем задании: подсказка — с 3-й, пропуск — с 4-й
  const [taskMistakes, setTaskMistakes] = useState(0)
  // Pyodide: idle — грузится, ready — можно запускать, failed — не доехал
  const [runtimeStatus, setRuntimeStatus] = useState('idle')
  const [runResult, setRunResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [checking, setChecking] = useState(false)
  const listRef = useRef(null)
  const previousPositions = useRef(null)

  const startLesson = useCallback(
    (data) => {
      clearRun(id)
      setLesson(data)
      setTaskIndex(0)
      setLines(data.tasks[0].lines ?? [])
      setCode(data.tasks[0].starter ?? '')
      setResult(null)
      setRunResult(null)
      setFinished(false)
      setLives(START_LIVES)
      setEarned(0)
      setTaskPoints(START_TASK_POINTS)
      setMistakes(0)
      setTaskMistakes(0)
    },
    [id],
  )

  useEffect(() => {
    let alive = true

    getLesson(id).then((data) => {
      if (!alive) return

      if (!data) {
        setLesson(null)
        setLoading(false)
        return
      }

      // Незаконченная попытка важнее нового старта: F5 не обнуляет урок
      const saved = loadRun(id)
      const canRestore =
        saved &&
        Number.isInteger(saved.taskIndex) &&
        saved.taskIndex >= 0 &&
        saved.taskIndex < data.tasks.length

      if (canRestore) {
        setLesson(data)
        setTaskIndex(saved.taskIndex)
        setLines(saved.lines ?? [])
        setCode(saved.code ?? '')
        setLives(saved.lives)
        setEarned(saved.earned)
        setTaskPoints(saved.taskPoints)
        setMistakes(saved.mistakes)
        setTaskMistakes(saved.taskMistakes ?? 0)
        setResult(saved.result ?? null)
        setFinished(Boolean(saved.finished))
      } else {
        startLesson(data)
      }

      setLoading(false)
    })
      // Бэкенд недоступен — показываем «Урок не найден», а не вечную загрузку
      .catch(() => {
        if (!alive) return
        setLesson(null)
        setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [id, startLesson])

  // Сохраняем попытку на каждом шаге, чтобы обновление страницы не сбрасывало игру
  useEffect(() => {
    if (!lesson || lesson.id !== id) return

    saveRun(id, {
      lessonId: id,
      taskIndex,
      lines,
      code,
      lives,
      earned,
      taskPoints,
      mistakes,
      taskMistakes,
      result,
      finished,
    })
  }, [
    lesson,
    id,
    taskIndex,
    lines,
    code,
    lives,
    earned,
    taskPoints,
    mistakes,
    taskMistakes,
    result,
    finished,
  ])

  const isLoading = loading || (lesson !== null && lesson.id !== id)
  const task = lesson?.tasks[taskIndex]
  const isCodeTask = task?.kind === 'code'
  // Python нужен сразу на задании с кодом, на остальных — к последнему заданию
  const isLastTask = lesson ? taskIndex === lesson.tasks.length - 1 : false
  const needsPython = isCodeTask || isLastTask

  // Греем Pyodide заранее, пока игрок собирает строки
  useEffect(() => {
    if (!needsPython) return
    let alive = true

    preloadPython()
      .then(() => {
        if (alive) setRuntimeStatus('ready')
      })
      .catch(() => {
        if (alive) setRuntimeStatus('failed')
      })

    return () => {
      alive = false
    }
  }, [needsPython])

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

  function startOver() {
    startLesson(lesson)
  }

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
    setRunResult(null)
  }

  // Начисляем очки и жизни по правилам из docs/api.md
  function applyResult(answer) {
    setResult(answer)

    if (answer.correct) {
      setEarned(earned + taskPoints)
      setTaskPoints(START_TASK_POINTS)
      return
    }

    setMistakes(mistakes + 1)
    setTaskMistakes(taskMistakes + 1)
    // Ошибка стоит 3 очка, но за задание остаётся минимум 3
    setTaskPoints(Math.max(MIN_TASK_POINTS, taskPoints + (answer.pointsDelta ?? -3)))
    // Жизни мягкие: в минус не уходят, но и попытку не обнуляют
    setLives((current) => Math.max(0, current + (answer.livesDelta ?? -1)))
  }

  async function handleCheck() {
    // Защита от двойного клика: иначе можно потерять две жизни за одну ошибку
    if (checking) return
    setChecking(true)

    try {
      if (isCodeTask) {
        const run = await runPython(code)
        setRunResult(run)

        // Упавшая программа не может быть верной; это не подсказка, показываем сразу
        if (run.error) {
          applyResult({
            correct: false,
            feedback: 'Программа упала с ошибкой — посмотри вывод ниже.',
          })
          return
        }

        applyResult(await checkCodeAnswer(id, task.id, run.output))
        return
      }

      applyResult(await checkAnswer(id, task.id, lines))
    } catch {
      // Сетевой сбой не штрафуем: жизнь и очки не трогаем
      setResult({ correct: false, feedback: 'Не удалось проверить ответ. Попробуй ещё раз.' })
    } finally {
      setChecking(false)
    }
  }

  async function handleRun() {
    setRunning(true)
    setRunResult(null)

    const answer = await runPython(isCodeTask ? code : lines.join('\n'))
    setRunResult(answer)
    setRunning(false)
  }

  function handleNext() {
    const next = taskIndex + 1

    if (next < lesson.tasks.length) {
      const upcoming = lesson.tasks[next]
      setTaskIndex(next)
      setLines(upcoming.lines ?? [])
      setCode(upcoming.starter ?? '')
      setResult(null)
      setRunResult(null)
      setTaskMistakes(0)
      return
    }

    // Урок без единой ошибки получает бонус
    const bonus = mistakes === 0 ? NO_MISTAKE_BONUS : 0
    const finalScore = earned + bonus

    setEarned(finalScore)
    setFinished(true)
    saveProgress(id, finalScore, mistakes)
  }

  // Пропуск: очков за задание не даём, но показываем разбор
  function handleSkip() {
    setTaskPoints(START_TASK_POINTS)
    setResult({
      correct: false,
      skipped: true,
      explanation: getTaskExplanation(id, task.id),
    })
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
    const best = getProgress(id)?.best ?? earned

    return (
      <Shell>
        <LessonResultPage
          title={lesson.title}
          points={earned}
          mistakes={mistakes}
          total={lesson.tasks.length}
          lives={lives}
          startLives={START_LIVES}
          best={best}
          bonus={mistakes === 0 ? NO_MISTAKE_BONUS : 0}
          onRetry={startOver}
          onNext={() => {
            clearRun(id)
            navigate('/python')
          }}
        />
      </Shell>
    )
  }

  const progress = (taskIndex / lesson.tasks.length) * 100
  // Минус за ошибку виден сразу, а верный ответ возвращает +10
  const score = earned + (taskPoints === START_TASK_POINTS ? 0 : taskPoints - START_TASK_POINTS)
  // Подсказка — с 3-й ошибки на задании, пропуск — с 4-й
  const hintVisible = taskMistakes >= 3
  const canSkip = taskMistakes >= 4

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{lesson.title}</p>
          <p className="mt-0.5 text-sm text-muted">
            Задание {taskIndex + 1} из {lesson.tasks.length}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1" aria-label={`Жизни: ${lives} из ${START_LIVES}`}>
            {Array.from({ length: START_LIVES }, (_, index) => (
              <Heart key={index} filled={index < lives} />
            ))}
          </div>
          <p className="text-sm font-medium tabular-nums">
            {score} {plural(Math.abs(score), 'очко', 'очка', 'очков')}
          </p>
        </div>
      </div>

      <div className="mt-2 h-1.5 rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      <h1 className="mt-6 text-xl sm:text-2xl">{task.prompt}</h1>
      <p className="mt-1 text-sm text-muted">
        {isCodeTask
          ? 'Напиши программу сам — запускай сколько нужно, пока не получится.'
          : 'Расставь строки в правильном порядке — двигаются стрелками.'}
      </p>

      {isCodeTask ? (
        <div className="mt-4">
          <textarea
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              setResult(null)
            }}
            spellCheck={false}
            rows={6}
            aria-label="Код программы"
            className="w-full resize-y rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm outline-none focus:border-ink/30"
          />

          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {runtimeStatus === 'ready'
                ? 'Python готов'
                : runtimeStatus === 'failed'
                  ? 'Python не загрузился, проверь интернет'
                  : 'Python загружается…'}
            </p>
            <button
              type="button"
              onClick={handleRun}
              disabled={running || runtimeStatus !== 'ready'}
              className="shrink-0 rounded-pill border border-line px-4 py-2 text-sm font-medium transition active:scale-95 disabled:opacity-40 disabled:active:scale-100"
            >
              {running ? 'Запуск…' : 'Запустить'}
            </button>
          </div>

          {runResult && (
            <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-ink px-3 py-2 font-mono text-xs whitespace-pre-wrap text-white">
              {runResult.error ?? (runResult.output || '(пусто)')}
            </pre>
          )}
        </div>
      ) : (
        <>
          <ol ref={listRef} className="mt-4 space-y-2">
            {lines.map((line, index) => (
              <li
                key={line}
                data-line={line}
                className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 transition-colors hover:border-ink/20"
              >
                <span className="w-5 shrink-0 text-xs text-muted">{index + 1}</span>
                <code className="min-w-0 flex-1 whitespace-pre-wrap font-mono text-sm break-words">{line}</code>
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

          {isLastTask && (
            <div className="mt-4 rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">Запусти свой код</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {runtimeStatus === 'ready'
                      ? 'Python готов — можно запускать'
                      : runtimeStatus === 'failed'
                        ? 'Python не загрузился, проверь интернет'
                        : 'Python загружается…'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={running || runtimeStatus !== 'ready'}
                  className="shrink-0 rounded-pill border border-line px-4 py-2 text-sm font-medium transition active:scale-95 disabled:opacity-40 disabled:active:scale-100"
                >
                  {running ? 'Запуск…' : 'Запустить'}
                </button>
              </div>

              {runResult && (
                <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-ink px-3 py-2 font-mono text-xs whitespace-pre-wrap text-white">
                  {runResult.error ?? (runResult.output || '(пусто)')}
                </pre>
              )}
            </div>
          )}
        </>
      )}

      {result ? (
        <div
          className={
            result.correct
              ? 'animate-rise mt-5 rounded-xl border border-success/40 bg-success/5 p-4'
              : 'animate-rise mt-5 rounded-xl border border-accent/40 bg-accent-soft p-4'
          }
        >
          <p className="font-medium">
            {result.correct ? 'Верно!' : result.skipped ? 'Задание пропущено' : 'Пока неверно'}
          </p>

          {(result.correct || result.skipped) && (
            <p className="mt-1 text-sm text-ink-soft">
              {result.explanation ?? 'Разбор этого задания появится позже.'}
            </p>
          )}

          {!result.correct && !result.skipped && (
            <>
              <p className="mt-1 text-sm text-ink-soft">
                {result.feedback ?? (hintVisible ? result.hint : 'Попробуй ещё раз.')}
              </p>
              {!hintVisible && (
                <p className="mt-1 text-sm text-muted">Подсказка появится после 3-й ошибки.</p>
              )}
              {lives === 0 && (
                <p className="mt-1 text-sm text-ink-soft">
                  Жизни закончились — можно продолжать, но бонус за урок уже не получить.
                </p>
              )}
            </>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {result.correct || result.skipped ? (
              <button
                type="button"
                onClick={handleNext}
                className="rounded-pill bg-ink px-5 py-2 text-sm font-medium text-white"
              >
                {isLastTask ? 'Завершить урок' : 'Дальше'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setResult(null)}
                  className="rounded-pill bg-ink px-5 py-2 text-sm font-medium text-white"
                >
                  Попробовать снова
                </button>
                {canSkip && (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="rounded-pill border border-line bg-surface px-5 py-2 text-sm font-medium"
                  >
                    Пропустить задание
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleCheck}
          disabled={checking || running || (isCodeTask && runtimeStatus !== 'ready')}
          className="mt-5 w-full rounded-pill bg-ink px-5 py-3 text-sm font-medium text-white transition disabled:opacity-40"
        >
          {checking ? 'Проверяем…' : 'Проверить'}
        </button>
      )}
    </Shell>
  )
}

function Heart({ filled }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={filled ? 'size-5 text-accent' : 'size-5 text-line'}
    >
      <path
        fill="currentColor"
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
    </svg>
  )
}

function plural(count, one, few, many) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function Shell({ children }) {
  return (
    <div className="min-h-svh animate-rise bg-paper text-ink">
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
