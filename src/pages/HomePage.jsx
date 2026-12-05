import { Link } from 'react-router-dom'

const lessons = ['Первый вывод', 'Числа и f-строки', 'Ветвления']
const program = ['number = 4', 'result = number * 2', 'print(result)']
const row = 'rounded-lg px-3 py-2 text-sm sm:text-base'
const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4'

function ArrowUpRight({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  )
}

function ArrowRight({ className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-extrabold tracking-tight">
      <img className="shrink-0" src="/logo.svg" alt="" width="38" height="38" />
      CodeRoute
    </span>
  )
}

function LessonCard({ title, frame, children }) {
  return (
    <li className={`relative min-w-0 rounded-2xl border border-ink bg-white ring-8 ${frame}`}>
      <h3 className="border-b border-ink/15 px-4 py-3 text-lg leading-tight font-bold">{title}</h3>
      <div className="space-y-3 p-4">{children}</div>
    </li>
  )
}

function LessonPreview() {
  return (
    <section id="how-it-works" aria-labelledby="lesson-title" className="scroll-mt-6 overflow-hidden rounded-3xl border border-ink/15 bg-white/40">
      <div className="relative flex items-center justify-center border-b border-ink/15 bg-white px-16 py-4">
        <span aria-hidden="true" className="absolute left-4 flex gap-1.5">
          <span className="size-2 rounded-full bg-accent/60" />
          <span className="size-2 rounded-full bg-accent/30" />
          <span className="size-2 rounded-full bg-ink/35" />
        </span>
        <h2 id="lesson-title" className="text-center text-sm font-bold sm:text-base">Как проходит урок</h2>
      </div>
      <ol className="grid gap-8 p-6 sm:p-10 lg:grid-cols-3 lg:items-start lg:gap-12 lg:px-14 lg:py-16">
        <LessonCard title="Выбери урок" frame="ring-accent/15">
          <p className="font-semibold">Python с нуля</p>
          <ul className="space-y-1.5">
            {lessons.map((lesson, index) => (
              <li key={lesson} className={`${row} ${index === 0 ? 'bg-accent/20' : 'bg-paper'}`}>
                <span className="mr-2 tabular-nums text-ink/65">0{index + 1}</span>{lesson}
              </li>
            ))}
          </ul>
        </LessonCard>

        <LessonCard title="Собери программу" frame="ring-accent/40 lg:mt-8">
          <p className="font-semibold">Выведи число 8</p>
          <ul className="space-y-1.5">
            {program.map((line) => (
              <li key={line} className={`${row} bg-paper`}>
                <span aria-hidden="true" className="mr-2 text-ink/65">⠿</span><code>{line}</code>
              </li>
            ))}
          </ul>
        </LessonCard>

        <LessonCard title="Получи объяснение" frame="ring-ink/15 lg:mt-16">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-ink text-lg text-white">✓</span>
          <p className="font-semibold">Верно!</p>
          <p className="text-sm leading-relaxed text-ink/75 sm:text-base">
            Сначала вычисляем результат, затем выводим его через <code>print()</code>.
          </p>
        </LessonCard>
      </ol>
    </section>
  )
}

function Languages() {
  const card = 'flex min-h-32 flex-col justify-between gap-5 rounded-2xl border p-5 sm:p-6'

  return (
    <section aria-labelledby="languages-title" className="py-16 sm:py-24">
      <h2 id="languages-title" className="text-[clamp(1.25rem,6.2vw,2.25rem)] font-extrabold tracking-tight break-words">Языки программирования</h2>
      <p className="mt-3 mb-7 text-ink/75">Начни с Python. Курсы по JavaScript и SQL появятся позже.</p>
      <ul className="grid gap-4 sm:grid-cols-3">
        <li>
          <Link to="/python" className={`${card} group border-accent bg-accent/10 transition duration-200 hover:-translate-y-1 hover:bg-accent/20 hover:shadow-md active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4`}>
            <span className="flex items-center justify-between gap-3 text-2xl font-bold">
              Python <ArrowUpRight className="size-6 transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </span>
            <span className="text-sm font-semibold">Доступен</span>
          </Link>
        </li>
        {['JavaScript', 'SQL'].map((language) => (
          <li key={language} className={`${card} border-ink/15 bg-white`}>
            <span className="text-2xl font-bold">{language}</span>
            <span className="text-sm font-medium text-ink/70">Скоро</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function HomePage() {
  return (
    <div className="min-h-svh animate-rise bg-paper bg-size-[18px_18px] px-4 pt-4 text-ink sm:px-8 sm:pt-6" style={{ backgroundImage: 'radial-gradient(circle, color-mix(in srgb, var(--color-ink) 14%, transparent) 1px, transparent 1px)' }}>
      <div className="mx-auto max-w-7xl">
        <header className="flex items-center justify-between gap-3 rounded-full bg-white px-3 py-2 shadow-sm sm:px-5 sm:py-3">
          <Logo />
          <nav aria-label="Основная навигация">
            <Link to="/courses" className={`${button} group border border-ink text-sm hover:bg-paper`}>
              Курсы <ArrowUpRight className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </nav>
        </header>

        <main>
          <section aria-labelledby="home-title" className="px-1 pt-16 pb-12 text-center sm:pt-24 sm:pb-16 lg:pt-28">
            <h1 id="home-title" className="text-[clamp(2rem,7.8vw,5.75rem)] leading-[1.05] font-black tracking-tight">
              Собери свой<br />
              первый код{' '}
              <span aria-hidden="true" className="inline-block -rotate-8 rounded-xl bg-accent/45 px-2 py-1 align-middle font-mono text-[0.5em] tracking-normal sm:rounded-2xl sm:px-3">{'{ }'}</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg">
              Практикуй программирование в коротких уроках: переставляй строки, проверяй решение и разбирай ошибки.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-2.5">
              <Link to="/courses" className={`${button} group bg-accent text-ink hover:bg-accent/80`}>
                К урокам <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <a href="#how-it-works" className={`${button} bg-ink text-white hover:bg-ink/85`}>
                Как это работает
              </a>
            </div>
          </section>

          <LessonPreview />
          <Languages />
        </main>

        <footer className="border-t border-ink/15 py-6">
          <Logo />
        </footer>
      </div>
    </div>
  )
}

export default HomePage
