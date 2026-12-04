import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AppHeader from '../components/AppHeader.jsx'
import { getCourse } from '../lib/api.js'


function CoursePage({ completedLessons = [] }) {
  const [courseData, setCourseData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCourse()
      .then((data) => setCourseData(data))
      .finally(() => setLoading(false))
  }, [])

   if (loading) {
    return <div className="min-h-svh bg-paper p-10 text-center">Загрузка...</div>
  }

  const lessons = courseData?.lessons || []
  const totalLessons = lessons.length
  const completedCount = completedLessons.length
  const progressPercent = totalLessons === 0 ? 0 : (completedCount / totalLessons) * 100

  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      {/* ТЁМНЫЙ БЛОК (ВЕРХНИЙ) */}
      <div className="bg-[#1e1e24] text-white py-12 px-4">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-3xl font-bold">{courseData?.title || 'Python с нуля'}</h1>
          <p className="mt-2 text-gray-400">5 уроков · 20 заданий · 5–10 минут на урок</p>
          
          <div className="mt-8 rounded-2xl bg-[#2a2a35] p-6 max-w-2xl">
            <div className="flex justify-between items-center mb-3">
              <span className="font-medium text-gray-200">
                Пройдено {completedCount} из {totalLessons} уроков
              </span>
            </div>
            
            <div className="w-full bg-gray-600 rounded-full h-2.5 mb-5">
              <div 
                className="bg-orange-500 h-2.5 rounded-full transition-all" 
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
            
            <a 
              href="#lesson-1"
              className="inline-block bg-white text-black px-6 py-2.5 rounded-lg font-medium hover:bg-gray-100 transition"
            >
              К уроку 1 ↓
            </a>
          </div>
        </div>
      </div>

      {/* СВЕТЛЫЙ БЛОК (МАРШРУТ) */}
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-2xl font-bold mb-6">Твой маршрут</h2>
        
        <div className="flex flex-col gap-4">
          {lessons.map((lesson, index) => {
            const isCompleted = completedLessons.includes(lesson.id)
            const isNext = !isCompleted && (index === 0 || completedLessons.includes(lessons[index - 1].id))
            
            let statusText = 'Закрыт'
            let rowStyle = 'opacity-60 bg-gray-100 border-gray-200' 
            let iconStyle = 'bg-gray-200 text-gray-500'
            let badgeStyle = 'bg-gray-200 text-gray-600'

            if (isCompleted) {
              statusText = 'Пройден'
              rowStyle = 'bg-white border-green-200'
              iconStyle = 'bg-green-100 text-green-700'
              badgeStyle = 'bg-green-100 text-green-700'
            } else if (isNext) {
              statusText = 'Следующий'
              rowStyle = 'bg-white border-gray-800 shadow-md ring-1 ring-gray-800' 
              iconStyle = 'bg-orange-100 text-orange-600'
              badgeStyle = 'bg-orange-100 text-orange-600'
            }

            return (
              <div 
                key={lesson.id} 
                id={`lesson-${lesson.id}`}
                className={`rounded-xl border p-5 transition-all ${rowStyle}`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 flex items-center justify-center rounded-lg font-mono font-bold text-lg ${iconStyle}`}>
                    {lesson.order || index + 1}
                  </div>
                  
                  <span className="text-sm font-semibold text-gray-400">
                    Урок {lesson.order || index + 1}
                  </span>
                  
                  <h3 className={`text-lg font-bold flex-grow ${isNext ? 'text-black' : 'text-gray-700'}`}>
                    {lesson.title}
                  </h3>
                  
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${badgeStyle}`}>
                    {statusText}
                  </span>
                  
                  <span className="text-gray-400 text-xl">→</span>
                </div>

                {isNext && lesson.description && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <p className="text-gray-600">{lesson.description}</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}



export default CoursePage
