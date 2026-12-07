import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import { getCourse } from '../lib/api.js';
import { getProgress, getRuns } from '../lib/progress.js';



export default function MyLessonsPage() {
  const [lessonsData, setLessonsData] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    getCourse().then((data) => {
      const allLessons = data.lessons || [];

       const allRuns = getRuns()
      const runsMap = allRuns.reduce((acc, run) => {
        acc[run.id] = run
        return acc
      }, {})

       const result = allLessons
        .map((lesson) => {
          const progress = getProgress(lesson.id)
          const run = runsMap[lesson.id]

       const hasActiveRun = run && (run.taskIndex > 0 || (run.solvedIds && run.solvedIds.length > 0))

          if (!progress && !hasActiveRun) return null

          return { ...lesson, progress, run: hasActiveRun ? run : null }
        })
        .filter(Boolean)

      setLessonsData(result)
      setLoading(false)
    })
  }, [])   


      

  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      {/* ТЁМНЫЙ БЛОК (ВЕРХНИЙ) */}
      <div className="bg-[#1e1e24] text-white py-12 px-4">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">Мои уроки</h1>
          <p className="mt-2 text-neutral-400">Твой прогресс и завершенные уроки</p>
        </div>
      </div>

      {/* СВЕТЛЫЙ БЛОК (СПИСОК) */}
      <div className="mx-auto max-w-5xl px-4 py-12">
        {loading ? (
          <p className="text-muted text-center">Загрузка...</p>
        ) : lessonsData.length === 0 ? (
          /* Пустое состояние */
           <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-line">
            <p className="text-xl font-medium text-muted mb-6">Пока нет пройденных уроков</p>
            <Link
              to="/courses"
              className="bg-ink text-white px-6 py-2.5 rounded-lg font-medium hover:bg-opacity-80 transition"
            >
              К курсам
            </Link>
          </div>
        ) : (
          /* Список пройденных */
          <div className="grid gap-4 sm:grid-cols-2">
              {lessonsData.map((lesson) => {
              const isCompleted = !!lesson.progress

              return (
                <div
                  key={lesson.id}
                  className="flex flex-col rounded-xl border border-line bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                        Урок {lesson.order}
                      </span>
                      <h2 className="text-lg font-bold text-ink mt-1">{lesson.title}</h2>
                    </div>
                    
                    {isCompleted ? (
                      <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-medium">
                        Пройден
                      </span>
                    ) : (
                      <span className="bg-orange-100 text-orange-600 text-xs px-2.5 py-1 rounded-full font-medium">
                        В процессе
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-line">
                    <div className="text-sm text-muted">
                      {isCompleted ? (
                        <>
                          <p>Лучший счёт: <span className="font-semibold text-ink">{lesson.progress.best}</span></p>
                          
                          {lesson.progress.completedAt && !isNaN(new Date(lesson.progress.completedAt).getTime()) && (
                            <p className="text-xs mt-1">
                              {new Date(lesson.progress.completedAt).toLocaleDateString('ru-RU', {
                                day: 'numeric', month: 'long', year: 'numeric'
                              })}
                            </p>
                          )}
                        </>
                      ) : (
                        <p>
                          Задание <span className="font-semibold text-ink">{lesson.run.taskIndex + 1}</span> из {lesson.taskCount}
                        </p>
                      )}
                    </div>

                    <Link
                      to={`/lesson/${lesson.id}`}
                      className="bg-paper text-ink border border-line px-4 py-2 rounded-lg text-sm font-medium hover:bg-neutral-100 transition"
                    >
                      {isCompleted ? 'Продолжить' : 'Вернуться'}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  );
}