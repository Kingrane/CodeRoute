// Python грузим по требованию: ~10 МБ, поэтому только когда дошёл до задания с кодом
const CDN = 'https://cdn.jsdelivr.net/pyodide/v0.27.0/full/'

// Сколько ждём до убийства worker: бесконечный цикл не должен вешать вкладку
export const RUN_TIMEOUT_MS = 5000

let worker = null
let readyPromise = null
let resolveReady = null
let rejectReady = null
let currentRun = null
let runId = 0

function ensureWorker() {
  if (worker) return worker

  worker = new Worker(new URL('../workers/python.worker.js', import.meta.url), {
    type: 'module',
  })

  worker.addEventListener('message', (event) => {
    const data = event.data

    if (data.type === 'ready') {
      resolveReady?.()
    } else if (data.type === 'ready-error') {
      rejectReady?.(new Error(data.message))
    } else if (data.type === 'result') {
      if (currentRun?.id === data.id) currentRun.finish(data)
    }
  })

  worker.addEventListener('error', (event) => {
    rejectReady?.(new Error(event.message || 'Python упал'))
    currentRun?.finish({ output: '', error: 'Python упал' })
  })

  return worker
}

// Предзагрузка: вызываем заранее, чтобы к заданию всё было готово
export function preloadPython() {
  if (readyPromise) return readyPromise

  const instance = ensureWorker()
  readyPromise = new Promise((resolve, reject) => {
    resolveReady = resolve
    rejectReady = reject
    instance.postMessage({ type: 'init', cdn: CDN })
  })

  return readyPromise
}

// Worker убит таймаутом — следующий запуск поднимет новый
function dropWorker() {
  worker?.terminate()
  worker = null
  readyPromise = null
  resolveReady = null
  rejectReady = null
  currentRun = null
}

async function callWorker(payload) {
  await preloadPython()

  const instance = ensureWorker()
  const id = runId + 1
  runId = id

  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      dropWorker()
      resolve({
        output: '',
        error: `Остановлено: код работал дольше ${RUN_TIMEOUT_MS / 1000} секунд`,
        timedOut: true,
      })
    }, RUN_TIMEOUT_MS)

    currentRun = {
      id,
      finish: (data) => {
        clearTimeout(timer)
        currentRun = null
        resolve({ output: data.output, error: data.error, timedOut: false })
      },
    }

    instance.postMessage({ ...payload, id })
  })
}

export function runPython(code) {
  return callWorker({ type: 'run', code })
}

// Защита от хардкода ответа: проверяет использование переменных и подмену входных данных
export function checkPythonCode(code, { lessonId, taskId, starter, output }) {
  return callWorker({ type: 'check', code, lessonId, taskId, starter, output })
}
