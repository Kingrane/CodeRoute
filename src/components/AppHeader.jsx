import { Link } from 'react-router-dom'

function AppHeader() {
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="flex h-14 w-full items-center gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src="/logo.svg" alt="" width="24" height="24" />
          CodeRoute
        </Link>

        <nav className="hidden items-center gap-1 rounded-lg bg-paper p-0.5 text-sm sm:flex">
          <Link to="/python" className="rounded-md bg-white px-3 py-1 font-medium shadow-sm">
            Все уроки
          </Link>
          <Link 
            to="/my" 
            className="rounded-md px-3 py-1 text-neutral-500 hover:bg-paper hover:text-ink transition-colors"
          >
            Мои уроки
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-1.5 text-sm">
          <button
            type="button"
            disabled
            className="hidden cursor-not-allowed rounded-lg px-3 py-1.5 text-muted/60 sm:block"
            title="Вход появится позже"
          >
            Войти
          </button>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-lg bg-line px-3 py-1.5 font-medium text-muted sm:px-3.5"
            title="Регистрация появится позже"
          >
            Регистрация
          </button>
        </div>
      </div>
    </header>
  )
}

export default AppHeader
