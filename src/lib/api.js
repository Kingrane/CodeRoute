import courseMock from '../mocks/lessons.json'

// Готовые уроки из content/python. Пока бэкенда нет — читаем прямо оттуда.
const contentFiles = import.meta.glob('../../content/python/lesson-*.json', { eager: true })
// Тестовые уроки для разработки, пока контент не написан
const mockFiles = import.meta.glob('../mocks/lesson-*.json', { eager: true })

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

// Список уроков для карты: моки, но готовые уроки берём из content/
export async function getCourse() {
  const ready = lessonsById()

  const lessons = courseMock.lessons.map((mock) => {
    const real = ready.get(mock.id)
    if (!real) return mock

    return {
      id: real.id,
      order: real.order,
      title: real.title,
      description: real.description,
      taskCount: real.tasks.length,
    }
  })

  return { lessons }
}

// Урок с перемешанными строками. Правильного порядка здесь нет.
export async function getLesson(id) {
  const lesson = lessonsById().get(id)
  if (!lesson) return null

  return {
    id: lesson.id,
    order: lesson.order,
    title: lesson.title,
    description: lesson.description,
    tasks: lesson.tasks.map((task) => ({
      id: task.id,
      prompt: task.prompt,
      lines: shuffle(task.solution),
    })),
  }
}

// Проверка ответа. Пока на клиенте, после бэкенда — запрос к API.
export async function checkAnswer(lessonId, taskId, lines) {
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
