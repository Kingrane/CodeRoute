import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx';
import { getCourse } from '../lib/api.js';
import { getProgress } from '../lib/progress.js';



export default function MyLessonsPage() {
  const [completedLessonsData, setCompletedLessonsData] = useState([]);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    getCourse().then((data) => {
      const allLessons = data.lessons || [];
      // Оставляем только те уроки, у которых есть прогресс
      const myCompleted = allLessons
        .map((lesson) => {
          const progress = getProgress(lesson.id);
          return progress ? { ...lesson, progress } : null;
        })
        .filter(Boolean);

      setCompletedLessonsData(myCompleted);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      {/* ТЁМНЫЙ БЛОК (ВЕРХНИЙ) */}
      <div className="bg-[#1e1e24] text-white py-12 px-4">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">Мои уроки</h1>
          <p className="mt-2 text-gray-400">Твой прогресс и завершенные уроки</p>
        </div>
      </div>

      {/* СВЕТЛЫЙ БЛОК (СПИСОК) */}
      <div className="mx-auto max-w-5xl px-4 py-12">
        {loading ? (
          <p className="text-gray-500 text-center">Загрузка...</p>
        ) : completedLessonsData.length === 0 ? (
          /* Пустое состояние */
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-gray-200">
            <p className="text-xl font-medium text-gray-500 mb-6">Пока нет пройденных уроков</p>
            <Link
              to="/courses"
              className="bg-gray-900 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-gray-800 transition"
            >
              К курсам
            </Link>
          </div>
        ) : (
          /* Список пройденных */
          <div className="grid gap-4 sm:grid-cols-2">
            {completedLessonsData.map((lesson) => (
              <div
                key={lesson.id}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                      Урок {lesson.order}
                    </span>
                    <h2 className="text-lg font-bold text-gray-900 mt-1">{lesson.title}</h2>
                  </div>
                  <span className="bg-green-100 text-green-700 text-xs px-2.5 py-1 rounded-full font-medium">
                    Пройден
                  </span>
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                  <div className="text-sm text-gray-500">
                    <p>Счёт: <span className="font-semibold text-gray-800">{lesson.progress.best} / {lesson.taskCount}</span></p>
                    <p className="text-xs mt-1">
                      {new Date(lesson.progress.completedAt).toLocaleDateString('ru-RU', {
                        day: 'numeric', month: 'long', year: 'numeric'
                      })}
                    </p>
                  </div>

                  <Link
                    to={`/lesson/${lesson.id}`}
                    className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
                  >
                    Продолжить
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}