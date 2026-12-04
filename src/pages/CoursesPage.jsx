import { Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader.jsx'

function CoursesPage() {
  return (
    <div className="min-h-svh bg-paper text-ink">
      <AppHeader />

      <main className="mx-auto w-full max-w-5xl px-4 py-10">
        <h1 className="text-3xl font-semibold">Курсы</h1>
         <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          <Link 
            to="/python" 
            className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <h2 className="text-xl font-bold">Python с нуля</h2>
            <p className="mt-2 text-sm text-gray-500 flex-grow">
              5 уроков · 20 заданий
            </p>
            <span className="mt-4 inline-block rounded-lg bg-green-100 px-3 py-1 text-sm font-medium text-green-700 w-fit">
              Доступен
            </span>
          </Link>

          <div className="flex flex-col rounded-2xl border border-gray-200 bg-gray-50 p-6 opacity-70 cursor-not-allowed">
            <h2 className="text-xl font-bold text-gray-500">JavaScript</h2>
            <p className="mt-2 text-sm text-gray-400 flex-grow">
              Скоро
            </p>
            <span className="mt-4 inline-block rounded-lg bg-gray-200 px-3 py-1 text-sm font-medium text-gray-500 w-fit">
              В разработке
            </span>
          </div>

          <div className="flex flex-col rounded-2xl border border-gray-200 bg-gray-50 p-6 opacity-70 cursor-not-allowed">
            <h2 className="text-xl font-bold text-gray-500">SQL</h2>
            <p className="mt-2 text-sm text-gray-400 flex-grow">
              Скоро
            </p>
            <span className="mt-4 inline-block rounded-lg bg-gray-200 px-3 py-1 text-sm font-medium text-gray-500 w-fit">
              В разработке
            </span>
          </div>

        </div>
      </main>
    </div>
  )
}

export default CoursesPage
