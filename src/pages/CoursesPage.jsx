import { Link } from 'react-router-dom'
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
            className="flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
          >
            <h2 className="text-xl font-bold">Python с нуля</h2>
            <p className="mt-2 grow text-sm text-muted">5 уроков · 20 заданий</p>
            <span className="mt-4 w-fit rounded-lg bg-success/10 px-3 py-1 text-sm font-medium text-success">
              Доступен
            </span>
          </Link>

          <div className="flex cursor-not-allowed flex-col rounded-2xl border border-line bg-paper p-6 opacity-70">
            <h2 className="text-xl font-bold text-muted">JavaScript</h2>
            <p className="mt-2 grow text-sm text-muted">Скоро</p>
            <span className="mt-4 w-fit rounded-lg bg-line px-3 py-1 text-sm font-medium text-muted">
              В разработке
            </span>
          </div>

          <div className="flex cursor-not-allowed flex-col rounded-2xl border border-line bg-paper p-6 opacity-70">
            <h2 className="text-xl font-bold text-muted">SQL</h2>
            <p className="mt-2 grow text-sm text-muted">Скоро</p>
            <span className="mt-4 w-fit rounded-lg bg-line px-3 py-1 text-sm font-medium text-muted">
              В разработке
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}

export default CoursesPage
