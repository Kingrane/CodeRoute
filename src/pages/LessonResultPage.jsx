// Простой экран итогов. Оформление доделывает Анна, контракт пропсов не меняем.
function plural(count, one, few, many) {
  const mod10 = count % 10
  const mod100 = count % 100

  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

function Stat({ value, label }) {
  return (
    <div className="rounded-xl bg-paper px-3 py-3">
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{label}</p>
    </div>
  )
}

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
    <div className="animate-rise rounded-card border border-line bg-surface p-6 shadow-card">
      <p className="text-xs font-medium tracking-wide text-muted uppercase">Урок пройден</p>
      <h1 className="mt-1 text-3xl">{title}</h1>

      <div className="mt-6 grid grid-cols-3 gap-2 text-center">
        <Stat value={points} label="очков" />
        <Stat value={mistakes} label="ошибок" />
        <Stat value={`${lives}/${startLives}`} label="жизней" />
      </div>

      {noMistakes ? (
        <p className="mt-4 rounded-xl bg-success/10 px-3 py-2 text-sm text-ink-soft">
          Без ошибок — бонус +{bonus} очков.
        </p>
      ) : (
        <p className="mt-4 rounded-xl bg-paper px-3 py-2 text-sm text-ink-soft">
          Почти получилось. Ошибки — часть учёбы, попробуй ещё раз.
        </p>
      )}

      <p className="mt-4 text-sm text-muted">
        Заданий пройдено: {total} из {total}
      </p>
      <p className="mt-1 text-sm text-muted">
        Лучший результат урока: {best} {plural(Math.abs(best), 'очко', 'очка', 'очков')}
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="rounded-pill bg-ink px-5 py-2.5 text-sm font-medium text-white"
        >
          Повторить урок
        </button>
        <button
          type="button"
          onClick={onNext}
          className="rounded-pill border border-line bg-surface px-5 py-2.5 text-sm font-medium"
        >
          К карте курса
        </button>
      </div>
    </div>
  )
}

export default LessonResultPage
