import courseMock from '../mocks/lessons.json'

// Готовые уроки из content/python. Пока бэкенда нет — читаем прямо оттуда.
const contentFiles = import.meta.glob('../../content/python/lesson-*.json', { eager: true })
// Тестовые уроки для разработки, пока контент не написан
const mockFiles = import.meta.glob('../mocks/lesson-*.json', { eager: true })

// Моки по умолчанию, бэкенд — при VITE_USE_MOCKS=false (см. .env.example)
const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false'
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

function readFiles(files) {
  return Object.values(files).map((file) => file.default ?? file)
}

// content/ важнее моков: если урок уже написан, берём его
function lessonsById() {
  const map = new Map()
  for (const lesson of [...readFiles(mockFiles), ...readFiles(contentFiles)]) {
    map.set(lesson.id, lesson)
  }
  return map
}

function shuffle(lines) {
  const mixed = [...lines]
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const temp = mixed[i]
    mixed[i] = mixed[j]
    mixed[j] = temp
  }

  // Не отдаём правильный порядок случайно
  const sameOrder = mixed.every((line, index) => line === lines[index])
  if (mixed.length > 1 && sameOrder) {
    mixed.push(mixed.shift())
  }

  return mixed
}

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  // 404 — урока или задания нет
  if (response.status === 404) return null
  if (!response.ok) {
    throw new Error(`API ${response.status}: ${await response.text()}`)
  }

  return response.json()
}

// Список уроков для карты: моки, но готовые уроки берём из content/ или API.
// available: false — урока ещё нет, карточка не ведёт в пустоту.
export async function getCourse() {
  if (!USE_MOCKS) {
    const data = await request('/api/courses/python')
    const cards = new Map((data?.lessons ?? []).map((lesson) => [lesson.id, lesson]))
    const mockIds = new Set(courseMock.lessons.map((lesson) => lesson.id))

    return {
      lessons: [
        ...courseMock.lessons.map((mock) => {
          const card = cards.get(mock.id)
          return card ? { ...card, available: true } : { ...mock, available: false }
        }),
        ...[...cards.values()]
          .filter((card) => !mockIds.has(card.id))
          .map((card) => ({ ...card, available: true })),
      ],
    }
  }

  const ready = lessonsById()

  const lessons = courseMock.lessons.map((mock) => {
    const real = ready.get(mock.id)
    if (!real) return { ...mock, available: false }

    return {
      id: real.id,
      order: real.order,
      title: real.title,
      description: real.description,
      taskCount: real.tasks.length,
      available: true,
    }
  })

  return { lessons }
}

// В API-режиме сервер пока не знает про задания с кодом: kind пустой,
// а lines пустые. Метаданные берём из локального content/ по id задания.
function enrichLesson(lesson) {
  const local = lessonsById().get(lesson.id)
  const localTasks = new Map((local?.tasks ?? []).map((task) => [task.id, task]))

  return {
    ...lesson,
    tasks: (lesson.tasks ?? []).map((task) => {
      const source = localTasks.get(task.id)
      const kind = task.kind === 'code' || source?.kind === 'code' ? 'code' : 'lines'

      if (kind === 'code') {
        return {
          id: task.id,
          kind: 'code',
          prompt: task.prompt,
          starter: task.starter ?? source?.starter ?? '',
          expectedOutput: source?.expectedOutput,
        }
      }

      return { ...task, kind: 'lines' }
    }),
  }
}

// Урок с перемешанными строками. Правильного порядка здесь нет.
export async function getLesson(id) {
  if (!USE_MOCKS) {
    const data = await request(`/api/lessons/${encodeURIComponent(id)}`)
    return data ? enrichLesson(data) : null
  }

  const lesson = lessonsById().get(id)
  if (!lesson) return null

  return {
    id: lesson.id,
    order: lesson.order,
    title: lesson.title,
    description: lesson.description,
    tasks: lesson.tasks.map((task) => {
      // Задание с кодом: игрок пишет программу сам
      if (task.kind === 'code') {
        return {
          id: task.id,
          kind: 'code',
          prompt: task.prompt,
          starter: task.starter ?? '',
          expectedOutput: task.expectedOutput,
        }
      }

      return {
        id: task.id,
        kind: 'lines',
        prompt: task.prompt,
        lines: shuffle(task.solution),
      }
    }),
  }
}

// Объяснение задания для показа после пропуска: в списке заданий его не отдают
export function getTaskExplanation(lessonId, taskId) {
  const task = lessonsById()
    .get(lessonId)
    ?.tasks.find((item) => item.id === taskId)

  return task?.explanation ?? null
}

// Сравнение вывода программы с ожидаемым: пробелы по краям и CRLF не считаем
function normalizeOutput(text) {
  return text
    .replaceAll('\r\n', '\n')
    .replace(/\s+$/g, '')
}

// Проверка задания с кодом. В API-режиме вывод сравнивает сервер.
export async function checkCodeAnswer(lessonId, taskId, output) {
  if (!USE_MOCKS) {
    const answer = await request(`/api/lessons/${encodeURIComponent(lessonId)}/check`, {
      method: 'POST',
      body: JSON.stringify({ taskId, output }),
    })

    return answer ?? { correct: false, hint: 'Задание не найдено' }
  }

  const lesson = lessonsById().get(lessonId)
  const task = lesson?.tasks.find((item) => item.id === taskId)
  if (!task || typeof task.expectedOutput !== 'string') {
    // Не наказываем игрока, если метаданных задания почему-то нет
    return {
      correct: false,
      hint: 'Проверка этого задания пока недоступна.',
      pointsDelta: 0,
      livesDelta: 0,
    }
  }

  const correct = normalizeOutput(output) === normalizeOutput(task.expectedOutput)

  if (correct) {
    return {
      correct: true,
      explanation: task.explanation,
      pointsDelta: 10,
      livesDelta: 0,
    }
  }

  return {
    correct: false,
    hint: task.hint,
    pointsDelta: -3,
    livesDelta: -1,
  }
}

// Проверка ответа. В режиме API порядок строк проверяет сервер.
export async function checkAnswer(lessonId, taskId, lines) {
  if (!USE_MOCKS) {
    const answer = await request(`/api/lessons/${encodeURIComponent(lessonId)}/check`, {
      method: 'POST',
      body: JSON.stringify({ taskId, lines }),
    })

    return answer ?? { correct: false, hint: 'Задание не найдено' }
  }

  const lesson = lessonsById().get(lessonId)
  const task = lesson?.tasks.find((item) => item.id === taskId)
  if (!task) {
    return { correct: false, hint: 'Задание не найдено' }
  }

  const correct =
    task.solution.length === lines.length &&
    task.solution.every((line, index) => line === lines[index])

  if (correct) {
    return {
      correct: true,
      explanation: task.explanation,
      pointsDelta: 10,
      livesDelta: 0,
    }
  }

  return {
    correct: false,
    hint: task.hint,
    pointsDelta: -3,
    livesDelta: -1,
  }
}
