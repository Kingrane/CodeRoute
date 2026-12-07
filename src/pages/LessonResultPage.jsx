function plural(count, one, few, many) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function Stat({ value, label }) {
  return (
    <div className="min-w-0 rounded-card border border-line bg-paper p-3 sm:p-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 break-words text-xl font-bold tabular-nums sm:text-2xl">{value}</dd>
    </div>
  )
}

const buttonStyle =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink'

function LessonResultPage({
  title,
  points,
  mistakes,
  total,
  lives,
  startLives,
  best,
  bonus,
  onRetry,
  onNext,
}) {
  const noMistakes = mistakes === 0

  return (
    <section
      aria-labelledby="lesson-result-title"
      className="animate-rise overflow-hidden rounded-card border border-line bg-surface shadow-card"
    >
      <header className="bg-ink p-5 text-white sm:p-8">
        <p className="text-sm font-medium text-white/75">{title}</p>
        <h1 id="lesson-result-title" className="mt-2 text-2xl font-bold sm:text-3xl">
          {noMistakes ? 'Урок пройден' : 'Почти получилось'}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
          {noMistakes
            ? 'Отличная работа! Все задания выполнены без ошибок.'
            : 'Ошибки помогают понять, что стоит потренировать. Можно повторить урок в своём темпе.'}
        </p>
        {noMistakes && (
          <p className="mt-4 inline-flex rounded-pill bg-success/20 px-3 py-1 text-sm font-semibold text-white">
            Бонус +{bonus} {plural(Math.abs(bonus), 'очко', 'очка', 'очков')}
          </p>
        )}
      </header>

      <div className="space-y-5 p-4 sm:p-8">
        <dl className="grid grid-cols-3 gap-2 sm:gap-3">
          <Stat value={points} label="Очки" />
          <Stat value={mistakes} label="Ошибки" />
          <Stat value={`${lives} / ${startLives}`} label="Жизни" />
        </dl>

        <div className="rounded-card border border-line p-4">
          <p className="text-sm font-semibold">
            Заданий пройдено <span className="tabular-nums">{total} из {total}</span>
          </p>
          <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-pill bg-paper">
            <div className={`h-full rounded-pill bg-accent ${total > 0 ? 'w-full' : 'w-0'}`} />
          </div>
          <p className="mt-3 text-sm text-muted">
            Лучший результат{' '}
            <strong className="font-semibold text-ink tabular-nums">
              {best} {plural(Math.abs(best), 'очко', 'очка', 'очков')}
            </strong>
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onRetry}
            className={`${buttonStyle} border border-line bg-surface text-ink hover:bg-paper`}
          >
            Повторить урок
          </button>
          <button
            type="button"
            onClick={onNext}
            className={`${buttonStyle} bg-ink text-white hover:bg-ink-soft`}
          >
            К карте курса <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  )
}

export default LessonResultPage
