// Прогресс уроков и незаконченная попытка — в localStorage.
// Пользователей на сервере нет, поэтому всё хранится в браузере.

const PROGRESS_KEY = 'coderoute:progress'
const RUN_KEY = 'coderoute:run:'
const RUN_VERSION = 1

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Приватный режим или переполнение: играем без сохранения
  }
}

// Пройденные уроки: { 'lesson-01': { best, lastScore, mistakes, completedAt } }
export function getProgress(id) {
  return read(PROGRESS_KEY, {})[id] ?? null
}

// Лучший результат остаётся, даже если в следующий раз прошёл хуже
export function saveProgress(id, score, mistakes) {
  const all = read(PROGRESS_KEY, {})
  const previous = all[id]

  all[id] = {
    best: Math.max(previous?.best ?? 0, score),
    lastScore: score,
    mistakes,
    completedAt: new Date().toISOString(),
  }

  write(PROGRESS_KEY, all)
}

// Текущая попытка: F5 посреди урока не сбрасывает жизни и очки
export function loadRun(id) {
  const run = read(RUN_KEY + id, null)
  if (!run || run.version !== RUN_VERSION) return null
  return run
}

export function saveRun(id, run) {
  write(RUN_KEY + id, { ...run, version: RUN_VERSION })
}

export function clearRun(id) {
  try {
    localStorage.removeItem(RUN_KEY + id)
  } catch {
    // ничего страшного
  }
}

export function getRuns() {
  const runs = []

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith(RUN_KEY)) continue

      const run = read(key, null)
      if (!run || run.version !== RUN_VERSION) continue

      runs.push({ id: key.slice(RUN_KEY.length), ...run })
    }
  } catch {
    return []
  }

  return runs
}
