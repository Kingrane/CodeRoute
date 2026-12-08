# Сторонние материалы

Код CodeRoute написан командой. В проекте используются готовые библиотеки, шрифты и среда выполнения Python — ниже их источники и условия.

## Приложение

| Материал | Автор и источник | Условия | Где применён |
|---|---|---|---|
| React, React DOM | Meta, https://react.dev | MIT | интерфейс |
| React Router | Remix Software, https://reactrouter.com | MIT | маршруты |
| Vite | Vite, https://vite.dev | MIT | сборка фронтенда |
| Tailwind CSS, @tailwindcss/vite | Tailwind Labs, https://tailwindcss.com | MIT | стили |
| lucide-react | Lucide, https://lucide.dev | ISC | иконки |
| Pyodide 0.27.0 | Pyodide contributors, https://pyodide.org | MPL-2.0 | запуск Python в браузере |
| Python 3 | Python Software Foundation, https://python.org | PSF License | среда выполнения в Pyodide |

## Шрифты

Шрифты подключены с Google Fonts.

| Материал | Автор и источник | Условия | Где применён |
|---|---|---|---|
| Golos Text | Paratype, https://fonts.google.com/specimen/Golos+Text | SIL Open Font License 1.1 | основной текст |
| JetBrains Mono | JetBrains, https://fonts.google.com/specimen/JetBrains+Mono | SIL Open Font License 1.1 | код и номера строк |
| Unbounded | Google Fonts, https://fonts.google.com/specimen/Unbounded | SIL Open Font License 1.1 | заголовки |

## Разработка и материалы

Эти инструменты не входят в сборку приложения.

| Материал | Автор и источник | Условия | Где применён |
|---|---|---|---|
| oxlint | Oxc, https://oxc.rs | MIT | линтер |
| @vitejs/plugin-react, @types/react, @types/react-dom | соответствующие проекты | MIT | сборка и типы |
| Playwright | Microsoft, https://playwright.dev | Apache-2.0 | запись демо-ролика |
| imageio-ffmpeg, FFmpeg | imageio, https://github.com/imageio/imageio-ffmpeg; FFmpeg, https://ffmpeg.org | BSD-2-Clause; LGPL-2.1-or-later | сборка GIF и MP4 |

## Собственные материалы

Демонстрационные GIF и MP4 в `assets/`, логотип в `public/` и контент уроков в `content/python/` созданы командой.

Изображения в README (shields.io, skillicons.dev, contrib.rocks, capsule-render) — внешние генераторы, в сборку не входят.
