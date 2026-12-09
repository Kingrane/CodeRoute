import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import LessonResultPage from './LessonResultPage.jsx'
import { checkAnswer, checkCodeAnswer, getLesson, getTaskExplanation } from '../lib/api.js'
import { checkPythonCode, preloadPython, runPython } from '../lib/pyodide.js'
import { clearRun, getProgress, loadRun, saveProgress, saveRun } from '../lib/progress.js'
import lessonTheory from '../lib/lessonTheory.js'

const START_LIVES = 5
const START_TASK_POINTS = 10
const MIN_TASK_POINTS = 3
const NO_MISTAKE_BONUS = 20

function LessonPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lessonView, setLessonView] = useState('intro')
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
  // Все задания открыты: черновики по каждому, чтобы листать туда-сюда
  const [drafts, setDrafts] = useState({})
  const [solvedIds, setSolvedIds] = useState([])
  // Pyodide: idle — грузится, ready — можно запускать, failed — не доехал
  const [runtimeStatus, setRuntimeStatus] = useState('idle')
  const [runResult, setRunResult] = useState(null)
  const [running, setRunning] = useState(false)
  const [checking, setChecking] = useState(false)
  const listRef = useRef(null)
  const previousPositions = useRef(null)
  const resultRef = useRef(null)
  const pendingResultFocus = useRef(false)

  useEffect(() => {
    if (!pendingResultFocus.current || !result) return
    pendingResultFocus.current = false
    resultRef.current?.focus({ preventScroll: true })
  }, [result])

  const startLesson = useCallback(
    (data) => {
      clearRun(id)
      setLessonView('intro')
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
      setDrafts({})
      setSolvedIds([])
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
        setLessonView('intro')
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
        setDrafts(saved.drafts ?? {})
        setSolvedIds(saved.solvedIds ?? [])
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
      drafts,
      solvedIds,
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
    drafts,
    solvedIds,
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

  function openTheory() {
    setLessonView('review')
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

  // Переход на любое задание: текущий черновик сохраняем, целевой восстанавливаем
  function goTo(index) {
    if (!lesson || index === taskIndex) return
    if (index < 0 || index >= lesson.tasks.length) return

    const current = lesson.tasks[taskIndex]
    const saved = {
      ...drafts,
      [current.id]: { lines, code, result, taskMistakes, taskPoints },
    }
    const next = lesson.tasks[index]
    const draft = saved[next.id]

    setDrafts(saved)
    setTaskIndex(index)
    setLines(draft?.lines ?? next.lines ?? [])
    setCode(draft?.code ?? next.starter ?? '')
    setResult(draft?.result ?? null)
    setTaskMistakes(draft?.taskMistakes ?? 0)
    setTaskPoints(draft?.taskPoints ?? START_TASK_POINTS)
    setRunResult(null)
  }

  // Начисляем очки и жизни по правилам из docs/api.md
  function applyResult(answer) {
    setResult(answer)
    pendingResultFocus.current = true

    if (answer.correct) {
      // Повторное решение того же задания очков не добавляет
      if (!solvedIds.includes(task.id)) {
        setEarned(earned + taskPoints)
        setSolvedIds([...solvedIds, task.id])
      }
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

        const guard = await checkPythonCode(code, {
          lessonId: id,
          taskId: task.id,
          starter: task.starter,
          output: run.output,
        })
        if (guard.error) {
          applyResult({ correct: false, feedback: guard.error })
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

  // Бонус только за все решённые задания: иначе можно прыгнуть в конец
  function calcBonus() {
    return mistakes === 0 && solvedIds.length === lesson.tasks.length ? NO_MISTAKE_BONUS : 0
  }

  function handleNext() {
    if (taskIndex + 1 < lesson.tasks.length) {
      goTo(taskIndex + 1)
      return
    }

    const finalScore = earned + calcBonus()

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
    pendingResultFocus.current = true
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
          bonus={calcBonus()}
          onRetry={startOver}
          onNext={() => {
            clearRun(id)
            navigate('/python')
          }}
        />
      </Shell>
    )
  }

  const theory = lessonTheory[id]
  if (theory && lessonView !== 'practice') {
    const isContinuing = lessonView === 'review' || taskIndex > 0 || solvedIds.length > 0 || mistakes > 0

    return (
      <Shell
        wide
        hero={
          <section className="bg-ink pt-6 pb-8 text-white">
            <div className="mx-auto w-full max-w-5xl px-4">
              <Link
                to="/python"
                className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-white/60 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                ← Python с нуля
              </Link>
              <h1 ref={focusLessonHeading} tabIndex={-1} className="mt-4 text-2xl font-extrabold tracking-tight focus-visible:outline-none sm:text-3xl">
                {lesson.title}
              </h1>
              <p className="mt-2 text-sm text-white/60">Урок {lesson.order} · Теория</p>
            </div>
          </section>
        }
      >
        <section aria-labelledby="theory-title" className="space-y-8">
          <div className="max-w-3xl">
            <h2 id="theory-title" className="text-xl font-bold text-balance sm:text-2xl">
              {theory.introTitle ?? 'Разберём на примере'}
            </h2>
            <p className="mt-2 text-pretty text-sm leading-relaxed text-ink-soft sm:text-base">{theory.lead}</p>
          </div>

          {theory.cards && (
            <div className="grid gap-4 md:grid-cols-3">
              {theory.cards.map((card, index) => (
                <article
                  key={card.title}
                  className="flex min-w-0 flex-col rounded-2xl border border-line bg-surface p-4 sm:p-5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-accent/15 font-mono text-xs font-bold text-ink">
                      {index + 1}
                    </span>
                    <h3 className="font-sans text-base font-bold tracking-normal text-balance text-ink">{card.title}</h3>
                  </div>
                  <p className="mt-2.5 text-pretty text-sm leading-relaxed text-ink-soft">{card.text}</p>
                  {card.code && (
                    <div className="mt-auto pt-4">
                      <pre className="overflow-x-auto rounded-t-xl bg-ink px-3 py-2.5 font-mono text-xs leading-5 text-white">
                        <code>{card.code}</code>
                      </pre>
                      {card.output && (
                        <div className="rounded-b-xl bg-paper px-3 py-2">
                          <p className="text-xs font-medium text-muted">На экране</p>
                          <pre className="mt-0.5 font-mono text-xs leading-5 whitespace-pre-wrap text-ink">
                            {card.output}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          <div className={theory.cards ? 'border-t border-line pt-7' : undefined}>
            {theory.exampleTitle && (
              <h3 className="text-lg font-bold sm:text-xl">{theory.exampleTitle}</h3>
            )}

            <div className={`${theory.exampleTitle ? 'mt-4' : ''} grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-start`}>
              <figure className="min-w-0 overflow-hidden rounded-2xl border border-line bg-paper">
                <div className="min-w-0 bg-ink px-3.5 py-3 text-white sm:px-4">
                  <p className="text-xs font-medium text-white/75">Код Python</p>
                  <pre className="mt-2 overflow-x-auto font-mono text-xs leading-5 sm:text-sm sm:leading-6">
                    <code>{theory.code}</code>
                  </pre>
                </div>
                <div className="min-w-0 px-3.5 py-3 sm:px-4">
                  <p className="text-xs font-medium text-muted">На экране</p>
                  <pre className="mt-2 font-mono text-xs leading-5 whitespace-pre-wrap sm:text-sm sm:leading-6">{theory.output}</pre>
                </div>
              </figure>

              <div className="min-w-0">
                <h4 className="font-sans text-base font-bold tracking-normal text-ink">По шагам</h4>
                <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-soft">
                  {theory.steps.map(([example, text], index) => (
                    <li key={`${example}-${index}`} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded bg-surface font-mono text-xs font-semibold text-ink ring-1 ring-line">
                        {index + 1}
                      </span>
                      <div className="min-w-0 text-pretty">
                        <code className="mr-1.5 rounded bg-surface px-1.5 py-0.5 font-mono text-xs font-medium text-ink ring-1 ring-line">
                          {example}
                        </code>
                        {text}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {theory.notes && (
            <div className="border-t border-line pt-7">
              <h3 className="text-lg font-bold sm:text-xl">
                {theory.notesTitle ?? 'В заданиях пригодится'}
              </h3>
              <ul className="mt-4 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {theory.notes.map(([title, text]) => (
                  <li key={title} className="border-l-2 border-accent/50 pl-3.5 text-pretty text-sm leading-relaxed text-ink-soft">
                    <span className="font-semibold text-ink">{title}.</span> {text}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col items-center gap-2.5 pt-1 sm:flex-row sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => setLessonView('practice')}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-pill bg-ink px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:scale-[0.98] sm:w-auto"
            >
              {isContinuing ? 'Продолжить урок' : 'Начать урок'} <span aria-hidden="true">→</span>
            </button>
            <span className="text-xs font-medium text-muted">
              {lesson.tasks.length} {plural(lesson.tasks.length, 'задание', 'задания', 'заданий')}
            </span>
          </div>
        </section>
      </Shell>
    )
  }

  // Минус за ошибку виден сразу, а верный ответ возвращает +10
  const score = earned + (taskPoints === START_TASK_POINTS ? 0 : taskPoints - START_TASK_POINTS)
  // Подсказка — с 3-й ошибки на задании, пропуск — с 4-й
  const hintVisible = taskMistakes >= 3
  const canSkip = taskMistakes >= 4
  // Завершить урок можно, только когда у всех заданий есть результат
  const isDone = (answer) => Boolean(answer && (answer.correct || answer.skipped))
  const completedCount = lesson.tasks.filter((item) =>
    item.id === task.id ? isDone(result) : isDone(drafts[item.id]?.result),
  ).length
  const allCompleted = completedCount === lesson.tasks.length
  const lessonProgress = Math.round((completedCount / lesson.tasks.length) * 100)
  const isFirstTask = taskIndex === 0
  const previousLabel = isFirstTask && theory ? 'Вернуться к теории' : 'Предыдущее задание'

  return (
    <Shell
      hero={
        <section className="bg-ink pt-6 pb-8 text-white">
          <div className="mx-auto w-full max-w-3xl px-4">
            <Link
              to="/python"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-white/60 transition hover:text-white"
            >
              ← Python с нуля
            </Link>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  {lesson.title}
                </h1>
                <div className="mt-2 flex items-center gap-2 text-sm text-white/60">
                  <button
                    type="button"
                    onClick={isFirstTask ? openTheory : () => goTo(taskIndex - 1)}
                    disabled={isFirstTask && !theory}
                    aria-label={previousLabel}
                    title={previousLabel}
                    className="grid size-8 place-items-center rounded-lg border border-white/20 transition hover:bg-white/10 active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent disabled:active:scale-100"
                  >
                    ←
                  </button>
                  <span>
                    Задание {taskIndex + 1} из {lesson.tasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => goTo(taskIndex + 1)}
                    disabled={isLastTask}
                    aria-label="Следующее задание"
                    title="Следующее задание"
                    className="grid size-8 place-items-center rounded-lg border border-white/20 transition hover:bg-white/10 active:scale-90 disabled:opacity-30 disabled:hover:bg-transparent disabled:active:scale-100"
                  >
                    →
                  </button>
                  {theory && !isFirstTask && (
                    <button
                      type="button"
                      onClick={openTheory}
                      className="h-8 shrink-0 rounded-lg border border-white/20 px-2 text-xs font-medium text-white/75 transition hover:bg-white/10 hover:text-white active:scale-95"
                    >
                      Теория
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Жизни: ${lives} из ${START_LIVES}`}
                >
                  {Array.from({ length: START_LIVES }, (_, index) => (
                    <Heart key={index} filled={index < lives} />
                  ))}
                </div>
                <p className="text-sm font-medium tabular-nums">
                  {score} {plural(Math.abs(score), 'очко', 'очка', 'очков')}
                </p>
              </div>
            </div>

            <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{ width: `${lessonProgress}%` }}
              />
            </div>
          </div>
        </section>
      }
    >
      <h2 ref={focusLessonHeading} tabIndex={-1} className="text-xl focus-visible:outline-none sm:text-2xl">{task.prompt}</h2>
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
            className="w-full resize-y rounded-xl border border-line bg-surface px-3 py-2 font-mono text-sm focus-visible:border-ink/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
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
          ref={resultRef}
          tabIndex={-1}
          className={
            result.correct
              ? 'animate-rise mt-5 rounded-xl border border-success/40 bg-success/5 p-4 focus-visible:outline-none'
              : 'animate-rise mt-5 rounded-xl border border-accent/40 bg-accent-soft p-4 focus-visible:outline-none'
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
                disabled={isLastTask && !allCompleted}
                title={isLastTask && !allCompleted ? 'Сначала пройди остальные задания' : undefined}
                className="rounded-pill bg-ink px-5 py-2 text-sm font-medium text-white disabled:opacity-40"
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

          {isLastTask && !allCompleted && (
            <p className="mt-2 text-sm text-muted">
              Осталось заданий: {lesson.tasks.length - completedCount}. Вернись стрелкой ←.
            </p>
          )}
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
      className={filled ? 'size-5 text-accent' : 'size-5 text-white/20'}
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

function focusLessonHeading(heading) {
  if (!heading) return
  window.scrollTo(0, 0)
  heading.focus({ preventScroll: true })
}

function Shell({ hero, wide = false, children }) {
  const containerWidth = wide ? 'max-w-5xl' : 'max-w-3xl'

  return (
    <div className="min-h-svh animate-rise bg-paper text-ink">
      <AppHeader />
      {hero}

      <main className={`mx-auto w-full ${containerWidth} px-4 py-8`}>
        {!hero && (
          <Link to="/python" className="text-sm text-muted hover:text-ink">
            ← К карте курса
          </Link>
        )}
        <div className={hero ? undefined : 'mt-4'}>{children}</div>
      </main>
    </div>
  )
}

export default LessonPage
