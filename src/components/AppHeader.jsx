import { Link, useLocation } from 'react-router-dom'

function tab(active) {
  return `rounded-md px-3 py-1 transition-colors ${
    active ? 'bg-white font-medium text-ink shadow-sm' : 'text-muted-strong hover:bg-white/70 hover:text-ink'
  }`
}

function AppHeader() {
  const { pathname } = useLocation()
  const lessonsActive =
    pathname === '/python' || pathname === '/courses' || pathname.startsWith('/lesson/')

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1.5 sm:h-14 sm:flex-nowrap sm:py-0">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <img src="/logo.svg" alt="" width="24" height="24" />
          CodeRoute
        </Link>

        <nav className="order-last flex w-full items-center gap-1 rounded-lg bg-paper p-0.5 text-sm sm:order-none sm:w-auto">
          <Link
            to="/python"
            aria-current={lessonsActive ? 'page' : undefined}
            className={tab(lessonsActive)}
          >
            Все уроки
          </Link>
          <Link
            to="/my"
            aria-current={pathname === '/my' ? 'page' : undefined}
            className={tab(pathname === '/my')}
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
